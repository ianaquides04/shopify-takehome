import { useEffect, useRef } from 'react';
import Icon from '../common/Icon.jsx';
import { Link } from '../../lib/router.js';
import { useData } from '../../hooks/useData.js';
import { NAV } from '../../lib/nav.js';
import { useBackendStatus } from '../../hooks/useBackendStatus.js';

const isActive = (to, path) => (to === '/' ? path === '/' : path === to || path.startsWith(`${to}/`));

export function Wordmark() {
  return (
    <span className="wordmark" aria-hidden="true">
      <span>O</span>
      <span>D</span>
      <span>D</span>
    </span>
  );
}

export default function Sidebar({ path, open, onClose }) {
  const { recommendations } = useData();
  const backend = useBackendStatus();
  const unread = recommendations.filter((r) => !r.isRead).length;
  const firstLink = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    firstLink.current?.focus();
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <>
      <div className={`scrim ${open ? 'is-open' : ''}`} onClick={onClose} aria-hidden="true" />
      <aside className={`sidebar ${open ? 'is-open' : ''}`} aria-label="Sidebar">
        <div className="sidebar__top">
          <Link to="/" className="brand" aria-label="ODD Drop Manager, dashboard">
            <Wordmark />
            <span className="brand__tag">
              Drop
              <br />
              Manager
            </span>
          </Link>
          <button type="button" className="icon-btn sidebar__close" aria-label="Close navigation" onClick={onClose}>
            <Icon name="close" />
          </button>
        </div>

        <nav className="nav" aria-label="Main">
          <ul>
            {NAV.map((item, index) => {
              const active = isActive(item.to, path);
              return (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    ref={index === 0 ? firstLink : undefined}
                    className={`nav__link ${active ? 'is-active' : ''}`}
                    aria-current={active ? 'page' : undefined}
                    onClick={onClose}
                  >
                    <Icon name={item.icon} size={20} />
                    <span>{item.label}</span>
                    {item.to === '/recommendations' && unread > 0 && (
                      <span className="nav__badge nums" aria-label={`${unread} unread`}>
                        {unread}
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="sidebar__foot">
          <dl className="conn">
            <div>
              <dt>API and MySQL</dt>
              <dd>
                <span className={`dot dot--${backend.state}`} aria-hidden="true" />
                {backend.state === 'online' ? 'Connected' : backend.state === 'checking' ? 'Checking…' : 'Not reachable'}
              </dd>
            </div>
            <div>
              <dt>Shopify</dt>
              <dd>
                <span className="dot dot--off" aria-hidden="true" />
                Not connected
              </dd>
            </div>
          </dl>
        </div>
      </aside>
    </>
  );
}
