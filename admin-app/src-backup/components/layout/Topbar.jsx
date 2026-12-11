import Icon from '../common/Icon.jsx';
import Button from '../common/Button.jsx';
import { useTheme } from '../../hooks/useTheme.js';
import { useDropForm } from '../../hooks/useDropForm.js';
import { Wordmark } from './Sidebar.jsx';

export default function Topbar({ section, onMenu }) {
  const { theme, toggleTheme } = useTheme();
  const { openCreate } = useDropForm();
  const next = theme === 'dark' ? 'light' : 'dark';

  return (
    <header className="topbar">
      <button type="button" className="icon-btn topbar__menu" aria-label="Open navigation" onClick={onMenu}>
        <Icon name="menu" />
      </button>
      <span className="topbar__mark" aria-hidden="true">
        <Wordmark />
      </span>
      <p className="topbar__section">{section}</p>

      <div className="topbar__spacer" />

      <p className="preview-chip" title="Everything you see is sample content. Changes live in this browser tab only and reset on reload.">
        <Icon name="info" size={14} />
        <span>Sample data. Changes aren’t saved.</span>
      </p>

      <button
        type="button"
        className="theme-toggle"
        onClick={toggleTheme}
        aria-label={`Switch to ${next} mode`}
        title={`Switch to ${next} mode`}
      >
        <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={20} />
      </button>

      <Button variant="accent" size="sm" icon="plus" onClick={openCreate} className="topbar__new">
        New drop
      </Button>
    </header>
  );
}
