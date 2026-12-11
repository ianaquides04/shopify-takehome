import { useMemo, useState } from 'react';
import PageHeader from '../components/common/PageHeader.jsx';
import Button from '../components/common/Button.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import { ConfirmDialog } from '../components/common/Modal.jsx';
import { SortHeader, Tabs } from '../components/common/Controls.jsx';
import { tabPanelProps } from '../lib/a11y.js';
import { StatusSticker, StockTag } from '../components/common/Badges.jsx';
import DropMenu from '../components/drops/DropMenu.jsx';
import DropSummary from '../components/drops/DropSummary.jsx';
import AssignProductsModal from '../components/drops/AssignProductsModal.jsx';
import { FeaturedToggle, RemoveButton } from '../components/products/ProductRowActions.jsx';
import ActivityItem from '../components/activity/ActivityItem.jsx';
import RecommendationCard from '../components/recommendations/RecommendationCard.jsx';
import { navigate } from '../lib/router.js';
import { useData } from '../hooks/useData.js';
import { useSettings } from '../hooks/useSettings.js';
import { useToast } from '../hooks/useToast.js';
import { useDropForm } from '../hooks/useDropForm.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { enrichDrops, sortList } from '../lib/selectors.js';
import { formatPrice, pluralize } from '../lib/format.js';

const GETTERS = {
  productTitle: (x) => x.productTitle,
  price: (x) => Number(x.price),
  inventoryQuantity: (x) => x.inventoryQuantity,
};
const TAB_IDS = ['products', 'recommendations', 'activity'];

