import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { downloadFundingRequestPdf } from '../utils/pdfExport.js';

const formatMoney = (n) => {
  if (!n) return '—';
  if (n >= 1000000) return `$${(n / 1000000).toFixed(1)}M`;
  if (n >= 1000) return `$${(n / 1000).toFixed(0)}K`;
  return `$${n}`;
};

const FundingRequestDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [interested, setInterested] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = async () => {
    setLoading(true);
    const { data } = await api.get(`/funding-requests/${id}`);
    setRequest(data.fundingRequest);
    setLoading(false);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    if (request && user?.investorProfile) {
      setInterested(
        request.interestedInvestors?.some((inv) => (inv._id || inv) === user.investorProfile)
      );
    }
  }, [request, user]);

  const toggleInterest = async () => {
    setBusy(true);
    try {
      const { data } = await api.post(`/funding-requests/${id}/interest`);
      setRequest(data.fundingRequest);
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <p className="text-center py-24 text-muted">Loading…</p>;
  if (!request) return <p className="text-center py-24 text-muted">Funding request not found.</p>;

  return (
    <div className="max-w-3xl mx-auto px-5 py-14">
      <p className="ledger-index text-xs uppercase tracking-[0.3em] mb-2">{request.startup?.name}</p>
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <h1 className="font-display text-3xl mb-2">{request.title}</h1>
        <button
          onClick={() => downloadFundingRequestPdf(request)}
          className="px-4 py-2 rounded-card card-hairline bg-surface hover:border-gold text-sm transition-colors shrink-0"
        >
          Download PDF
        </button>
      </div>
      <Link to={`/startups/${request.startup?._id}`} className="text-gold text-sm hover:text-gold2">
        View {request.startup?.name} →
      </Link>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8 font-mono text-sm">
        <div className="card-hairline rounded-card p-4 bg-surface">
          <p className="text-muted text-xs uppercase">Requesting</p>
          <p className="mt-1 text-gold">{formatMoney(request.amountRequested)}</p>
        </div>
        <div className="card-hairline rounded-card p-4 bg-surface">
          <p className="text-muted text-xs uppercase">Stage</p>
          <p className="mt-1 capitalize">{request.stage?.replace('-', ' ')}</p>
        </div>
        <div className="card-hairline rounded-card p-4 bg-surface">
          <p className="text-muted text-xs uppercase">Min check</p>
          <p className="mt-1">{formatMoney(request.minCheckSize)}</p>
        </div>
        <div className="card-hairline rounded-card p-4 bg-surface">
          <p className="text-muted text-xs uppercase">Status</p>
          <p className="mt-1 text-green capitalize">{request.status?.replace('-', ' ')}</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mt-6">
        {(request.industry || []).map((tag) => (
          <span key={tag} className="text-xs px-2.5 py-1 rounded-full bg-surface card-hairline text-muted">
            {tag}
          </span>
        ))}
      </div>

      {request.pitchSummary && (
        <section className="mt-10">
          <h2 className="font-display text-xl mb-3">Pitch summary</h2>
          <p className="text-paper/80 leading-relaxed whitespace-pre-line">{request.pitchSummary}</p>
        </section>
      )}

      {request.useOfFunds && (
        <section className="mt-8">
          <h2 className="font-display text-xl mb-3">Use of funds</h2>
          <p className="text-paper/80 leading-relaxed whitespace-pre-line">{request.useOfFunds}</p>
        </section>
      )}

      <section className="mt-10 card-hairline rounded-card p-6 bg-surface">
        <h2 className="font-display text-xl mb-4">Investor interest</h2>
        <p className="text-muted text-sm mb-4">
          {request.interestedInvestors?.length || 0} investor{(request.interestedInvestors?.length || 0) === 1 ? '' : 's'} interested
        </p>
        {!user ? (
          <p className="text-muted text-sm">
            <Link to="/login" className="text-gold hover:text-gold2">
              Log in
            </Link>{' '}
            as an investor to signal interest.
          </p>
        ) : !user.investorProfile ? (
          <p className="text-muted text-sm">
            Only accounts with an{' '}
            <Link to="/investors/new" className="text-gold hover:text-gold2">
              investor profile
            </Link>{' '}
            can signal interest.
          </p>
        ) : (
          <button
            onClick={toggleInterest}
            disabled={busy}
            className={`px-6 py-3 rounded-card font-medium transition-colors disabled:opacity-60 ${
              interested ? 'bg-gold text-ink' : 'card-hairline bg-ink hover:border-gold'
            }`}
          >
            {interested ? "You're interested" : 'Express interest'}
          </button>
        )}
      </section>
    </div>
  );
};

export default FundingRequestDetail;
