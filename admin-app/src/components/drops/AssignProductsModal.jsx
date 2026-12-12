import { useCallback, useEffect, useMemo, useState } from 'react';
import Modal from '../common/Modal.jsx';
import Button from '../common/Button.jsx';
import EmptyState from '../common/EmptyState.jsx';
import { SearchInput } from '../common/Controls.jsx';
import { StockTag } from '../common/Badges.jsx';
import { formatPrice, pluralize } from '../../lib/format.js';
import { fetchShopifyProducts } from '../../lib/api.js';
import { useData } from '../../hooks/useData.js';
import { useSettings } from '../../hooks/useSettings.js';
import { useToast } from '../../hooks/useToast.js';

export default function AssignProductsModal({ drop, onClose }) {
  const { dropProducts, assignProducts } = useData();
  const { settings } = useSettings();
  const toast = useToast();

  const [search, setSearch] = useState('');
  const [catalogue, setCatalogue] = useState([]);
  const [picked, setPicked] = useState(() => new Set());
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  // Load actual Shopify products.
  const loadCatalog = useCallback(async () => {
  try {
    const products = await fetchShopifyProducts();
    setCatalogue(products);
    setLoadError('');
  } catch (error) {
    console.error('Failed to load Shopify products:', error);
    setLoadError(error.message || 'Unable to load Shopify products.');
  } finally {
    setLoading(false);
  }
}, []);

useEffect(() => {
  Promise.resolve().then(loadCatalog);
}, [loadCatalog]);

  // Exclude products already assigned to this drop.
  const availableProducts = useMemo(() => {
    const taken = new Set(
      dropProducts
        .filter((item) => item.dropId === drop.id)
        .map((item) => item.shopifyProductId),
    );

    return catalogue.filter(
      (item) => !taken.has(item.shopifyProductId),
    );
  }, [catalogue, dropProducts, drop.id]);

  // Search by title or handle.
  const term = search.trim().toLowerCase();

  const visible = availableProducts.filter(
    (item) =>
      !term ||
      item.productTitle.toLowerCase().includes(term) ||
      (item.productHandle ?? '').toLowerCase().includes(term),
  );

  const toggle = (id) => {
    setPicked((previous) => {
      const next = new Set(previous);

      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }

      return next;
    });
  };

  // Assign selected Shopify products to the drop.
  const submit = async () => {
    const items = availableProducts.filter(
      (item) => picked.has(item.shopifyProductId),
    );

    try {
      await assignProducts(drop.id, items);

      toast.success(
        `Assigned ${pluralize(items.length, 'product')} to ${drop.name}.`,
      );

      onClose();
    } catch (error) {
      console.error('Product assignment failed:', error);

      toast.error(
        error.message || 'Unable to assign products.',
      );
    }
  };

  return (
    <Modal
      open
      size="lg"
      onClose={onClose}
      title="Assign products"
      description={`Choose products from your Shopify catalogue to add to ${drop.name}.`}
      footer={
        <>
          <p className="modal__note muted">
            Live products from your Shopify store.
          </p>

          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>

          <Button
            variant="accent"
            disabled={picked.size === 0 || loading}
            onClick={submit}
          >
            {picked.size
              ? `Assign ${pluralize(picked.size, 'product')}`
              : 'Assign products'}
          </Button>
        </>
      }
    >
      <SearchInput
        value={search}
        onChange={setSearch}
        label="Search products"
        placeholder="Search by title or handle"
      />

      {loading ? (
        <p className="muted" role="status">
          Loading products from Shopify...
        </p>
      ) : loadError ? (
        <EmptyState
          mood="search"
          title="Unable to load products"
          body={loadError}
          action={
            <Button
              variant="accent"
              onClick={() => {
                setLoading(true);
                setLoadError('');
                loadCatalog();
              }}
            >
              Try again
            </Button>
          }
        />
      ) : availableProducts.length === 0 ? (
        <EmptyState
          mood="happy"
          title="No products available"
          body="All Shopify products are already assigned to this drop."
        />
      ) : visible.length === 0 ? (
        <EmptyState
          mood="search"
          title="No products match"
          body="Try another search."
        />
      ) : (
        <ul className="pick-list">
          {visible.map((item) => {
            const id = `pick-${item.shopifyProductId}`;
            const on = picked.has(item.shopifyProductId);

            return (
              <li
                key={item.shopifyProductId}
                className={`pick ${on ? 'is-on' : ''}`}
              >
                <input
                  id={id}
                  type="checkbox"
                  checked={on}
                  onChange={() => toggle(item.shopifyProductId)}
                />

                <label htmlFor={id} className="pick__label">
                  <span className="pick__title">
                    {item.productTitle}
                  </span>

                  <span className="pick__meta muted nums">
                    {item.productHandle}, {formatPrice(item.price)}
                  </span>
                </label>

                <StockTag
                  quantity={item.inventoryQuantity}
                  threshold={settings.lowStockThreshold}
                />
              </li>
            );
          })}
        </ul>
      )}
    </Modal>
  );
}