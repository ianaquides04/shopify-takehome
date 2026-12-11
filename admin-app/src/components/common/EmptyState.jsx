/* Custom empty-state art: "the oddity box", a little creature that
   changes expression. Drawn with currentColor and the accent variable. */
function OddityArt({ mood = 'blank' }) {
  return (
    <svg className="empty__art" viewBox="0 0 160 140" role="img" aria-hidden="true" focusable="false">
      <rect x="22" y="38" width="96" height="84" fill="none" stroke="currentColor" strokeWidth="3" />
      <path d="M22 38l24-22h96l-24 22" fill="none" stroke="currentColor" strokeWidth="3" />
      <path d="M142 16v84l-24 22" fill="none" stroke="currentColor" strokeWidth="3" />
      <rect x="44" y="62" width="14" height="14" fill="var(--c-accent)" />
      <rect x="82" y="62" width="14" height="14" fill="var(--c-accent)" />
      {mood === 'blank' && <path d="M48 98h44" stroke="currentColor" strokeWidth="3" />}
      {mood === 'search' && <path d="M48 100l8-8 8 8 8-8 8 8 8-8" fill="none" stroke="currentColor" strokeWidth="3" />}
      {mood === 'happy' && <path d="M46 92c8 12 40 12 48 0" fill="none" stroke="currentColor" strokeWidth="3" />}
      <path d="M126 8l6 14 14 6-14 6-6 14-6-14-14-6 14-6z" fill="var(--c-accent)" opacity="0.9" />
    </svg>
  );
}

export default function EmptyState({ title, body, action, mood = 'blank' }) {
  return (
    <div className="empty">
      <OddityArt mood={mood} />
      <h3 className="empty__title">{title}</h3>
      {body && <p className="empty__body muted">{body}</p>}
      {action && <div className="empty__action">{action}</div>}
    </div>
  );
}
