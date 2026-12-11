import { useMemo } from 'react';
import PageHeader from '../components/common/PageHeader.jsx';
import Panel from '../components/common/Panel.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import NextDropHero from '../components/dashboard/NextDropHero.jsx';
import StatStrip from '../components/dashboard/StatStrip.jsx';
import InventoryOverview from '../components/dashboard/InventoryOverview.jsx';
import DropReadiness from '../components/dashboard/DropReadiness.jsx';
import UpcomingDrops from '../components/dashboard/UpcomingDrops.jsx';
import ActivityItem from '../components/activity/ActivityItem.jsx';
import RecommendationCard from '../components/recommendations/RecommendationCard.jsx';
import { useNow } from '../hooks/useNow.js';
import { useData } from '../hooks/useData.js';
import { useSettings } from '../hooks/useSettings.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { enrichDrops } from '../lib/selectors.js';
import { inventorySummary } from '../lib/scoring.js';
import { pluralize } from '../lib/format.js';

export default function Dashboard() {
  useDocumentTitle('Dashboard');
  const { drops, dropProducts, activity, recommendations } = useData();
  const { settings } = useSettings();
  const threshold = settings.lowStockThreshold;
  const now = useNow();

  const model = useMemo(() => {
    const rich = enrichDrops(drops, dropProducts, threshold);
    const byStart = (a, b) => new Date(a.startAt) - new Date(b.startAt);
    const scheduled = rich.filter((d) => d.status === 'scheduled' && d.startAt).sort(byStart);
    const upcoming = scheduled.filter((d) => new Date(d.startAt).getTime() >= now);
    const active = rich.filter((d) => d.status === 'active');
    const hero = upcoming[0] ?? active.sort((a, b) => new Date(a.endAt ?? 8.64e15) - new Date(b.endAt ?? 8.64e15))[0] ?? null;
    const open = rich.filter((d) => d.status !== 'completed').sort((a, b) => b.score.total - a.score.total);
    const attention = [...dropProducts]
      .filter((x) => x.inventoryQuantity <= threshold)
      .sort((a, b) => a.inventoryQuantity - b.inventoryQuantity)
      .slice(0, 5);
    return {
      rich,
      hero,
      upcoming: upcoming.slice(0, 4),
      open,
      attention,
      summary: inventorySummary(dropProducts, threshold),
      count: (status) => rich.filter((d) => d.status === status).length,
    };
  }, [drops, dropProducts, threshold, now]);

  const dropNames = useMemo(() => new Map(drops.map((d) => [d.id, d.name])), [drops]);
  const unread = recommendations.filter((r) => !r.isRead).sort((a, b) => b.score - a.score);
  const sold = model.summary.out;

  const stats = [
    { label: 'Total drops', value: drops.length, note: `${model.count('draft')} draft, ${model.count('completed')} completed`, to: '/drops' },
    { label: 'Active', value: model.count('active'), note: model.count('active') ? 'Live right now' : 'Nothing live', to: '/drops?status=active' },
    { label: 'Scheduled', value: model.count('scheduled'), note: model.upcoming[0] ? `Next ${new Date(model.upcoming[0].startAt).toLocaleDateString('en', { month: 'short', day: 'numeric' })}` : 'Nothing queued', to: '/drops?status=scheduled' },
    { label: 'Assigned products', value: dropProducts.length, note: `${sold} sold out`, to: '/products' },
  ];

  return (
    <>
      <PageHeader
        title="Dashboard"
        description={`${pluralize(model.count('active'), 'drop')} live, ${model.count('scheduled')} scheduled, ${unread.length} ${unread.length === 1 ? 'alert' : 'alerts'} waiting.`}
      />

      <NextDropHero drop={model.hero} />
      <StatStrip items={stats} />

      <div className="grid grid--7-5">
        <InventoryOverview summary={model.summary} attention={model.attention} threshold={threshold} dropNames={dropNames} />
        <DropReadiness drops={model.open} />
      </div>

      <div className="grid grid--3">
        <UpcomingDrops drops={model.upcoming} />

        <Panel title="Alerts" note="Highest priority unread" to="/recommendations" linkLabel="All">
          {unread.length === 0 ? (
            <EmptyState mood="happy" title="All caught up" body="No unread recommendations." />
          ) : (
            <div className="stack">
              {unread.slice(0, 3).map((rec) => (
                <RecommendationCard key={rec.id} rec={rec} dropName={dropNames.get(rec.dropId)} compact />
              ))}
            </div>
          )}
        </Panel>

        <Panel title="Recent activity" to="/activity" linkLabel="All">
          <ul className="acts">
            {activity.slice(0, 6).map((entry) => (
              <ActivityItem key={entry.id} entry={entry} dropName={dropNames.get(entry.dropId)} />
            ))}
          </ul>
        </Panel>
      </div>
    </>
  );
}
