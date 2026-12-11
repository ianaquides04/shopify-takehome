import Icon from './Icon.jsx';
import { useId } from 'react';

export function Tabs({ tabs, value, onChange, idBase, label }) {
  const onKey = (event) => {
    const i = tabs.findIndex((t) => t.id === value);
    let next = null;
    if (event.key === 'ArrowRight') next = tabs[(i + 1) % tabs.length];
    if (event.key === 'ArrowLeft') next = tabs[(i - 1 + tabs.length) % tabs.length];
    if (event.key === 'Home') next = tabs[0];
    if (event.key === 'End') next = tabs[tabs.length - 1];
    if (next) {
      event.preventDefault();
      onChange(next.id);
      document.getElementById(`${idBase}-tab-${next.id}`)?.focus();
    }
  };
  return (
    <div className="tabs" role="tablist" aria-label={label} onKeyDown={onKey}>
      {tabs.map((tab) => (
        <button
          key={tab.id}
          id={`${idBase}-tab-${tab.id}`}
          type="button"
          role="tab"
          aria-selected={tab.id === value}
          aria-controls={`${idBase}-panel-${tab.id}`}
          tabIndex={tab.id === value ? 0 : -1}
          className="tabs__tab"
          onClick={() => onChange(tab.id)}
        >
          {tab.label}
          {tab.count != null && <span className="tabs__count nums">{tab.count}</span>}
        </button>
      ))}
    </div>
  );
}

export function Segmented({ options, value, onChange, label }) {
  return (
    <div className="segmented" role="group" aria-label={label}>
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          aria-pressed={opt.value === value}
          className="segmented__btn"
          onClick={() => onChange(opt.value)}
        >
          {opt.label}
          {opt.count != null && <span className="segmented__count nums">{opt.count}</span>}
        </button>
      ))}
    </div>
  );
}

export function SearchInput({ value, onChange, placeholder, label }) {
  const id = useId();
  return (
    <div className="search">
      <label htmlFor={id} className="visually-hidden">
        {label}
      </label>
      <Icon name="search" size={18} className="search__icon" />
      <input
        id={id}
        type="search"
        className="search__input"
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        autoComplete="off"
      />
      {value && (
        <button type="button" className="search__clear" aria-label="Clear search" onClick={() => onChange('')}>
          <Icon name="close" size={16} />
        </button>
      )}
    </div>
  );
}

export function SelectControl({ label, value, onChange, options }) {
  const id = useId();
  return (
    <div className="select-wrap">
      <label htmlFor={id} className="select-wrap__label">
        {label}
      </label>
      <div className="select-wrap__box">
        <select id={id} className="select" value={value} onChange={(e) => onChange(e.target.value)}>
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <Icon name="chevron-down" size={16} className="select-wrap__chevron" />
      </div>
    </div>
  );
}

export function SortHeader({ label, field, sort, onSort, align }) {
  const active = sort.field === field;
  return (
    <th scope="col" aria-sort={active ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none'} className={align === 'end' ? 'is-end' : ''}>
      <button type="button" className={`th-sort ${active ? 'is-active' : ''}`} onClick={() => onSort(field)}>
        {label}
        <Icon name={active ? (sort.dir === 'asc' ? 'arrow-up' : 'arrow-down') : 'sort'} size={14} />
      </button>
    </th>
  );
}

export function Field({ label, htmlFor, error, hint, counter, children }) {
  return (
    <div className={`field ${error ? 'field--error' : ''}`.trim()}>
      <div className="field__row">
        <label className="field__label" htmlFor={htmlFor}>
          {label}
        </label>
        {counter && <span className="field__counter nums">{counter}</span>}
      </div>
      {children}
      {hint && !error && (
        <p className="field__hint" id={`${htmlFor}-hint`}>
          {hint}
        </p>
      )}
      {error && (
        <p className="field__error" id={`${htmlFor}-error`}>
          <Icon name="alert" size={14} />
          {error}
        </p>
      )}
    </div>
  );
}
