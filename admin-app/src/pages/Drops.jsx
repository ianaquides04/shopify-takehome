import { useMemo, useState } from 'react';
import PageHeader from '../components/common/PageHeader.jsx';
import Button from '../components/common/Button.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import Icon from '../components/common/Icon.jsx';
import { ConfirmDialog } from '../components/common/Modal.jsx';
import { Segmented, SearchInput, SelectControl, SortHeader } from '../components/common/Controls.jsx';
import { ScoreMeter, StatusSticker } from '../components/common/Badges.jsx';
import DropMenu from '../components/drops/DropMenu.jsx';
import { Link, useRoute } from '../lib/router.js';
import { useData } from '../hooks/useData.js';
import { useSettings } from '../hooks/useSettings.js';
import { useToast } from '../hooks/useToast.js';
import { useDropForm } from '../hooks/useDropForm.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { DROP_STATUSES, STATUS_META } from '../lib/constants.js';
import { enrichDrops, sortList } from '../lib/selectors.js';
import { formatShortDate, pluralize } from '../lib/format.js';

const GETTERS = {
  name: (d) => d.name,
  startAt: (d) => (d.startAt ? new Date(d.startAt).getTime() : null),
  productCount: (d) => d.productCount,
  score: (d) => d.score.total,
  updatedAt: (d) => new Date(d.updatedAt).getTime(),
};
const SORT_OPTIONS = [
  { value: 'updatedAt', label: 'Last updated' },
  { value: 'name', label: 'Name' },
  { value: 'startAt', label: 'Start date' },
  { value: 'productCount', label: 'Products' },
  { value: 'score', label: 'Readiness score' },
];
const DEFAULT_DIR = { name: 'asc', startAt: 'asc' };

