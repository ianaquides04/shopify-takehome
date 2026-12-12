import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { DataContext, SettingsContext, ThemeContext, ToastContext } from './contexts.js';
import { createInitialState, dataReducer } from './dataReducer.js';
import { DEFAULT_SETTINGS } from '../lib/constants.js';
import {
  fetchDrops,
  fetchActivity,
  fetchRecommendations,
  createDropRequest,
  updateDropRequest,
  deleteDropRequest,
  assignProductsRequest,
  removeProductRequest,
  updateFeaturedRequest,
  updateRecommendationReadRequest,
  markAllRecommendationsReadRequest,
  dismissRecommendationRequest,
  restoreRecommendationRequest,
  authenticateShopifySessionRequest,
} from '../lib/api.js';
import { useThemeState } from '../hooks/useTheme.js';
import ToastViewport from '../components/common/ToastViewport.jsx';


const SETTINGS_KEY = 'odd-settings';

function readSettings() {
  try {
    return { ...DEFAULT_SETTINGS, ...JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}') };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function ThemeProvider({ children }) {
  const value = useThemeState();
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(readSettings);

  useEffect(() => {
    const root = document.documentElement;

    if (settings.reduceMotion) root.setAttribute('data-motion', 'reduced');
    else root.removeAttribute('data-motion');

    if (settings.grain) root.removeAttribute('data-grain');
    else root.setAttribute('data-grain', 'off');

    if (settings.compact) root.setAttribute('data-density', 'compact');
    else root.removeAttribute('data-density');

    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      /* ignore blocked storage */
    }
  }, [settings]);

  const value = useMemo(
    () => ({
      settings,
      updateSettings: (patch) => setSettings((prev) => ({ ...prev, ...patch })),
      resetSettings: () => setSettings(DEFAULT_SETTINGS),
    }),
    [settings],
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const counter = useRef(0);

  const dismiss = useCallback((id) => {
    setToasts((list) => list.filter((t) => t.id !== id));
  }, []);

  const push = useCallback((message, options = {}) => {
    counter.current += 1;
    const id = counter.current;

    setToasts((list) => [
      ...list.slice(-3),
      { id, message, tone: 'default', duration: 5000, ...options },
    ]);

    return id;
  }, []);

  const value = useMemo(
    () => ({
      toast: push,
      success: (message, options) => push(message, { ...options, tone: 'success' }),
      error: (message, options) => push(message, { ...options, tone: 'error', duration: 7000 }),
      dismiss,
    }),
    [push, dismiss],
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <ToastViewport toasts={toasts} onDismiss={dismiss} />
    </ToastContext.Provider>
  );
}

function DataProvider({ children }) {
  const [state, dispatch] = useReducer(dataReducer, undefined, createInitialState);

  // Reload activity history from MySQL.
  const refreshActivity = useCallback(async () => {
    try {
      const activity = await fetchActivity();
      dispatch({ type: 'activity/load', activity });
    } catch (error) {
      console.error('Failed to refresh activity:', error);
    }
  }, []);

  // Reload recommendations from the backend.
  const refreshRecommendations = useCallback(async () => {
    try {
      const recommendations = await fetchRecommendations();
      dispatch({ type: 'recommendations/load', recommendations });
    } catch (error) {
      console.error('Failed to refresh recommendations:', error);
    }
  }, []);

  // Load drops, activity, and recommendations from the database.
  useEffect(() => {
    const controller = new AbortController();

    async function loadData() {
      const results = await Promise.allSettled([
        fetchDrops(controller.signal),
        fetchActivity(controller.signal),
        fetchRecommendations(controller.signal),
      ]);

      if (controller.signal.aborted) return;

      const [dropsResult, activityResult, recommendationsResult] = results;

      if (dropsResult.status === 'fulfilled') {
        dispatch({
          type: 'drops/load',
          drops: dropsResult.value,
        });
      } else {
        console.error('Failed to load drops:', dropsResult.reason);
      }

      if (activityResult.status === 'fulfilled') {
        dispatch({
          type: 'activity/load',
          activity: activityResult.value,
        });
      } else {
        console.error('Failed to load activity:', activityResult.reason);
      }

      if (recommendationsResult.status === 'fulfilled') {
        dispatch({
          type: 'recommendations/load',
          recommendations: recommendationsResult.value,
        });
      } else {
        console.error('Failed to load recommendations:', recommendationsResult.reason);
      }
    }

    loadData();

    return () => controller.abort();
  }, []);

  const actions = useMemo(() => ({
    async createDrop(values) {
      const drop = await createDropRequest(values);

      dispatch({
        type: 'drop/create',
        drop,
      });

      await Promise.all([
        refreshActivity(),
        refreshRecommendations(),
      ]);

      return drop;
    },

    async updateDrop(id, changes) {
      const updatedDrop = await updateDropRequest(id, changes);

      dispatch({
        type: 'drop/update',
        id,
        changes: updatedDrop,
      });

      await Promise.all([
        refreshActivity(),
        refreshRecommendations(),
      ]);

      return updatedDrop;
    },

    async deleteDrop(id) {
      await deleteDropRequest(id);

      dispatch({
        type: 'drop/delete',
        id,
      });

      await Promise.all([
        refreshActivity(),
        refreshRecommendations(),
      ]);
    },

    async assignProducts(dropId, items) {
      const rows = await assignProductsRequest(dropId, items);

      dispatch({
        type: 'product/assign',
        dropId,
        rows,
      });

      await Promise.all([
        refreshActivity(),
        refreshRecommendations(),
      ]);

      return rows;
    },

    async removeProduct(id) {
      const row = state.dropProducts.find((item) => item.id === id);

      if (!row) throw new Error('Product assignment not found.');

      await removeProductRequest(row.dropId, id);

      dispatch({
        type: 'product/remove',
        id,
      });

      await Promise.all([
        refreshActivity(),
        refreshRecommendations(),
      ]);

      return row;
    },

    async restoreProduct(row) {
      const [restored] = await assignProductsRequest(row.dropId, [
        {
          shopifyProductId: row.shopifyProductId,
          productTitle: row.productTitle,
          productHandle: row.productHandle,
          price: row.price,
          inventoryQuantity: row.inventoryQuantity,
        },
      ]);

      if (!restored) {
        throw new Error('Unable to restore this product.');
      }

      dispatch({
        type: 'product/restore',
        row: restored,
      });

      await Promise.all([
        refreshActivity(),
        refreshRecommendations(),
      ]);

      return restored;
    },

    async toggleFeatured(id) {
      const row = state.dropProducts.find((item) => item.id === id);

      if (!row) throw new Error('Product assignment not found.');

      const updated = await updateFeaturedRequest(
        row.dropId,
        id,
        !row.isFeatured,
      );

      dispatch({
        type: 'product/toggleFeatured',
        id,
      });

      await Promise.all([
        refreshActivity(),
        refreshRecommendations(),
      ]);

      return updated;
    },

    // Recommendation actions now persist to MySQL.
    async setRecRead(id, isRead) {
      await updateRecommendationReadRequest(id, isRead);

      dispatch({
        type: 'rec/setRead',
        id,
        isRead,
      });
    },

    async markAllRead() {
      await markAllRecommendationsReadRequest();

      dispatch({
        type: 'rec/markAllRead',
      });
    },

    async dismissRec(id) {
      await dismissRecommendationRequest(id);

      dispatch({
        type: 'rec/dismiss',
        id,
      });
    },

    async restoreRec(rec) {
      await restoreRecommendationRequest(rec.id);

      dispatch({
        type: 'rec/restore',
        rec: {
          ...rec,
          isDismissed: false,
        },
      });

      await refreshRecommendations();
    },

    resetData: () => dispatch({ type: 'reset' }),
  }), [
    state.dropProducts,
    refreshActivity,
    refreshRecommendations,
  ]);

  const value = useMemo(
    () => ({ ...state, ...actions }),
    [state, actions],
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

function ShopifyAuthGate({ children }) {
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    authenticateShopifySessionRequest()
      .then(() => {
        if (active) {
          setStatus('authenticated');
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.message);
          setStatus('error');
        }
      });

    return () => {
      active = false;
    };
  }, []);

  async function handleRetry() {
    setStatus('loading');
    setError('');

    try {
      await authenticateShopifySessionRequest();
      setStatus('authenticated');
    } catch (err) {
      setError(err.message);
      setStatus('error');
    }
  }

  if (status === 'loading') {
    return (
      <main style={{ padding: '2rem' }}>
        Connecting to Shopify...
      </main>
    );
  }

  if (status === 'error') {
    return (
      <main style={{ padding: '2rem' }}>
        <h2>Unable to connect to Shopify</h2>
        <p>{error}</p>
        <button onClick={handleRetry}>
          Try again
        </button>
      </main>
    );
  }

  return children;
}
export default function AppProviders({ children }) {
  return (
    <ThemeProvider>
      <SettingsProvider>
        <ToastProvider>
          <ShopifyAuthGate>
            <DataProvider>{children}</DataProvider>
          </ShopifyAuthGate>
        </ToastProvider>
      </SettingsProvider>
    </ThemeProvider>
  );
}