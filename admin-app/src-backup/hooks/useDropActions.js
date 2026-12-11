import { useData } from './useData.js';
import { useToast } from './useToast.js';
import { useDropForm } from './useDropForm.js';
import { STATUS_META } from '../lib/constants.js';
import { toLocalInput } from '../lib/format.js';
import { validateDrop } from '../lib/validation.js';

/* Status changes follow the same rules as the edit form. If the dates
   don't allow the change, explain why and open the form to fix them. */
export function useDropActions() {
  const { drops, updateDrop } = useData();
  const toast = useToast();
  const { openEdit } = useDropForm();

  const changeStatus = (drop, status) => {
    if (drop.status === status) return;
    const label = STATUS_META[status].label;
    const errors = validateDrop(
      {
        name: drop.name,
        description: drop.description ?? '',
        status,
        startAt: toLocalInput(drop.startAt),
        endAt: toLocalInput(drop.endAt),
      },
      drops,
      drop.id,
    );
    const blocker = errors.startAt || errors.endAt;
    if (blocker) {
      toast.error(`${drop.name} can’t be ${label.toLowerCase()} yet. ${blocker}`, {
        action: { label: 'Fix dates', onClick: () => openEdit({ ...drop, status }) },
      });
      return;
    }
    updateDrop(drop.id, { status });
    toast.success(`${drop.name} is now ${label.toLowerCase()}.`);
  };

  return { changeStatus };
}
