import React from 'react';
import { Link } from 'react-router-dom';

const formatMoney = (n) => {
  if (!n) return '—';
  if (n >= 1000000) return `$${(n / 1000000).toFixed(1)}M`;
  if (n >= 1000) return `$${(n / 1000).toFixed(0)}K`;
  return `$${n}`;
};

const InvestorCard = ({ investor }) => (
  <Link
    to={`/investors/${investor._id}`}
    className="group card-hairline rounded-card p-5 bg-surface hover:bg-surface2 transition-colors flex flex-col gap-3"
  >
    <div className="flex items-start justify-between">
      <div className="w-11 h-11 rounded-card bg-ink flex items-center justify-center font-display text-green text-lg card-hairline">
        {investor.firmName?.[0]}
      </div>
      <span className="text-[10px] uppercase tracking-wider font-mono text-muted border border-paper/20 rounded-full px-2 py-0.5">
        {investor.type?.replace('-', ' ')}
      </span>
    </div>

    <div>
      <h3 className="font-display text-lg group-hover:text-gold transition-colors">{investor.firmName}</h3>
      <p className="text-sm text-muted mt-1 line-clamp-2">{investor.description}</p>
    </div>

    <div className="flex flex-wrap gap-1.5 mt-1">
      {(investor.industries || []).slice(0, 3).map((tag) => (
        <span key={tag} className="text-[11px] px-2 py-0.5 rounded-full bg-ink text-muted card-hairline">
          {tag}
        </span>
      ))}
    </div>

    <div className="flex items-center justify-between text-xs font-mono text-muted pt-3 mt-auto border-t border-paper/10">
      <span>
        {formatMoney(investor.checkSizeMin)} – {formatMoney(investor.checkSizeMax)}
      </span>
      <span>{investor.investmentsCount || 0} investments</span>
    </div>
  </Link>
);

export default InvestorCard;
