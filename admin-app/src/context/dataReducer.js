import {
  initialActivity,
  initialDropProducts,
  initialDrops,
  initialRecommendations,
} from '../data/mockData.js';
import { STATUS_META } from '../lib/constants.js';

export const createInitialState = () => ({
  drops: initialDrops,
  dropProducts: initialDropProducts,
  activity: initialActivity,
  recommendations: initialRecommendations,
});

/* Every action that changes data also writes an activity entry, the way the
   real backend will. Ids and timestamps are passed in so this stays pure. */
const log = (state) => state;

const findDrop = (state, id) => state.drops.find((d) => d.id === id);

export function dataReducer(state, action) {
  switch (action.type) {
        case 'activity/load':
      return {
        ...state,
        activity: action.activity,
      };
        case 'recommendations/load':
      return {
        ...state,
        recommendations: action.recommendations,
      };
        case 'drops/load': {
      const products = action.drops.flatMap((drop) =>
        (drop.products ?? []).map((product) => ({
          ...product,
          dropId: drop.id,
        })),
      );

      return {
        ...state,
        drops: action.drops.map((drop) => {
        const dropData = { ...drop };
        delete dropData.products;
        return dropData;
      }),
        dropProducts: products,
      };
    }
    case 'drop/create': {
      const next = { ...state, drops: [action.drop, ...state.drops] };
      return log(next, action, action.drop.id, 'drop_created', `Created the ${action.drop.status} drop ${action.drop.name}.`);
    }

    case 'drop/update': {
      const before = findDrop(state, action.id);
      if (!before) return state;
      const after = { ...before, ...action.changes, updatedAt: action.now };
      const next = { ...state, drops: state.drops.map((d) => (d.id === action.id ? after : d)) };
      const statusChanged = before.status !== after.status;
      const label = statusChanged
        ? `${after.name} went from ${before.status} to ${after.status}.`
        : `Updated the details of ${after.name}.`;
      return log(next, action, after.id, statusChanged ? 'status_changed' : 'drop_updated', label);
    }

    case 'drop/delete': {
      const target = findDrop(state, action.id);
      if (!target) return state;
      const next = {
        ...state,
        drops: state.drops.filter((d) => d.id !== action.id),
        dropProducts: state.dropProducts.filter((x) => x.dropId !== action.id),
        recommendations: state.recommendations.map((r) =>
          r.dropId === action.id ? { ...r, dropId: null } : r,
        ),
        activity: state.activity.map((entry) =>
          entry.dropId === action.id ? { ...entry, dropId: null } : entry,
        ),
      };
      return log(next, action, null, 'drop_deleted', `Deleted the drop ${target.name}.`);
    }

    case 'product/assign': {
      const drop = findDrop(state, action.dropId);
      if (!drop) return state;
      const next = { ...state, dropProducts: [...state.dropProducts, ...action.rows] };
      const names = action.rows.map((r) => `“${r.productTitle}”`);
      const text = names.length === 1 ? names[0] : `${names.length} products`;
      return log(next, action, drop.id, 'product_assigned', `Assigned ${text} to ${drop.name}.`);
    }

    case 'product/remove': {
      const row = state.dropProducts.find((x) => x.id === action.id);
      if (!row) return state;
      const drop = findDrop(state, row.dropId);
      const next = { ...state, dropProducts: state.dropProducts.filter((x) => x.id !== action.id) };
      return log(next, action, row.dropId, 'product_removed', `Removed “${row.productTitle}” from ${drop?.name ?? 'a drop'}.`);
    }

    case 'product/restore': {
      const next = { ...state, dropProducts: [...state.dropProducts, action.row] };
      const drop = findDrop(state, action.row.dropId);
      return log(next, action, action.row.dropId, 'product_assigned', `Restored “${action.row.productTitle}” to ${drop?.name ?? 'a drop'}.`);
    }

    case 'product/toggleFeatured': {
      const row = state.dropProducts.find((x) => x.id === action.id);
      if (!row) return state;
      const drop = findDrop(state, row.dropId);
      const featured = !row.isFeatured;
      const next = {
        ...state,
        dropProducts: state.dropProducts.map((x) => (x.id === action.id ? { ...x, isFeatured: featured } : x)),
      };
      return log(
        next,
        action,
        row.dropId,
        'product_featured',
        `${featured ? 'Marked' : 'Unmarked'} “${row.productTitle}” as featured in ${drop?.name ?? 'a drop'}.`,
      );
    }

    case 'rec/setRead':
      return {
        ...state,
        recommendations: state.recommendations.map((r) =>
          r.id === action.id ? { ...r, isRead: action.isRead } : r,
        ),
      };

    case 'rec/markAllRead':
      return { ...state, recommendations: state.recommendations.map((r) => ({ ...r, isRead: true })) };

    case 'rec/restore':
      return {
        ...state,
        recommendations: [...state.recommendations, action.rec].sort((a, b) => a.id - b.id),
      };

    case 'rec/dismiss':
      return { ...state, recommendations: state.recommendations.filter((r) => r.id !== action.id) };

    case 'reset':
      return createInitialState();

    default:
      return state;
  }
}

export const describeStatus = (status) => STATUS_META[status]?.label ?? status;
