import Icon from '../common/Icon.jsx';
import { Link } from '../../lib/router.js';
import { ACTION_META } from '../../lib/constants.js';
import { formatRelative, formatDateTime } from '../../lib/format.js';

export default function ActivityItem({ entry, dropName, showDrop = true }) {
  const meta = ACTION_META[entry.action] ?? { label: entry.action, icon: 'activity' };
  return (
    <li className="act">
      <span className={`act__icon act__icon--${entry.action}`}>
        <Icon name={meta.icon} size={16} />
      </span>
      <div className="act__body">
        <p className="act__text">{entry.description}</p>
        <p className="act__meta muted">
          <span>{meta.label}</span>
          {showDrop && entry.dropId != null && dropName && (
            <>
              {' in '}
              <Link to={`/drops/${entry.dropId}`}>{dropName}</Link>
            </>
          )}
          {', '}
          <time dateTime={entry.createdAt} title={formatDateTime(entry.createdAt)}>
            {formatRelative(entry.createdAt)}
          </time>
        </p>
      </div>
    </li>
  );
}
