import { useContext } from 'react';
import { DropFormContext } from '../context/contexts.js';

/* openCreate() / openEdit(drop) from anywhere in the app */
export const useDropForm = () => useContext(DropFormContext);
