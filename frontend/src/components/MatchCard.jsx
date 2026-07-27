import React from 'react';
import { Link } from 'react-router-dom';

// perspective: 'founder' shows the investor side of the match, 'investor' shows the startup side
const MatchCard = ({ match, perspective = 'founder', onConnect, onRespond, connecting }) => {
  const isSuggestion = !match.status || match.status === 'suggested';
  const entity = perspective === 'founder' ? match.investor : match.startup;
  const entityHref = entity?._id
    ? perspective === 'founder'
      ? `/investors/${entity._id}`
      : `/startups/${entity._id}`
    : null;
  const entityName =
    (perspective === 'founder' ? entity?.firmName : entity?.name) ||
    (perspective === 'founder' ? 'Unknown investor' : 'Unknown startup');

  return (
    <div className="card-hairline rounded-card p-5 bg-surface flex flex-col gap-3">
      <div className="flex items-start justify-between gap-3">
        {entityHref ? (
          <Link to={entityHref} className="font-display text-lg hover:text-gold transition-colors">
            {entityName}
          </Link>
        ) : (
          <span className="font-display text-lg text-muted">{entityName}</span>
        )}
        <div className="flex items-center gap-2 shrink-0">
          <div className="w-16 h-1.5 rounded-full bg-ink overflow-hidden card-hairline">
            <div className="h-full bg-gold" style={{ width: `${match.score}%` }} />
          </div>
          <span className="font-mono text-xs text-gold">{match.score}%</span>
        </div>
      </div>

      {match.reasons?.length > 0 && (
        <ul className="text-sm text-muted flex flex-col gap-1">
          {match.reasons.map((r) => (
            <li key={r}>· {r}</li>
          ))}
        </ul>
      )}

      {match.status && !isSuggestion && (
        <span className="text-[10px] uppercase tracking-wider font-mono text-muted border border-paper/20 rounded-full px-2 py-0.5 self-start">
          {match.status}
        </span>
      )}

      {isSuggestion && onConnect && (
        <button
          onClick={onConnect}
          disabled={connecting}
          className="self-start mt-1 px-4 py-2 rounded-card bg-gold text-ink text-sm font-medium hover:bg-gold2 transition-colors disabled:opacity-60"
        >
          {connecting ? 'Requesting…' : 'Request intro'}
        </button>
      )}

      {match.status === 'requested' && perspective === 'investor' && onRespond && (
        <div className="flex gap-2 mt-1">
          <button
            onClick={() => onRespond('accepted')}
            className="px-4 py-2 rounded-card bg-green/20 text-green text-sm hover:bg-green/30 transition-colors"
          >
            Accept
          </button>
          <button
            onClick={() => onRespond('declined')}
            className="px-4 py-2 rounded-card bg-rose/20 text-rose text-sm hover:bg-rose/30 transition-colors"
          >
            Decline
          </button>
        </div>
      )}

      {entityHref && (
        <Link
          to={entityHref}
          className="text-xs text-muted hover:text-gold transition-colors self-start mt-1 underline underline-offset-2"
        >
          View full profile →
        </Link>
      )}
    </div>
  );
};

export default MatchCard;