export default function DropDetails({ id, query }) {
  const { drops, dropProducts, activity, recommendations, deleteDrop } = useData();
  const { settings } = useSettings();
  const toast = useToast();
  const { openEdit } = useDropForm();
  const [sort, setSort] = useState({ field: 'productTitle', dir: 'asc' });
  const [confirmDelete, setConfirmDelete] = useState(false);

  const threshold = settings.lowStockThreshold;
  const drop = useMemo(
    () => enrichDrops(drops.filter((d) => d.id === id), dropProducts, threshold)[0],
    [drops, dropProducts, id, threshold],
  );
  useDocumentTitle(drop ? drop.name : 'Drop not found');

  const tab = TAB_IDS.includes(query.get('tab')) ? query.get('tab') : 'products';
  const assignOpen = query.get('assign') === '1';
  const setUrl = (nextTab, assign) =>
    navigate(`/drops/${id}?tab=${nextTab}${assign ? '&assign=1' : ''}`, { replace: true });

  if (!drop) {
    return (
      <EmptyState
        mood="search"
        title="Drop not found"
        body="It may have been deleted, or the link is wrong."
        action={<Button to="/drops" variant="accent" icon="arrow-left">Back to drops</Button>}
      />
    );
  }

  const recs = recommendations.filter((r) => r.dropId === id).sort((a, b) => b.score - a.score);
  const logs = activity.filter((a) => a.dropId === id);
  const products = sortList(drop.products, sort, GETTERS);
  const featured = drop.products.filter((x) => x.isFeatured);
  const unreadRecs = recs.filter((r) => !r.isRead).length;
  const onSort = (field) =>
    setSort((s) => (s.field === field ? { field, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { field, dir: 'asc' }));

  const doDelete = async () => {
    try {
      await deleteDrop(id);
      toast.success(`“${drop.name}” deleted.`);
      setConfirmDelete(false);
      navigate('/drops');
    } catch (error) {
      console.error('Failed to delete drop:', error);
      toast.error(error.message || 'Unable to delete drop. Please try again.');
    }
  };

  return (
    <>
      <PageHeader
        crumbs={[{ label: 'Drops', to: '/drops' }, { label: drop.name }]}
        title={drop.name}
        actions={
          <>
            <Button variant="ghost" icon="edit" onClick={() => openEdit(drop)}>Edit</Button>
            <Button variant="accent" icon="plus" onClick={() => setUrl('products', true)}>Assign products</Button>
            <DropMenu drop={drop} showView={false} onDelete={() => setConfirmDelete(true)} />
          </>
        }
      >
        <div className="detail-lead">
          <StatusSticker status={drop.status} />
          <p className="detail-desc">{drop.description || 'No description yet. Add one so the team knows what this drop is about.'}</p>
        </div>
      </PageHeader>

      <DropSummary drop={drop} />

      <Tabs
        idBase="drop"
        label="Drop sections"
        value={tab}
        onChange={(next) => setUrl(next, false)}
        tabs={[
          { id: 'products', label: 'Products', count: drop.productCount },
          { id: 'recommendations', label: 'Recommendations', count: unreadRecs ? `${unreadRecs} new` : recs.length },
          { id: 'activity', label: 'Activity', count: logs.length },
        ]}
      />

      {tab === 'products' && (
        <div {...tabPanelProps('drop', 'products')} className="tabpanel">
          {drop.products.length === 0 ? (
            <EmptyState
              title="No products in this drop"
              body="Assign products to price them, track their stock and feature the stars of the release."
              action={<Button variant="accent" icon="plus" onClick={() => setUrl('products', true)}>Assign products</Button>}
            />
          ) : (
            <>
              <p className="featured-line">
                <span className="featured-line__label">Featured</span>
                {featured.length === 0 ? (
                  <span className="muted">None yet. Click a star to feature a product.</span>
                ) : (
                  featured.map((x) => <span key={x.id} className="chip">{x.productTitle}</span>)
                )}
              </p>
              <div className="table-wrap surface">
                <table className="table table--cards">
                  <thead>
                    <tr>
                      <SortHeader label="Product" field="productTitle" sort={sort} onSort={onSort} />
                      <th scope="col">Shopify ID</th>
                      <SortHeader label="Price" field="price" sort={sort} onSort={onSort} />
                      <SortHeader label="Inventory" field="inventoryQuantity" sort={sort} onSort={onSort} />
                      <th scope="col">Featured</th>
                      <th scope="col"><span className="visually-hidden">Remove</span></th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map((row) => (
                      <tr key={row.id}>
                        <td className="cell-main" data-label="Product">
                          <span className="row-title">{row.productTitle}</span>
                          <p className="row-sub muted">/{row.productHandle}</p>
                        </td>
                        <td data-label="Shopify ID" className="nums muted">{row.shopifyProductId}</td>
                        <td data-label="Price" className="nums">{formatPrice(row.price)}</td>
                        <td data-label="Inventory"><StockTag quantity={row.inventoryQuantity} threshold={threshold} /></td>
                        <td data-label="Featured"><FeaturedToggle row={row} /></td>
                        <td className="cell-actions"><RemoveButton row={row} dropName={drop.name} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      )}

      {tab === 'recommendations' && (
        <div {...tabPanelProps('drop', 'recommendations')} className="tabpanel">
          {recs.length === 0 ? (
            <EmptyState mood="happy" title="Nothing to flag" body="No recommendations for this drop right now." />
          ) : (
            <div className="stack">
              {recs.map((rec) => <RecommendationCard key={rec.id} rec={rec} dropName={drop.name} />)}
            </div>
          )}
        </div>
      )}

      {tab === 'activity' && (
        <div {...tabPanelProps('drop', 'activity')} className="tabpanel">
          {logs.length === 0 ? (
            <EmptyState title="No activity yet" body="Changes to this drop will show up here." />
          ) : (
            <ul className="acts acts--page surface">
              {logs.map((entry) => <ActivityItem key={entry.id} entry={entry} showDrop={false} />)}
            </ul>
          )}
        </div>
      )}

      {assignOpen && <AssignProductsModal drop={drop} onClose={() => setUrl(tab, false)} />}

      <ConfirmDialog
        open={confirmDelete}
        tone="danger"
        title="Delete this drop?"
        body={`“${drop.name}” and its ${pluralize(drop.productCount, 'assigned product')} will be removed from this preview. In production this can’t be undone.`}
        confirmLabel="Delete drop"
        onConfirm={doDelete}
        onCancel={() => setConfirmDelete(false)}
      />
    </>
  );
}
