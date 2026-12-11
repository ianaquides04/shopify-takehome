import Icon from '../common/Icon.jsx';
import { useData } from '../../hooks/useData.js';
import { useToast } from '../../hooks/useToast.js';

/* Star toggle + remove button, shared by the drop page and the products page. */
export function FeaturedToggle({ row }) {
  const { toggleFeatured } = useData();
  return (
    <button
      type="button"
      className={`star ${row.isFeatured ? 'is-on' : ''}`}
      aria-pressed={row.isFeatured}
      aria-label={`Featured: ${row.productTitle}`}
      title={row.isFeatured ? 'Featured. Click to unfeature.' : 'Click to feature'}
      onClick={() => toggleFeatured(row.id)}
    >
      <Icon name="star" size={18} filled={row.isFeatured} />
    </button>
  );
}

export function RemoveButton({ row, dropName }) {
  const { removeProduct, restoreProduct } = useData();
  const toast = useToast();
  const remove = async () => {
    const snapshot = row;

    try {
      await removeProduct(row.id);

      toast.toast(`Removed “${row.productTitle}” from ${dropName}.`, {
        action: {
          label: 'Undo',
          onClick: async () => {
            try {
              await restoreProduct(snapshot);
              toast.toast(`Restored “${row.productTitle}”.`);
            } catch (error) {
              toast.toast(error.message || 'Unable to restore product.');
            }
          },
        },
        duration: 7000,
      });
    } catch (error) {
      toast.toast(error.message || 'Unable to remove product.');
    }
  };
  return (
    <button type="button" className="icon-btn icon-btn--danger" aria-label={`Remove ${row.productTitle} from ${dropName}`} title="Remove from drop" onClick={remove}>
      <Icon name="trash" size={18} />
    </button>
  );
}
