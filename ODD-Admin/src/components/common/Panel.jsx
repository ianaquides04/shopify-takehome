import { useId } from 'react';
import { Link } from '../../lib/router.js';
import Icon from './Icon.jsx';

export default function Panel({ title, note, to, linkLabel, className = '', children }) {
  const id = useId();
  return (
    <section className={`panel ${className}`.trim()} aria-labelledby={id}>
      <header className="panel__head">
        <div>
          <h2 id={id} className="panel__title">{title}</h2>
          {note && <p className="panel__note muted">{note}</p>}
        </div>
        {to && (
          <Link to={to} className="link-arrow">
            {linkLabel}
            <Icon name="arrow-right" size={16} />
          </Link>
        )}
      </header>
      {children}
    </section>
  );
}
