import { STATUS_META } from '../../lib/constants.js';
import { scoreTone, stockLevel } from '../../lib/scoring.js';

/* Status "stickers" echo the storefront's sticker badges. */
export function StatusSticker({ status }) {
  return (
    <span className={`sticker sticker--${status}`}>
      {status === 'active' && <span className="sticker__dot" aria-hidden="true" />}
      {STATUS_META[status]?.label ?? status}
    </span>
  );
}

export function StockTag({ quantity, threshold }) {
  const level = stockLevel(quantity, threshold);
  const text = level === 'out' ? 'Sold out' : level === 'low' ? 'Low stock' : 'In stock';
  return (
    <span className="stock">
      <span className={`stock__qty stock__qty--${level} nums`}>{quantity}</span>
      <span className={`stock__tag stock__tag--${level}`}>{text}</span>
    </span>
  );
}

/* Ten chunky segments, like a health bar. Used for drop scores everywhere. */
export function ScoreMeter({ score, label = 'Score', compact = false }) {
  const filled = Math.round(score / 10);
  return (
    <span
      className={`meter meter--${scoreTone(score)} ${compact ? 'meter--compact' : ''}`.trim()}
      role="img"
      aria-label={`${label}: ${score} out of 100`}
    >
      <span className="meter__bar" aria-hidden="true">
        {Array.from({ length: 10 }, (_, i) => (
          <span key={i} className={i < filled ? 'is-on' : ''} />
        ))}
      </span>
      <span className="meter__num nums" aria-hidden="true">
        {score}
      </span>
    </span>
  );
}
