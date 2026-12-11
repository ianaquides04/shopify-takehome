import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Icon from './Icon.jsx';

/* Dropdown menu. The menu is portalled and fixed-positioned so tables with
   horizontal scroll never clip it. Arrow keys move, Esc closes. */
export default function MenuButton({ label, items, children, className = 'icon-btn', icon = 'more', align = 'end' }) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState(null);
  const button = useRef(null);
  const menu = useRef(null);
  const menuId = useId();

  const close = useCallback((returnFocus = true) => {
    setOpen(false);
    if (returnFocus) button.current?.focus();
  }, []);

  const toggle = () => {
    if (open) return close(false);
    const rect = button.current.getBoundingClientRect();
    const below = window.innerHeight - rect.bottom;
    const estimated = items.length * 40 + 16;
    const up = below < estimated && rect.top > below;
    setPos({
      top: up ? undefined : rect.bottom + 6,
      bottom: up ? window.innerHeight - rect.top + 6 : undefined,
      left: align === 'start' ? rect.left : undefined,
      right: align === 'end' ? window.innerWidth - rect.right : undefined,
    });
    setOpen(true);
  };

  useEffect(() => {
    if (!open) return undefined;
    menu.current?.querySelector('[role="menuitem"]:not([disabled])')?.focus();
    const onDown = (e) => {
      if (!menu.current?.contains(e.target) && !button.current?.contains(e.target)) close(false);
    };
    const onScroll = () => close(false);
    document.addEventListener('mousedown', onDown);
    window.addEventListener('resize', onScroll);
    window.addEventListener('scroll', onScroll, true);
    return () => {
      document.removeEventListener('mousedown', onDown);
      window.removeEventListener('resize', onScroll);
      window.removeEventListener('scroll', onScroll, true);
    };
  }, [open, close]);

  const onMenuKey = (e) => {
    const nodes = [...menu.current.querySelectorAll('[role="menuitem"]:not([disabled])')];
    const i = nodes.indexOf(document.activeElement);
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      nodes[(i + 1) % nodes.length]?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      nodes[(i - 1 + nodes.length) % nodes.length]?.focus();
    } else if (e.key === 'Home') {
      e.preventDefault();
      nodes[0]?.focus();
    } else if (e.key === 'End') {
      e.preventDefault();
      nodes[nodes.length - 1]?.focus();
    } else if (e.key === 'Escape') {
      e.stopPropagation();
      close();
    } else if (e.key === 'Tab') {
      close(false);
    }
  };

  return (
    <>
      <button
        ref={button}
        type="button"
        className={className}
        aria-label={children ? undefined : label}
        title={children ? undefined : label}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={toggle}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' && !open) {
            e.preventDefault();
            toggle();
          }
        }}
      >
        {children ?? <Icon name={icon} />}
        {children && <Icon name="chevron-down" size={16} />}
      </button>
      {open &&
        createPortal(
          <ul
            ref={menu}
            id={menuId}
            role="menu"
            aria-label={label}
            className="menu"
            style={pos}
            onKeyDown={onMenuKey}
          >
            {items.map((item, index) =>
              item.separator ? (
                <li key={`sep-${index}`} role="separator" className="menu__sep" />
              ) : (
                <li key={item.label} role="none">
                  <button
                    type="button"
                    role="menuitem"
                    className={`menu__item ${item.tone === 'danger' ? 'menu__item--danger' : ''} ${item.current ? 'is-current' : ''}`.trim()}
                    disabled={item.disabled}
                    onClick={() => {
                      close(false);
                      item.onSelect();
                    }}
                  >
                    {item.icon && <Icon name={item.icon} size={16} />}
                    <span>{item.label}</span>
                    {item.current && <Icon name="check" size={16} className="menu__check" />}
                  </button>
                </li>
              ),
            )}
          </ul>,
          document.body,
        )}
    </>
  );
}
