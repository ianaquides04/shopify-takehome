import MenuButton from '../common/MenuButton.jsx';
import { DROP_STATUSES, STATUS_META } from '../../lib/constants.js';
import { navigate } from '../../lib/router.js';
import { useDropForm } from '../../hooks/useDropForm.js';
import { useDropActions } from '../../hooks/useDropActions.js';

/* The "..." menu on a drop row. */
export default function DropMenu({ drop, onDelete, showView = true }) {
  const { openEdit } = useDropForm();
  const { changeStatus } = useDropActions();

  const items = [
    ...(showView ? [{ label: 'View details', icon: 'arrow-right', onSelect: () => navigate(`/drops/${drop.id}`) }] : []),
    { label: 'Edit drop', icon: 'edit', onSelect: () => openEdit(drop) },
    { separator: true },
    ...DROP_STATUSES.map((status) => ({
      label: `Set to ${STATUS_META[status].label.toLowerCase()}`,
      current: drop.status === status,
      disabled: drop.status === status,
      onSelect: () => changeStatus(drop, status),
    })),
    { separator: true },
    { label: 'Delete drop', icon: 'trash', tone: 'danger', onSelect: () => onDelete(drop) },
  ];

  return <MenuButton label={`Actions for ${drop.name}`} items={items} />;
}
