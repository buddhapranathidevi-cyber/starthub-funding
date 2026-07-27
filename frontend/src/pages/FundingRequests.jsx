import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import FundingRequestCard from '../components/FundingRequestCard.jsx';
import SearchFilterBar from '../components/SearchFilterBar.jsx';

const stages = ['idea', 'pre-seed', 'seed', 'series-a', 'series-b', 'series-c+'];

const FundingRequests = () => {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [query, setQuery] = useState('');
  const [stage, setStage] = useState('');
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const params = {};
    if (query) params.q = query;
    if (stage) params.stage = stage;
    const { data } = await api.get('/funding-requests', { params });
    setRequests(data.data);
    setLoading(false);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage]);

  const handleSubmit = (e) => {
    e.preventDefault();
    load();
  };

  return (
    <div className="max-w-6xl mx-auto px-5 py-14">
      <div className="flex items-start justify-between flex-wrap gap-4 mb-10">
        <div>
          <p className="ledger-index text-xs uppercase tracking-[0.3em] mb-2">Capital seeking</p>
          <h1 className="font-display text-3xl">Funding requests</h1>
        </div>
        {user && (
          <Link
            to="/funding-requests/new"
            className="px-5 py-2.5 rounded-card bg-gold text-ink font-medium hover:bg-gold2 transition-colors"
          >
            Open a funding request
          </Link>
        )}
      </div>

      <div className="mb-8">
        <SearchFilterBar
          query={query}
          onQueryChange={setQuery}
          onSubmit={handleSubmit}
          placeholder="Search funding requests…"
          filters={
            <select
              value={stage}
              onChange={(e) => setStage(e.target.value)}
              className="bg-surface card-hairline rounded-card px-4 py-3 text-paper outline-none focus:border-gold"
            >
              <option value="">All stages</option>
              {stages.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          }
        />
      </div>

      {loading ? (
        <p className="text-muted">Loading…</p>
      ) : requests.length === 0 ? (
        <p className="text-muted">No open funding requests match your filters.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {requests.map((r) => (
            <FundingRequestCard key={r._id} request={r} />
          ))}
        </div>
      )}
    </div>
  );
};

export default FundingRequests;
