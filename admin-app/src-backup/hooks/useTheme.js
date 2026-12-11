import { useCallback, useContext, useEffect, useState } from 'react';
import { ThemeContext } from '../context/contexts.js';

/* The first paint is handled by the inline script in index.html, which
   reads the same storage key. This hook keeps React and the DOM in sync. */
const STORAGE_KEY = 'odd-theme';

const systemTheme = () =>
  window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';

const readPreference = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved === 'light' || saved === 'system' ? saved : 'dark';
  } catch {
    return 'dark';
  }
};

export function useThemeState() {
  const [preference, setPreference] = useState(readPreference);
  const [systemValue, setSystemValue] = useState(systemTheme);

  const resolved = preference === 'system' ? systemValue : preference;

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: light)');
    const onChange = () => setSystemValue(media.matches ? 'light' : 'dark');
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', resolved);
    // Enable color transitions only after the first paint so nothing animates on load
    const id = requestAnimationFrame(() => root.classList.add('theme-ready'));
    return () => cancelAnimationFrame(id);
  }, [resolved]);

  const setTheme = useCallback((next) => {
    setPreference(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* storage can be blocked inside some embedded frames; the theme still works for this session */
    }
  }, []);

  const toggleTheme = useCallback(() => setTheme(resolved === 'dark' ? 'light' : 'dark'), [resolved, setTheme]);

  return { preference, theme: resolved, setTheme, toggleTheme };
}

export const useTheme = () => useContext(ThemeContext);
