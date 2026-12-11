import { useState } from 'react';
import PageHeader from '../components/common/PageHeader.jsx';
import Button from '../components/common/Button.jsx';
import Panel from '../components/common/Panel.jsx';
import Icon from '../components/common/Icon.jsx';
import { ConfirmDialog } from '../components/common/Modal.jsx';
import { Field } from '../components/common/Controls.jsx';
import { useTheme } from '../hooks/useTheme.js';
import { useSettings } from '../hooks/useSettings.js';
import { useData } from '../hooks/useData.js';
import { useToast } from '../hooks/useToast.js';
import { useBackendStatus } from '../hooks/useBackendStatus.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { API_BASE } from '../lib/api.js';

const THEMES = [
  { value: 'dark', label: 'Dark', hint: 'After hours. The default.', colors: ['#101010', '#1c1c1c', '#c5f542', '#f2f0eb'] },
  { value: 'light', label: 'Light', hint: 'The printed zine.', colors: ['#f7f6f2', '#ffffff', '#719a16', '#101010'] },
  { value: 'system', label: 'System', hint: 'Follows your device.', colors: ['#101010', '#f7f6f2', '#c5f542', '#719a16'] },
];

function Switch({ id, checked, onChange, label, hint }) {
  return (
    <div className="switch-row">
      <div>
        <label htmlFor={id} className="switch-row__label">{label}</label>
        <p className="muted switch-row__hint">{hint}</p>
      </div>
      <span className="switch">
        <input id={id} type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} />
        <span className="switch__track" aria-hidden="true"><span className="switch__thumb" /></span>
      </span>
    </div>
  );
}

export default function Settings() {
  useDocumentTitle('Settings');
  const { preference, setTheme } = useTheme();
  const { settings, updateSettings, resetSettings } = useSettings();
  const { resetData } = useData();
  const toast = useToast();
  const backend = useBackendStatus();
  const [threshold, setThreshold] = useState(String(settings.lowStockThreshold));
  const [confirmReset, setConfirmReset] = useState(false);

  const parsed = Number(threshold);
  const thresholdError =
    threshold.trim() === '' || !Number.isInteger(parsed) || parsed < 1 || parsed > 500
      ? 'Enter a whole number from 1 to 500.'
      : undefined;

  const onThreshold = (value) => {
    setThreshold(value);
    const n = Number(value);
    if (value.trim() !== '' && Number.isInteger(n) && n >= 1 && n <= 500) updateSettings({ lowStockThreshold: n });
  };

  return (
    <>
      <PageHeader title="Settings" description="Appearance, preferences and connections. Preferences are saved in this browser." />

      <div className="settings">
        <Panel title="Appearance" note="Your choice is remembered on this device.">
          <fieldset className="fieldset">
            <legend className="visually-hidden">Theme</legend>
            <div className="theme-grid">
              {THEMES.map((t) => (
                <label key={t.value} className={`theme-opt ${preference === t.value ? 'is-on' : ''}`}>
                  <input type="radio" name="theme" value={t.value} checked={preference === t.value} onChange={() => setTheme(t.value)} />
                  <span className="theme-opt__swatch" aria-hidden="true">
                    {t.colors.map((c) => <span key={c} style={{ background: c }} />)}
                  </span>
                  <span className="theme-opt__name">{t.label}</span>
                  <span className="muted theme-opt__hint">{t.hint}</span>
                </label>
              ))}
            </div>
          </fieldset>
        </Panel>

        <Panel title="Preferences">
          <div className="pref-list">
            <Field
              label="Low-stock line"
              htmlFor="threshold"
              error={thresholdError}
              hint="Products at or below this many units are flagged as low stock."
            >
              <input
                id="threshold"
                className="input input--short nums"
                type="number"
                inputMode="numeric"
                min="1"
                max="500"
                value={threshold}
                onChange={(e) => onThreshold(e.target.value)}
                aria-invalid={thresholdError ? true : undefined}
                aria-describedby={thresholdError ? 'threshold-error' : 'threshold-hint'}
              />
            </Field>
            <Switch id="s-compact" checked={settings.compact} onChange={(v) => updateSettings({ compact: v })} label="Compact tables" hint="Tighter rows to fit more on screen." />
            <Switch id="s-grain" checked={settings.grain} onChange={(v) => updateSettings({ grain: v })} label="Film grain" hint="The storefront’s texture overlay. Dark mode only." />
            <Switch id="s-motion" checked={settings.reduceMotion} onChange={(v) => updateSettings({ reduceMotion: v })} label="Reduce motion" hint="Turns off hover movement and transitions." />
          </div>
          <div className="panel__foot-actions">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => { resetSettings(); setThreshold('10'); toast.success('Preferences reset.'); }}
            >
              Reset preferences
            </Button>
          </div>
        </Panel>

        <Panel title="Connections" note="What this app is wired to right now.">
          <ul className="conn-list">
            <li>
              <span className={`dot dot--${backend.state}`} aria-hidden="true" />
              <div>
                <p className="conn-list__name">Express API and MySQL</p>
                <p className="muted conn-list__desc">
                  {backend.state === 'online' ? backend.message : backend.message} <code>{API_BASE}/api/db-health</code>
                </p>
              </div>
              <Button variant="ghost" size="sm" icon="activity" onClick={backend.recheck}>Check again</Button>
            </li>
            <li>
              <span className="dot dot--off" aria-hidden="true" />
              <div>
                <p className="conn-list__name">Shopify</p>
                <p className="muted conn-list__desc">Not connected. OAuth, App Bridge and the Admin API come in the next phase.</p>
              </div>
            </li>
            <li>
              <span className="dot dot--warn" aria-hidden="true" />
              <div>
                <p className="conn-list__name">Drop data</p>
                <p className="muted conn-list__desc">Sample content held in memory. The database tables exist but the screens don’t read from them yet.</p>
              </div>
              <Button variant="ghost" size="sm" icon="undo" onClick={() => setConfirmReset(true)}>Reset sample data</Button>
            </li>
          </ul>
        </Panel>
      </div>

      <ConfirmDialog
        open={confirmReset}
        title="Reset sample data?"
        body="Drops, products, recommendations and activity go back to the original sample content. Your preferences stay."
        confirmLabel="Reset data"
        onConfirm={() => { resetData(); setConfirmReset(false); toast.success('Sample data reset.'); }}
        onCancel={() => setConfirmReset(false)}
      />
      <p className="muted settings__foot"><Icon name="info" size={14} /> ODD Drop Manager, interface preview.</p>
    </>
  );
}
