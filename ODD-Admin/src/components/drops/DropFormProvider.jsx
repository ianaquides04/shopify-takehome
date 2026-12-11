import { useMemo, useState } from 'react';
import { DropFormContext } from '../../context/contexts.js';
import DropFormModal from './DropFormModal.jsx';

/* Lets any page or the top bar open the create/edit dialog. */
export default function DropFormProvider({ children }) {
  const [state, setState] = useState(null); // null | { drop: object | null }

  const value = useMemo(
    () => ({
      openCreate: () => setState({ drop: null }),
      openEdit: (drop) => setState({ drop }),
    }),
    [],
  );

  return (
    <DropFormContext.Provider value={value}>
      {children}
      {state && <DropFormModal drop={state.drop} onClose={() => setState(null)} />}
    </DropFormContext.Provider>
  );
}
