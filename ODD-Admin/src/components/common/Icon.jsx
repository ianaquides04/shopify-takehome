/* Small hand-set icon library: square caps and mitred joins to match the
   ODD storefront's sharp look. Add new icons to the map below. */
const ICONS = {
  dashboard: 'M3 3h8v8H3z M13 3h8v5h-8z M13 11h8v10h-8z M3 14h8v7H3z',
  drops: 'M3 8l9-5 9 5v9l-9 5-9-5z M3 8l9 5 9-5 M12 13v9',
  tag: 'M3 3h8l10 10-8 8L3 11z M7.5 7.5h.01',
  spark: 'M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z',
  activity: 'M2 12h5l3-8 4 16 3-8h5',
  settings: 'M4 6h9 M17 6h3 M4 12h3 M11 12h9 M4 18h11 M19 18h1 M13 3v6 M7 9v6 M15 15v6',
  sun: 'M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0z M12 2v3 M12 19v3 M2 12h3 M19 12h3 M4.9 4.9l2.1 2.1 M17 17l2.1 2.1 M4.9 19.1L7 17 M17 7l2.1-2.1',
  moon: 'M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z',
  search: 'M11 4a7 7 0 1 1 0 14 7 7 0 0 1 0-14z M16 16l5 5',
  plus: 'M12 4v16 M4 12h16',
  minus: 'M4 12h16',
  more: { d: 'M10.75 4h2.5v2.5h-2.5z M10.75 10.75h2.5v2.5h-2.5z M10.75 17.5h2.5V20h-2.5z', fill: true },
  close: 'M5 5l14 14 M19 5L5 19',
  check: 'M4 12.5l5 5L20 6.5',
  star: 'M12 3l2.7 5.8 6.3.7-4.7 4.3 1.3 6.2L12 17l-5.6 3 1.3-6.2L3 9.5l6.3-.7z',
  alert: 'M12 3l10 18H2z M12 10v5 M12 18h.01',
  'arrow-right': 'M4 12h16 M14 6l6 6-6 6',
  'arrow-left': 'M20 12H4 M10 6l-6 6 6 6',
  'arrow-up': 'M12 20V4 M6 10l6-6 6 6',
  'arrow-down': 'M12 4v16 M6 14l6 6 6-6',
  'chevron-down': 'M6 9l6 6 6-6',
  'chevron-right': 'M9 6l6 6-6 6',
  trash: 'M4 7h16 M9 7V4h6v3 M6 7l1 14h10l1-14 M10 11v6 M14 11v6',
  edit: 'M4 20l1-5L16 4l4 4L9 19z M14 6l4 4',
  calendar: 'M3 5h18v16H3z M3 10h18 M8 2v5 M16 2v5',
  clock: 'M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18z M12 7v5l3 2',
  menu: 'M3 6h18 M3 12h18 M3 18h18',
  flag: 'M5 21V4 M5 4h13l-2 4 2 4H5',
  info: 'M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18z M12 11v6 M12 7.5h.01',
  database:
    'M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3z M4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6 M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6',
  bag: 'M5 8h14l1 13H4z M9 8V6a3 3 0 0 1 6 0v2',
  sort: 'M8 4v16 M4 16l4 4 4-4 M16 20V4 M12 8l4-4 4 4',
  undo: 'M9 14L4 9l5-5 M4 9h10a6 6 0 0 1 0 12h-3',
};

export default function Icon({ name, size = 20, filled = false, className = '', ...rest }) {
  const def = ICONS[name];
  if (!def) return null;
  const path = typeof def === 'string' ? def : def.d;
  const isFilled = filled || (typeof def !== 'string' && def.fill);
  return (
    <svg
      className={`icon ${className}`.trim()}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={isFilled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      <path d={path} />
    </svg>
  );
}
