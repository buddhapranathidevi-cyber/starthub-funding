import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api/client.js';
import StartupCard from '../components/StartupCard.jsx';

const formatMoney = (n) => {
  if (!n) return '—';
  if (n >= 1000000) return `$${(n / 1000000).toFixed(1)}M`;
  if (n >= 1000) return `$${(n / 1000).toFixed(0)}K`;
  return `$${n}`;
};

const InvestorDetail = () => {
  const { id } = useParams();
  const [investor, setInvestor] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.get(`/investors/${id}`).then(({ data }) => {
      setInvestor(data.investor);
      setLoading(false);
    });
  }, [id]);

  if (loading) return <p className="text-center py-24 text-muted">Loading…</p>;
  if (!investor) return <p className="text-center py-24 text-muted">Investor not found.</p>;

  return (
    <div className="max-w-4xl mx-auto px-5 py-14">
      <div className="flex items-center gap-4">
        <div className="w-16 h-16 rounded-card bg-surface flex items-center justify-center font-display text-2xl text-green card-hairline">
          {investor.firmName[0]}
        </div>
        <div>
          <h1 className="font-display text-3xl">{investor.firmName}</h1>
          <p className="text-muted mt-1 capitalize">{investor.type?.replace('-', ' ')}</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mt-5">
        {(investor.industries || []).map((tag) => (
          <span key={tag} className="text-xs px-2.5 py-1 rounded-full bg-surface card-hairline text-muted">
            {tag}
          </span>
        ))}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8 font-mono text-sm">
        <div className="card-hairline rounded-card p-4 bg-surface">
          <p className="text-muted text-xs uppercase">Check size</p>
          <p className="mt-1 text-gold">
            {formatMoney(investor.checkSizeMin)} – {formatMoney(investor.checkSizeMax)}
          </p>
        </div>
        <div className="card-hairline rounded-card p-4 bg-surface">
          <p className="text-muted text-xs uppercase">Investments</p>
          <p className="mt-1 text-green">{investor.investmentsCount || 0}</p>
        </div>
        <div className="card-hairline rounded-card p-4 bg-surface">
          <p className="text-muted text-xs uppercase">Stages</p>
          <p className="mt-1">{(investor.preferredStages || []).join(', ') || '—'}</p>
        </div>
        <div className="card-hairline rounded-card p-4 bg-surface">
          <p className="text-muted text-xs uppercase">Location</p>
          <p className="mt-1">{investor.location || '—'}</p>
        </div>
      </div>

      {investor.description && (
        <section className="mt-10">
          <h2 className="font-display text-xl mb-3">Thesis</h2>
          <p className="text-paper/80 leading-relaxed">{investor.description}</p>
        </section>
      )}

      {investor.portfolio?.length > 0 && (
        <section className="mt-10">
          <h2 className="font-display text-xl mb-3">Portfolio</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {investor.portfolio.map((s) => (
              <StartupCard key={s._id} startup={s} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default InvestorDetail;
