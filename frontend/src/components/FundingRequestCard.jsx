import React from 'react';
import { Link } from 'react-router-dom';

const formatMoney = (n) => {
  if (!n) return '—';
  if (n >= 1000000) return `$${(n / 1000000).toFixed(1)}M`;
  if (n >= 1000) return `$${(n / 1000).toFixed(0)}K`;
  return `$${n}`;
};

const statusColor = {
  open: 'text-green border-green/40',
  'in-discussion': 'text-gold border-gold/40',
  funded: 'text-muted border-paper/20',
  closed: 'text-muted border-paper/20',
};

const FundingRequestCard = ({ request }) => (
  <Link
    to={`/funding-requests/${request._id}`}
    className="group card-hairline rounded-card p-5 bg-surface hover:bg-surface2 transition-colors flex flex-col gap-3"
  >
    <div className="flex items-start justify-between gap-2">
      <div>
        <p className="text-xs text-muted">{request.startup?.name}</p>
        <h3 className="font-display text-lg group-hover:text-gold transition-colors">{request.title}</h3>
      </div>
      <span
        className={`shrink-0 text-[10px] uppercase tracking-wider font-mono border rounded-full px-2 py-0.5 ${
          statusColor[request.status] || 'text-muted border-paper/20'
        }`}
      >
        {request.status?.replace('-', ' ')}
      </span>
    </div>

    <div className="flex flex-wrap gap-1.5">
      {(request.industry || []).slice(0, 3).map((tag) => (
        <span key={tag} className="text-[11px] px-2 py-0.5 rounded-full bg-ink text-muted card-hairline">
          {tag}
        </span>
      ))}
    </div>

    <div className="flex items-center justify-between text-xs font-mono text-muted pt-3 mt-auto border-t border-paper/10">
      <span className="uppercase tracking-wide">{request.stage?.replace('-', ' ')}</span>
      <span className="text-gold">{formatMoney(request.amountRequested)} requested</span>
    </div>
  </Link>
);

export default FundingRequestCard;
