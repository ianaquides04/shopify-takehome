import { useData } from './useData.js';
import { useDropForm } from './useDropForm.js';
import { navigate } from '../lib/router.js';
import { REC_TYPES } from '../lib/constants.js';

/* What the primary button on a recommendation does. Acting also marks it read. */
export function useRecommendationActions() {
  const { drops, setRecRead } = useData();
  const { openEdit } = useDropForm();

  const labelFor = (rec) => REC_TYPES[rec.recommendationType]?.action ?? 'Open drop';

  const canRun = (rec) => rec.dropId != null && drops.some((d) => d.id === rec.dropId);

  const run = (rec) => {
    const drop = drops.find((d) => d.id === rec.dropId);
    if (!drop) return;
    if (!rec.isRead) setRecRead(rec.id, true);
    switch (rec.recommendationType) {
      case 'low_inventory':
      case 'inventory_concern':
        navigate(`/drops/${drop.id}?tab=products`);
        break;
      case 'product_organization':
        navigate(`/drops/${drop.id}?tab=products&assign=1`);
        break;
      case 'needs_attention':
        openEdit(drop);
        break;
      default:
        navigate(`/drops/${drop.id}`);
    }
  };

  return { labelFor, canRun, run };
}
