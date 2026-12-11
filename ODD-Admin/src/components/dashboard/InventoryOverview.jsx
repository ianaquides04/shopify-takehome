import Panel from '../common/Panel.jsx';
import { StockTag } from '../common/Badges.jsx';
import { Link } from '../../lib/router.js';
import { formatNumber, pluralize } from '../../lib/format.js';

export default function InventoryOverview({ summary, attention, threshold, dropNames }) {
  const total = summary.ok + summary.low + summary.out || 1;
  const segments = [
    { key: 'ok', label: 'In stock', value: summary.ok },
    { key: 'low', label: 'Low stock', value: summary.low },
    { key: 'out', label: 'Sold out', value: summary.out },
  ];

  return (
    <Panel
      title="Inventory"
      note={`${formatNumber(summary.units)} units across assigned products. Low stock is ${threshold} or fewer.`}
      to="/products"
      linkLabel="All products"
    >
      <div
        className="invbar"
        role="img"
        aria-label={segments.map((s) => `${s.value} ${s.label.toLowerCase()}`).join(', ')}
      >
        {segments.map((s) =>
          s.value > 0 ? <span key={s.key} className={`invbar__seg invbar__seg--${s.key}`} style={{ flexGrow: s.value / total }} /> : null,
        )}
      </div>
      <ul className="invlegend">
        {segments.map((s) => (
          <li key={s.key}>
            <span className={`invlegend__swatch invbar__seg--${s.key}`} aria-hidden="true" />
            <span className="nums">{s.value}</span> {s.label.toLowerCase()}
          </li>
        ))}
      </ul>

      <h3 className="panel__sub">Restock first</h3>
      {attention.length === 0 ? (
        <p className="muted">Everything is above the low-stock line.</p>
      ) : (
        <ul className="mini-list">
          {attention.map((row) => (
            <li key={row.id} className="mini-list__row">
              <div>
                <p className="mini-list__title">{row.productTitle}</p>
                <p className="muted mini-list__sub">
                  <Link to={`/drops/${row.dropId}?tab=products`}>{dropNames.get(row.dropId)}</Link>
                </p>
              </div>
              <StockTag quantity={row.inventoryQuantity} threshold={threshold} />
            </li>
          ))}
        </ul>
      )}
      {attention.length > 0 && (
        <p className="muted panel__foot">
          {pluralize(summary.out + summary.low, 'assigned product')} at or below the low-stock line.
        </p>
      )}
    </Panel>
  );
}
