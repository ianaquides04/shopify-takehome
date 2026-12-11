import { useMemo, useState } from 'react';
import PageHeader from '../components/common/PageHeader.jsx';
import Button from '../components/common/Button.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import { SearchInput, SelectControl } from '../components/common/Controls.jsx';
import ActivityItem from '../components/activity/ActivityItem.jsx';
import { useData } from '../hooks/useData.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { ACTION_META } from '../lib/constants.js';
import { formatDayHeading, pluralize } from '../lib/format.js';

export default function Activity() {
  useDocumentTitle('Activity');
  const { activity, drops } = useData();
  const [search, setSearch] = useState('');
  const [action, setAction] = useState('all');
  const [dropId, setDropId] = useState('all');

  const dropNames = useMemo(() => new Map(drops.map((d) => [d.id, d.name])), [drops]);

  const groups = useMemo(() => {
    const term = search.trim().toLowerCase();
    const list = activity.filter(
      (e) =>
        (action === 'all' || e.action === action) &&
        (dropId === 'all' || e.dropId === Number(dropId)) &&
        (!term || e.description.toLowerCase().includes(term)),
    );
    const byDay = new Map();
    for (const entry of list) {
      const key = new Date(entry.createdAt).toDateString();
      if (!byDay.has(key)) byDay.set(key, { heading: formatDayHeading(entry.createdAt), items: [] });
      byDay.get(key).items.push(entry);
    }
    return { days: [...byDay.values()], total: list.length };
  }, [activity, search, action, dropId]);

  const clear = () => { setSearch(''); setAction('all'); setDropId('all'); };

  return (
    <>
      <PageHeader title="Activity" description="A running log of what changed, newest first." />

      <div className="toolbar">
        <SearchInput value={search} onChange={setSearch} label="Search activity" placeholder="Search descriptions" />
        <div className="toolbar__sort">
          <SelectControl
            label="Action"
            value={action}
            onChange={setAction}
            options={[{ value: 'all', label: 'All actions' }, ...Object.entries(ACTION_META).map(([value, v]) => ({ value, label: v.label }))]}
          />
          <SelectControl
            label="Drop"
            value={dropId}
            onChange={setDropId}
            options={[{ value: 'all', label: 'All drops' }, ...drops.map((d) => ({ value: String(d.id), label: d.name }))]}
          />
        </div>
      </div>

      <p className="result-note muted" role="status">{pluralize(groups.total, 'entry', 'entries')}</p>

      {groups.total === 0 ? (
        <EmptyState
          mood="search"
          title="No activity found"
          body="Nothing matches those filters yet."
          action={<Button variant="ghost" onClick={clear}>Clear filters</Button>}
        />
      ) : (
        <div className="days">
          {groups.days.map((day) => (
            <section key={day.heading} className="day">
              <h2 className="day__title">{day.heading}</h2>
              <ul className="acts acts--page surface">
                {day.items.map((entry) => (
                  <ActivityItem key={entry.id} entry={entry} dropName={dropNames.get(entry.dropId)} />
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </>
  );
}
