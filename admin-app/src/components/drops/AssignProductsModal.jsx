import { useMemo, useState } from 'react';
import Modal from '../common/Modal.jsx';
import Button from '../common/Button.jsx';
import EmptyState from '../common/EmptyState.jsx';
import { SearchInput } from '../common/Controls.jsx';
import { StockTag } from '../common/Badges.jsx';
import { sampleCatalog } from '../../data/mockData.js';
import { formatPrice, pluralize } from '../../lib/format.js';
import { useData } from '../../hooks/useData.js';
import { useSettings } from '../../hooks/useSettings.js';
import { useToast } from '../../hooks/useToast.js';

/* Choose products to put in a drop. The list here is sample catalogue data;
   it becomes a Shopify Admin API product search later. */
export default function AssignProductsModal({ drop, onClose }) {
  const { dropProducts, assignProducts } = useData();
  const { settings } = useSettings();
  const toast = useToast();
  const [search, setSearch] = useState('');
  const [picked, setPicked] = useState(() => new Set());

  const catalogue = useMemo(() => {
    const taken = new Set(dropProducts.filter((x) => x.dropId === drop.id).map((x) => x.shopifyProductId));
    const seen = new Map();
    for (const item of sampleCatalog) seen.set(item.shopifyProductId, item);
    for (const row of dropProducts) {
      if (!seen.has(row.shopifyProductId)) {
        seen.set(row.shopifyProductId, {
          shopifyProductId: row.shopifyProductId,
          productTitle: row.productTitle,
          productHandle: row.productHandle,
          price: row.price,
          inventoryQuantity: row.inventoryQuantity,
        });
      }
    }
    return [...seen.values()].filter((x) => !taken.has(x.shopifyProductId));
  }, [dropProducts, drop.id]);

  const term = search.trim().toLowerCase();
  const visible = catalogue.filter((x) => !term || x.productTitle.toLowerCase().includes(term) || (x.productHandle ?? '').includes(term));

  const toggle = (id) =>
    setPicked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const submit = async () => {
    const items = catalogue.filter((x) => picked.has(x.shopifyProductId));

    try {
      await assignProducts(drop.id, items);
      toast.success(`Assigned ${pluralize(items.length, 'product')} to ${drop.name}.`);
      onClose();
    } catch (error) {
      console.error('Product assignment failed:', error);
      toast.error(error.message || 'Unable to assign products.');
    }
  };

  return (
    <Modal
      open
      size="lg"
      onClose={onClose}
      title="Assign products"
      description={`Add products to ${drop.name}. A product can only be in a drop once.`}
      footer={
        <>
          <p className="modal__note muted">Sample catalogue. Live Shopify products come later.</p>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button variant="accent" disabled={picked.size === 0} onClick={submit}>
            {picked.size ? `Assign ${pluralize(picked.size, 'product')}` : 'Assign products'}
          </Button>
        </>
      }
    >
      <SearchInput value={search} onChange={setSearch} label="Search products" placeholder="Search by title or handle" />
      {catalogue.length === 0 ? (
        <EmptyState mood="happy" title="Everything is already in this drop" body="Every sample product has been assigned." />
      ) : visible.length === 0 ? (
        <EmptyState mood="search" title="No products match" body="Check the spelling or clear the search." />
      ) : (
        <ul className="pick-list">
          {visible.map((item) => {
            const id = `pick-${item.shopifyProductId}`;
            const on = picked.has(item.shopifyProductId);
            return (
              <li key={item.shopifyProductId} className={`pick ${on ? 'is-on' : ''}`}>
                <input id={id} type="checkbox" checked={on} onChange={() => toggle(item.shopifyProductId)} />
                <label htmlFor={id} className="pick__label">
                  <span className="pick__title">{item.productTitle}</span>
                  <span className="pick__meta muted nums">{item.productHandle}, {formatPrice(item.price)}</span>
                </label>
                <StockTag quantity={item.inventoryQuantity} threshold={settings.lowStockThreshold} />
              </li>
            );
          })}
        </ul>
      )}
    </Modal>
  );
}
