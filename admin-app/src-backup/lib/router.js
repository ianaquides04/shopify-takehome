/* A very small hash router.

   Why not react-router? To keep the project free of new dependencies for
   this phase. Hash routes (#/drops/3?tab=products) also need no server
   rewrites, which suits an embedded app. The API is small on purpose so
   it can be swapped for react-router + Shopify App Bridge navigation. */
import { createElement, useEffect, useState } from 'react';

function parseHash() {
  const raw = window.location.hash.replace(/^#/, '') || '/';
  const [pathPart, queryPart = ''] = raw.split('?');
  const path = pathPart.startsWith('/') ? pathPart : `/${pathPart}`;
  return { path: path.length > 1 ? path.replace(/\/$/, '') : path, query: new URLSearchParams(queryPart) };
}

export function useRoute() {
  const [route, setRoute] = useState(parseHash);
  useEffect(() => {
    const onChange = () => setRoute(parseHash());
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return route;
}

export function navigate(to, { replace = false } = {}) {
  const target = `#${to}`;
  if (replace) window.history.replaceState(null, '', target);
  else window.location.hash = to;
  if (replace) window.dispatchEvent(new HashChangeEvent('hashchange'));
}

export function Link({ to, children, ...rest }) {
  return createElement('a', { href: `#${to}`, ...rest }, children);
}

/* Match '/drops/:id' style patterns. Returns params or null. */
export function matchPath(pattern, path) {
  const a = pattern.split('/').filter(Boolean);
  const b = path.split('/').filter(Boolean);
  if (a.length !== b.length) return null;
  const params = {};
  for (let i = 0; i < a.length; i += 1) {
    if (a[i].startsWith(':')) params[a[i].slice(1)] = decodeURIComponent(b[i]);
    else if (a[i] !== b[i]) return null;
  }
  return params;
}
