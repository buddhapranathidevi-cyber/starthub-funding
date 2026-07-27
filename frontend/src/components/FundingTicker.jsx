import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client.js';

const formatMoney = (n) => {
  if (!n) return '—';
  if (n >= 1000000) return `$${(n / 1000000).toFixed(1)}M`;
  if (n >= 1000) return `$${(n / 1000).toFixed(0)}K`;
  return `$${n}`;
};

const TickerRow = ({ round, index }) => (
  <Link
    to={`/startups/${round.startup?._id}`}
    className="flex items-center gap-3 px-6 py-3 whitespace-nowrap border-r border-paper/10 hover:text-gold transition-colors"
  >
    <span className="ledger-index text-xs">{String(index + 1).padStart(2, '0')}</span>
    <span className="font-medium">{round.startup?.name}</span>
    <span className="text-muted text-sm uppercase tracking-wide">{round.roundType?.replace('-', ' ')}</span>
    <span className="font-mono text-green">{formatMoney(round.amount)}</span>
    {round.leadInvestor?.firmName && (
      <span className="text-xs text-muted">led by {round.leadInvestor.firmName}</span>
    )}
  </Link>
);

const FundingTicker = () => {
  const [rounds, setRounds] = useState([]);

  useEffect(() => {
    api
      .get('/funding?limit=12')
      .then(({ data }) => setRounds(data.data || []))
      .catch(() => setRounds([]));
  }, []);

  if (!rounds.length) return null;

  const doubled = [...rounds, ...rounds];

  return (
    <div className="border-y border-paper/10 bg-surface overflow-hidden">
      <div className="flex ticker-track font-mono text-sm">
        {doubled.map((round, i) => (
          <TickerRow key={`${round._id}-${i}`} round={round} index={i % rounds.length} />
        ))}
      </div>
    </div>
  );
};

export default FundingTicker;
