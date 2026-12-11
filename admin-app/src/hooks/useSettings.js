import { useContext } from 'react';
import { SettingsContext } from '../context/contexts.js';

export const useSettings = () => useContext(SettingsContext);
