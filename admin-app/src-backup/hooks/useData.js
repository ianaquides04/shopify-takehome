import { useContext } from 'react';
import { DataContext } from '../context/contexts.js';

export const useData = () => useContext(DataContext);
