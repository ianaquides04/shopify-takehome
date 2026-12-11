import Button from '../common/Button.jsx';
import { useNow } from '../../hooks/useNow.js';
import { useDropForm } from '../../hooks/useDropForm.js';
import { countdownParts, formatDateTime, pluralize } from '../../lib/format.js';

const pad = (n) => String(n).padStart(2, '0');

/* The one loud element on the dashboard: the next thing going out the door. */
export default function NextDropHero({ drop }) {
  const now = useNow();
  const { openCreate, openEdit } = useDropForm();

  if (!drop) {
    return (
      <section className="hero hero--empty" aria-labelledby="hero-title">
        <div className="hero__main">
          <h2 id="hero-title" className="hero__name">Nothing on the calendar</h2>
          <p className="hero__meta">No drop is scheduled or live. Plan the next one while it’s quiet.</p>
          <div className="hero__actions">
            <Button variant="dark" icon="plus" onClick={openCreate}>New drop</Button>
          </div>
        </div>
      </section>
    );
  }

  const live = drop.status === 'active';
  const target = live ? drop.endAt : drop.startAt;
  const parts = target ? countdownParts(new Date(target).getTime() - now) : null;

  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero__main">
        <span className="sticker sticker--dark sticker--tilt">{live ? 'Live now' : 'Next drop'}</span>
        <h2 id="hero-title" className="hero__name">{drop.name}</h2>
        <p className="hero__meta">
          {live
            ? drop.endAt ? `Ends ${formatDateTime(drop.endAt)}.` : 'No end date set.'
            : `Starts ${formatDateTime(drop.startAt)}.`}{' '}
          {pluralize(drop.productCount, 'product')}
          {drop.featuredCount > 0 ? `, ${drop.featuredCount} featured` : ''}.
        </p>
        <div className="hero__actions">
          <Button to={`/drops/${drop.id}`} variant="dark" iconAfter="arrow-right">Open drop</Button>
          <Button variant="outline-dark" icon="edit" onClick={() => openEdit(drop)}>Edit</Button>
        </div>
      </div>

      {parts && (
        <div className="hero__count" role="timer" aria-label={`${live ? 'Time until it ends' : 'Time until launch'}: ${parts.days} days, ${parts.hours} hours, ${parts.minutes} minutes`}>
          <div className="hero__unit"><b className="nums">{pad(parts.days)}</b><span>days</span></div>
          <div className="hero__unit"><b className="nums">{pad(parts.hours)}</b><span>hours</span></div>
          <div className="hero__unit"><b className="nums">{pad(parts.minutes)}</b><span>min</span></div>
        </div>
      )}
    </section>
  );

}
