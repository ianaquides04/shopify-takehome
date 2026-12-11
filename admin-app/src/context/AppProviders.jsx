import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { DataContext, SettingsContext, ThemeContext, ToastContext } from './contexts.js';
import { createInitialState, dataReducer } from './dataReducer.js';
import { DEFAULT_SETTINGS } from '../lib/constants.js';
import {
  fetchDrops,
  createDropRequest,
  updateDropRequest,
  deleteDropRequest,
  assignProductsRequest,
  removeProductRequest,
  updateFeaturedRequest,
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

  const dismiss = useCallback((id) => setToasts((list) => list.filter((t) => t.id !== id)), []);

  const push = useCallback((message, options = {}) => {
    counter.current += 1;
    const id = counter.current;
    setToasts((list) => [...list.slice(-3), { id, message, tone: 'default', duration: 5000, ...options }]);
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

  useEffect(() => {
    const controller = new AbortController();

    async function loadDrops() {
      try {
        const drops = await fetchDrops(controller.signal);
        dispatch({ type: 'drops/load', drops });
      } catch (error) {
        if (error.name !== 'AbortError') {
          console.error('Failed to load drops from MySQL:', error);
        }
      }
    }

    loadDrops();

    return () => controller.abort();
  }, []);

  const ids = useRef({
    drop: Math.max(...state.drops.map((d) => d.id)),
    row: Math.max(...state.dropProducts.map((x) => x.id)),
    log: Math.max(...state.activity.map((x) => x.id)),
  });

  const actions = useMemo(() => {
    const stamp = () => {
      ids.current.log += 1;
      return { logId: ids.current.log, now: new Date().toISOString() };
    };

    return {
      async createDrop(values) {
        const drop = await createDropRequest(values);

        dispatch({
          type: 'drop/create',
          drop,
          ...stamp(),
        });

        return drop;
      },

      async updateDrop(id, changes) {
        const updatedDrop = await updateDropRequest(id, changes);

        dispatch({
          type: 'drop/update',
          id,
          changes: updatedDrop,
          ...stamp(),
        });

        return updatedDrop;
      },

      async deleteDrop(id) {
        await deleteDropRequest(id);

        dispatch({
          type: 'drop/delete',
          id,
          ...stamp(),
        });
      },

      async assignProducts(dropId, items) {
        const rows = await assignProductsRequest(dropId, items);

        dispatch({
          type: 'product/assign',
          dropId,
          rows,
          ...stamp(),
        });

        return rows;
      },

      async removeProduct(id) {
        const row = state.dropProducts.find((item) => item.id === id);

        if (!row) throw new Error('Product assignment not found.');

        await removeProductRequest(row.dropId, id);

        dispatch({
          type: 'product/remove',
          id,
          ...stamp(),
        });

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
          ...stamp(),
        });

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
          ...stamp(),
        });

        return updated;
      },

      setRecRead: (id, isRead) => dispatch({ type: 'rec/setRead', id, isRead }),
      markAllRead: () => dispatch({ type: 'rec/markAllRead' }),
      dismissRec: (id) => dispatch({ type: 'rec/dismiss', id }),
      restoreRec: (rec) => dispatch({ type: 'rec/restore', rec }),
      resetData: () => dispatch({ type: 'reset' }),
    };
  }, [state.dropProducts]);

  const value = useMemo(() => ({ ...state, ...actions }), [state, actions]);

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export default function AppProviders({ children }) {
  return (
    <ThemeProvider>
      <SettingsProvider>
        <ToastProvider>
          <DataProvider>{children}</DataProvider>
        </ToastProvider>
      </SettingsProvider>
    </ThemeProvider>
  );
}