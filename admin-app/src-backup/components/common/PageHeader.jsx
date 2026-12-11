import { Link } from '../../lib/router.js';
import Icon from './Icon.jsx';

export function Breadcrumbs({ items }) {
  return (
    <nav className="crumbs" aria-label="Breadcrumb">
      <ol>
        {items.map((item, i) => {
          const last = i === items.length - 1;
          return (
            <li key={item.label}>
              {last || !item.to ? (
                <span aria-current={last ? 'page' : undefined}>{item.label}</span>
              ) : (
                <Link to={item.to}>{item.label}</Link>
              )}
              {!last && <Icon name="chevron-right" size={14} />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export default function PageHeader({ title, description, actions, crumbs, children }) {
  return (
    <header className="page-head">
      {crumbs && <Breadcrumbs items={crumbs} />}
      <div className="page-head__row">
        <div className="page-head__text">
          <h1 className="page-head__title">{title}</h1>
          {description && <p className="page-head__desc muted">{description}</p>}
        </div>
        {actions && <div className="page-head__actions">{actions}</div>}
      </div>
      {children}
    </header>
  );
}
