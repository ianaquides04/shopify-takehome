import { useEffect, useRef } from 'react';
import Icon from './Icon.jsx';

function Toast({ toast, onDismiss }) {
  const timer = useRef(null);
  const start = () => {
    clearTimeout(timer.current);
    if (toast.duration) timer.current = setTimeout(() => onDismiss(toast.id), toast.duration);
  };
  useEffect(() => {
    start();
    return () => clearTimeout(timer.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <li
      className={`toast toast--${toast.tone}`}
      onMouseEnter={() => clearTimeout(timer.current)}
      onMouseLeave={start}
    >
      <Icon name={toast.tone === 'error' ? 'alert' : toast.tone === 'success' ? 'check' : 'info'} size={18} />
      <p className="toast__msg">{toast.message}</p>
      {toast.action && (
        <button
          type="button"
          className="toast__action"
          onClick={() => {
            toast.action.onClick();
            onDismiss(toast.id);
          }}
        >
          {toast.action.label}
        </button>
      )}
      <button type="button" className="toast__close" aria-label="Dismiss notification" onClick={() => onDismiss(toast.id)}>
        <Icon name="close" size={16} />
      </button>
    </li>
  );
}

export default function ToastViewport({ toasts, onDismiss }) {
  return (
    <ul className="toasts" role="status" aria-live="polite" aria-relevant="additions">
      {toasts.map((t) => (
        <Toast key={t.id} toast={t} onDismiss={onDismiss} />
      ))}
    </ul>
  );
}
