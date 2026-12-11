import Panel from '../common/Panel.jsx';
import { ScoreMeter, StatusSticker } from '../common/Badges.jsx';
import { Link } from '../../lib/router.js';

export default function DropReadiness({ drops }) {
  return (
    <Panel
      title="Drop readiness"
      note="How complete and well-stocked each drop looks. This is a setup score, not sales data."
    >
      {drops.length === 0 ? (
        <p className="muted">No open drops to score.</p>
      ) : (
        <ul className="mini-list">
          {drops.map((drop) => (
            <li key={drop.id} className="mini-list__row mini-list__row--stack">
              <div className="mini-list__line">
                <Link to={`/drops/${drop.id}`} className="mini-list__title mini-list__link">{drop.name}</Link>
                <StatusSticker status={drop.status} />
              </div>
              <ScoreMeter score={drop.score.total} label={`Readiness of ${drop.name}`} />
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
