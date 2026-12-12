import { useMemo, useState } from 'react';
import PageHeader from '../components/common/PageHeader.jsx';
import Button from '../components/common/Button.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import { Segmented, SelectControl } from '../components/common/Controls.jsx';
import RecommendationCard from '../components/recommendations/RecommendationCard.jsx';
import { useData } from '../hooks/useData.js';
import { useToast } from '../hooks/useToast.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { REC_TYPES } from '../lib/constants.js';

export default function Recommendations() {
  useDocumentTitle('Recommendations');

  const { recommendations, drops, markAllRead } = useData();
  const toast = useToast();

  const [view, setView] = useState('all');
  const [type, setType] = useState('all');
  const [order, setOrder] = useState('score');
  const [markingAll, setMarkingAll] = useState(false);

  const dropNames = useMemo(
    () => new Map(drops.map((d) => [d.id, d.name])),
    [drops],
  );

  const unread = recommendations.filter((r) => !r.isRead).length;

  const rows = useMemo(() => {
    const filtered = recommendations.filter(
      (r) =>
        (view === 'all' || !r.isRead) &&
        (type === 'all' || r.recommendationType === type),
    );

    return filtered.sort((a, b) =>
      order === 'score'
        ? b.score - a.score
        : new Date(b.createdAt) - new Date(a.createdAt),
    );
  }, [recommendations, view, type, order]);

  async function handleMarkAllRead() {
    if (markingAll || unread === 0) return;

    setMarkingAll(true);

    try {
      await markAllRead();
      toast.success('All recommendations marked as read.');
    } catch (error) {
      console.error('Failed to mark recommendations as read:', error);
      toast.error(error.message || 'Unable to update recommendations.');
    } finally {
      setMarkingAll(false);
    }
  }

  return (
    <>
      <PageHeader
        title="Recommendations"
        description="Things worth fixing before they cost you a launch, ranked by priority."
        actions={
          <Button
            variant="ghost"
            icon="check"
            disabled={unread === 0 || markingAll}
            onClick={handleMarkAllRead}
          >
            {markingAll ? 'Saving...' : 'Mark all read'}
          </Button>
        }
      />

      <div className="toolbar">
        <Segmented
          label="Read status"
          value={view}
          onChange={setView}
          options={[
            { value: 'all', label: 'All', count: recommendations.length },
            { value: 'unread', label: 'Unread', count: unread },
          ]}
        />

        <div className="toolbar__sort">
          <SelectControl
            label="Type"
            value={type}
            onChange={setType}
            options={[
              { value: 'all', label: 'All types' },
              ...Object.entries(REC_TYPES).map(([value, v]) => ({
                value,
                label: v.label,
              })),
            ]}
          />

          <SelectControl
            label="Order"
            value={order}
            onChange={setOrder}
            options={[
              { value: 'score', label: 'Highest priority' },
              { value: 'newest', label: 'Newest' },
            ]}
          />
        </div>
      </div>

      {rows.length === 0 ? (
        recommendations.length === 0 || view === 'unread' ? (
          <EmptyState
            mood="happy"
            title="All caught up"
            body="No recommendations need your attention."
          />
        ) : (
          <EmptyState
            mood="search"
            title="Nothing of that type"
            body="Try another type."
            action={
              <Button variant="ghost" onClick={() => setType('all')}>
                Show all types
              </Button>
            }
          />
        )
      ) : (
        <div className="stack">
          {rows.map((rec) => (
            <RecommendationCard
              key={rec.id}
              rec={rec}
              dropName={dropNames.get(rec.dropId)}
            />
          ))}
        </div>
      )}
    </>
  );
}