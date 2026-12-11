import { Link } from '../../lib/router.js';
import { formatNumber } from '../../lib/format.js';

/* One bordered strip, four big numbers. Each cell links to the filtered list. */
export default function StatStrip({ items }) {
  return (
    <ul className="stats" aria-label="Store summary">
      {items.map((item) => (
        <li key={item.label} className="stats__cell">
          <Link to={item.to} className="stats__link">
            <span className="stats__label">{item.label}</span>
            <span className="stats__value nums">{formatNumber(item.value)}</span>
            <span className="stats__note muted">{item.note}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