export default function Drops() {
  useDocumentTitle('Drops');
  const { query } = useRoute();
  const { drops, dropProducts, deleteDrop } = useData();
  const { settings } = useSettings();
  const toast = useToast();
  const { openCreate } = useDropForm();

  const initialStatus = query.get('status');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState(DROP_STATUSES.includes(initialStatus) ? initialStatus : 'all');
  const [sort, setSort] = useState({ field: 'updatedAt', dir: 'desc' });
  const [toDelete, setToDelete] = useState(null);

  const rich = useMemo(
    () => enrichDrops(drops, dropProducts, settings.lowStockThreshold),
    [drops, dropProducts, settings.lowStockThreshold],
  );

  const counts = useMemo(() => {
    const c = { all: rich.length };
    DROP_STATUSES.forEach((s) => { c[s] = rich.filter((d) => d.status === s).length; });
    return c;
  }, [rich]);

  const rows = useMemo(() => {
    const term = search.trim().toLowerCase();
    const filtered = rich.filter(
      (d) =>
        (status === 'all' || d.status === status) &&
        (!term || d.name.toLowerCase().includes(term) || (d.description ?? '').toLowerCase().includes(term)),
    );
    return sortList(filtered, sort, GETTERS);
  }, [rich, search, status, sort]);

  const setField = (field) => setSort({ field, dir: DEFAULT_DIR[field] ?? 'desc' });
  const onSort = (field) =>
    setSort((s) => (s.field === field ? { field, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { field, dir: DEFAULT_DIR[field] ?? 'desc' }));
  const clear = () => { setSearch(''); setStatus('all'); };

  const confirmDelete = async () => {
    if (!toDelete) return;

    try {
      await deleteDrop(toDelete.id);
      toast.success(`“${toDelete.name}” deleted.`);
      setToDelete(null);
    } catch (error) {
      console.error('Failed to delete drop:', error);
      toast.error(error.message || 'Unable to delete drop. Please try again.');
    }
  };

  const filtering = search || status !== 'all';

  return (
    <>
      <PageHeader
        title="Drops"
        description="Plan, schedule and track every product release."
        actions={<Button variant="accent" icon="plus" onClick={openCreate}>New drop</Button>}
      />

      <div className="toolbar">
        <SearchInput value={search} onChange={setSearch} label="Search drops" placeholder="Search by name or description" />
        <div className="toolbar__sort">
          <SelectControl label="Sort by" value={sort.field} onChange={setField} options={SORT_OPTIONS} />
          <button
            type="button"
            className="icon-btn icon-btn--boxed"
            aria-label={sort.dir === 'asc' ? 'Sorted ascending, switch to descending' : 'Sorted descending, switch to ascending'}
            onClick={() => setSort((s) => ({ ...s, dir: s.dir === 'asc' ? 'desc' : 'asc' }))}
          >
            <Icon name={sort.dir === 'asc' ? 'arrow-up' : 'arrow-down'} size={18} />
          </button>
        </div>
      </div>
      <Segmented
        label="Filter by status"
        value={status}
        onChange={setStatus}
        options={[
          { value: 'all', label: 'All', count: counts.all },
          ...DROP_STATUSES.map((s) => ({ value: s, label: STATUS_META[s].label, count: counts[s] })),
        ]}
      />

      <p className="result-note muted" role="status">
        {filtering ? `${rows.length} of ${drops.length} drops` : pluralize(drops.length, 'drop')}
      </p>

      {rows.length === 0 ? (
        drops.length === 0 ? (
          <EmptyState
            title="No drops yet"
            body="A drop is a themed release: a name, a window, and the products that go with it."
            action={<Button variant="accent" icon="plus" onClick={openCreate}>Create your first drop</Button>}
          />
        ) : (
          <EmptyState
            mood="search"
            title="No drops match"
            body="Try a different word, or clear the filters."
            action={<Button variant="ghost" onClick={clear}>Clear filters</Button>}
          />
        )
      ) : (
        <div className="table-wrap surface">
          <table className="table table--cards">
            <thead>
              <tr>
                <SortHeader label="Drop" field="name" sort={sort} onSort={onSort} />
                <th scope="col">Status</th>
                <SortHeader label="Schedule" field="startAt" sort={sort} onSort={onSort} />
                <SortHeader label="Products" field="productCount" sort={sort} onSort={onSort} />
                <SortHeader label="Score" field="score" sort={sort} onSort={onSort} />
                <th scope="col"><span className="visually-hidden">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((drop) => (
                <tr key={drop.id}>
                  <td className="cell-main" data-label="Drop">
                    <Link to={`/drops/${drop.id}`} className="row-title">{drop.name}</Link>
                    <p className="row-sub muted">{drop.description || 'No description yet.'}</p>
                  </td>
                  <td data-label="Status"><StatusSticker status={drop.status} /></td>
                  <td data-label="Schedule" className="nums">
                    {drop.startAt ? (
                      <>
                        {formatShortDate(drop.startAt)}
                        <span className="muted">{drop.endAt ? ` to ${formatShortDate(drop.endAt)}` : ' onward'}</span>
                      </>
                    ) : (
                      <span className="muted">Not scheduled</span>
                    )}
                  </td>
                  <td data-label="Products" className="nums">
                    {drop.productCount}
                    {drop.featuredCount > 0 && (
                      <span className="muted"> ({drop.featuredCount} featured)</span>
                    )}
                  </td>
                  <td data-label="Score"><ScoreMeter score={drop.score.total} label={`Readiness of ${drop.name}`} compact /></td>
                  <td className="cell-actions">
                    <DropMenu drop={drop} onDelete={setToDelete} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(toDelete)}
        tone="danger"
        title="Delete this drop?"
        body={toDelete ? `“${toDelete.name}” and its ${pluralize(dropProducts.filter((x) => x.dropId === toDelete.id).length, 'assigned product')} will be removed from this preview. In production this can’t be undone.` : ''}
        confirmLabel="Delete drop"
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </>
  );
}

