import { ScoreMeter } from '../common/Badges.jsx';
import { formatDateTime, formatNumber } from '../../lib/format.js';

export default function DropSummary({ drop }) {
  const { inventory, score } = drop;
  const attention = inventory.low + inventory.out;
  return (
    <div className="summary">
      <dl className="summary__facts">
        <div>
          <dt>Starts</dt>
          <dd className="nums">{formatDateTime(drop.startAt)}</dd>
        </div>
        <div>
          <dt>Ends</dt>
          <dd className="nums">{drop.endAt ? formatDateTime(drop.endAt) : 'Open-ended'}</dd>
        </div>
        <div>
          <dt>Products</dt>
          <dd className="nums">{drop.productCount} <span className="muted">({drop.featuredCount} featured)</span></dd>
        </div>
        <div>
          <dt>Units in stock</dt>
          <dd className="nums">
            {formatNumber(inventory.units)}{' '}
            <span className={attention ? 'warn-text' : 'muted'}>
              {attention ? `(${attention} need attention)` : '(all healthy)'}
            </span>
          </dd>
        </div>
      </dl>

      <div className="summary__score">
        <p className="summary__score-label">Drop score</p>
        <ScoreMeter score={score.total} label="Drop score" />
        <details className="summary__why">
          <summary>How it’s scored</summary>
          <ul>
            {score.parts.map((part) => (
              <li key={part.label} className={part.points === part.max ? 'is-full' : ''}>
                <span>{part.label}</span>
                <span className="nums">{part.points}/{part.max}</span>
              </li>
            ))}
          </ul>
          <p className="muted">A setup score for this preview, not sales performance.</p>
        </details>
      </div>
    </div>
  );
}
