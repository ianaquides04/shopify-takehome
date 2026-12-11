import Button from '../common/Button.jsx';
import Icon from '../common/Icon.jsx';
import { ScoreMeter } from '../common/Badges.jsx';
import { Link } from '../../lib/router.js';
import { REC_TYPES } from '../../lib/constants.js';
import { formatRelative } from '../../lib/format.js';
import { useRecommendationActions } from '../../hooks/useRecommendationActions.js';
import { useData } from '../../hooks/useData.js';
import { useToast } from '../../hooks/useToast.js';

export default function RecommendationCard({ rec, dropName, compact = false }) {
  const { setRecRead, dismissRec, restoreRec } = useData();
  const toast = useToast();
  const { labelFor, canRun, run } = useRecommendationActions();
  const type = REC_TYPES[rec.recommendationType] ?? { label: rec.recommendationType };

  const dismiss = () => {
    const snapshot = rec;
    dismissRec(rec.id);
    toast.toast('Recommendation dismissed.', {
      action: { label: 'Undo', onClick: () => restoreRec(snapshot) },
      duration: 6000,
    });
  };

  return (
    <article className={`rec ${rec.isRead ? 'is-read' : 'is-unread'} ${compact ? 'rec--compact' : ''}`.trim()}>
      <div className="rec__flag" aria-hidden="true" />
      <div className="rec__main">
        <header className="rec__head">
          <span className={`rec__type rec__type--${rec.recommendationType}`}>{type.label}</span>
          <span className={`rec__state ${rec.isRead ? '' : 'is-unread'}`}>{rec.isRead ? 'Read' : 'Unread'}</span>
          <ScoreMeter score={rec.score} label="Priority score" compact />
        </header>
        <p className="rec__msg">{rec.message}</p>
        <footer className="rec__foot">
          <p className="rec__ctx muted">
            {rec.dropId != null && dropName ? (
              <Link to={`/drops/${rec.dropId}`}>{dropName}</Link>
            ) : (
              'Drop no longer exists'
            )}
            , <time dateTime={rec.createdAt}>{formatRelative(rec.createdAt)}</time>
          </p>
          <div className="rec__actions">
            <Button
              variant="accent"
              size="sm"
              iconAfter="arrow-right"
              disabled={!canRun(rec)}
              onClick={() => run(rec)}
            >
              {labelFor(rec)}
            </Button>
            {!compact && (
              <>
                <button type="button" className="text-btn" onClick={() => setRecRead(rec.id, !rec.isRead)}>
                  {rec.isRead ? 'Mark unread' : 'Mark read'}
                </button>
                <button type="button" className="text-btn" onClick={dismiss}>
                  <Icon name="close" size={14} /> Dismiss
                </button>
              </>
            )}
          </div>
        </footer>
      </div>
    </article>
  );
}
