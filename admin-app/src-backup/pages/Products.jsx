import { useMemo, useState } from 'react';
import PageHeader from '../components/common/PageHeader.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import Button from '../components/common/Button.jsx';
import { Segmented, SearchInput, SelectControl, SortHeader } from '../components/common/Controls.jsx';
import { StatusSticker, StockTag } from '../components/common/Badges.jsx';
import { FeaturedToggle } from '../components/products/ProductRowActions.jsx';
import { Link } from '../lib/router.js';
import { useData } from '../hooks/useData.js';
import { useSettings } from '../hooks/useSettings.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { sortList } from '../lib/selectors.js';
import { stockLevel } from '../lib/scoring.js';
import { formatPrice, pluralize } from '../lib/format.js';

const GETTERS = {
  productTitle: (r) => r.productTitle,
  price: (r) => Number(r.price),
  inventoryQuantity: (r) => r.inventoryQuantity,
  dropName: (r) => r.dropName,
};

export default function Products() {
  useDocumentTitle('Products');
  const { drops, dropProducts } = useData();
  const { settings } = useSettings();
  const threshold = settings.lowStockThreshold;

  const [search, setSearch] = useState('');
  const [dropId, setDropId] = useState('all');
  const [stock, setStock] = useState('all');
  const [sort, setSort] = useState({ field: 'productTitle', dir: 'asc' });

  const dropById = useMemo(() => new Map(drops.map((d) => [d.id, d])), [drops]);
  const all = useMemo(
    () => dropProducts.map((row) => ({ ...row, dropName: dropById.get(row.dropId)?.name ?? '', drop: dropById.get(row.dropId) })),
    [dropProducts, dropById],
  );

  const counts = useMemo(
    () => ({
      all: all.length,
      featured: all.filter((r) => r.isFeatured).length,
      low: all.filter((r) => stockLevel(r.inventoryQuantity, threshold) === 'low').length,
      out: all.filter((r) => r.inventoryQuantity <= 0).length,
    }),
    [all, threshold],
  );

  const rows = useMemo(() => {
    const term = search.trim().toLowerCase();
    const filtered = all.filter((r) => {
      if (dropId !== 'all' && r.dropId !== Number(dropId)) return false;
      if (stock === 'featured' && !r.isFeatured) return false;
      if (stock === 'low' && stockLevel(r.inventoryQuantity, threshold) !== 'low') return false;
      if (stock === 'out' && r.inventoryQuantity > 0) return false;
      if (!term) return true;
      return (
        r.productTitle.toLowerCase().includes(term) ||
        (r.productHandle ?? '').toLowerCase().includes(term) ||
        r.shopifyProductId.includes(term)
      );
    });
    return sortList(filtered, sort, GETTERS);
  }, [all, search, dropId, stock, sort, threshold]);

  const onSort = (field) =>
    setSort((s) => (s.field === field ? { field, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { field, dir: 'asc' }));
  const clear = () => { setSearch(''); setDropId('all'); setStock('all'); };

  return (
    <>
      <PageHeader
        title="Products"
        description="Every product assigned to a drop, with its price and stock."
      />

      <div className="toolbar">
        <SearchInput value={search} onChange={setSearch} label="Search products" placeholder="Search by title, handle or Shopify ID" />
        <SelectControl
          label="Drop"
          value={dropId}
          onChange={setDropId}
          options={[{ value: 'all', label: 'All drops' }, ...drops.map((d) => ({ value: String(d.id), label: d.name }))]}
        />
      </div>
      <Segmented
        label="Filter products"
        value={stock}
        onChange={setStock}
        options={[
          { value: 'all', label: 'All', count: counts.all },
          { value: 'featured', label: 'Featured', count: counts.featured },
          { value: 'low', label: 'Low stock', count: counts.low },
          { value: 'out', label: 'Sold out', count: counts.out },
        ]}
      />
      <p className="result-note muted" role="status">
        {rows.length === all.length ? pluralize(all.length, 'assignment') : `${rows.length} of ${all.length} assignments`}
        . A product in two drops appears twice.
      </p>

      {rows.length === 0 ? (
        all.length === 0 ? (
          <EmptyState title="No products assigned" body="Open a drop and assign products to see them here." action={<Button to="/drops" variant="accent" iconAfter="arrow-right">Go to drops</Button>} />
        ) : (
          <EmptyState mood="search" title="No products match" body="Try another search, or clear the filters." action={<Button variant="ghost" onClick={clear}>Clear filters</Button>} />
        )
      ) : (
        <div className="table-wrap surface">
          <table className="table table--cards">
            <thead>
              <tr>
                <SortHeader label="Product" field="productTitle" sort={sort} onSort={onSort} />
                <th scope="col">Shopify ID</th>
                <SortHeader label="Price" field="price" sort={sort} onSort={onSort} />
                <SortHeader label="Inventory" field="inventoryQuantity" sort={sort} onSort={onSort} />
                <SortHeader label="Assigned drop" field="dropName" sort={sort} onSort={onSort} />
                <th scope="col">Featured</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <td className="cell-main" data-label="Product">
                    <span className="row-title">{row.productTitle}</span>
                    <p className="row-sub muted">/{row.productHandle}</p>
                  </td>
                  <td data-label="Shopify ID" className="nums muted">{row.shopifyProductId}</td>
                  <td data-label="Price" className="nums">{formatPrice(row.price)}</td>
                  <td data-label="Inventory"><StockTag quantity={row.inventoryQuantity} threshold={threshold} /></td>
                  <td data-label="Drop">
                    {row.drop ? (
                      <span className="drop-cell">
                        <Link to={`/drops/${row.drop.id}`} className="row-link">{row.drop.name}</Link>
                        <StatusSticker status={row.drop.status} />
                      </span>
                    ) : '—'}
                  </td>
                  <td data-label="Featured"><FeaturedToggle row={row} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
