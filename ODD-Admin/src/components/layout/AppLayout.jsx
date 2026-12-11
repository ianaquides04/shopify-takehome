import { useCallback, useEffect, useRef, useState } from 'react';
import Sidebar from './Sidebar.jsx';
import { NAV } from '../../lib/nav.js';
import Topbar from './Topbar.jsx';

export default function AppLayout({ path, children }) {
  const [navOpen, setNavOpen] = useState(false);
  const main = useRef(null);
  const first = useRef(true);
  const closeNav = useCallback(() => setNavOpen(false), []);

  // New page: scroll to top and move focus to the content so screen readers announce the change
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    window.scrollTo(0, 0);
    main.current?.focus({ preventScroll: true });
  }, [path]);

  const section =
    NAV.find((n) => (n.to === '/' ? path === '/' : path === n.to || path.startsWith(`${n.to}/`)))?.label ?? 'Not found';

  return (
    <div className="app">
      <a href="#main" className="skip-link" onClick={(e) => { e.preventDefault(); main.current?.focus(); }}>
        Skip to content
      </a>
      <Sidebar path={path} open={navOpen} onClose={closeNav} />
      <div className="app__main">
        <Topbar section={section} onMenu={() => setNavOpen(true)} />
        <main id="main" ref={main} tabIndex={-1} className="content">
          <div className="content__inner">{children}</div>
        </main>
      </div>
    </div>
  );
}
