import Panel from '../common/Panel.jsx';
import Button from '../common/Button.jsx';
import { Link } from '../../lib/router.js';
import { formatRelative, pluralize } from '../../lib/format.js';
import { useDropForm } from '../../hooks/useDropForm.js';

const monthFmt = new Intl.DateTimeFormat('en', { month: 'short' });

export default function UpcomingDrops({ drops }) {
  const { openCreate } = useDropForm();
  return (
    <Panel title="Upcoming drops" to="/drops" linkLabel="All drops">
      {drops.length === 0 ? (
        <div className="panel__empty">
          <p className="muted">Nothing is scheduled.</p>
          <Button size="sm" variant="ghost" icon="plus" onClick={openCreate}>Plan a drop</Button>
        </div>
      ) : (
        <ol className="upcoming">
          {drops.map((drop) => {
            const d = new Date(drop.startAt);
            return (
              <li key={drop.id} className="upcoming__row">
                <time className="stub" dateTime={drop.startAt}>
                  <span className="stub__day nums">{d.getDate()}</span>
                  <span className="stub__month">{monthFmt.format(d)}</span>
                </time>
                <div>
                  <Link to={`/drops/${drop.id}`} className="mini-list__title mini-list__link">{drop.name}</Link>
                  <p className="muted mini-list__sub">
                    Starts {formatRelative(drop.startAt)}, {pluralize(drop.productCount, 'product')}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </Panel>
  );
}
