import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client.js';
import StartupCard from '../components/StartupCard.jsx';

const stages = ['idea', 'pre-seed', 'seed', 'series-a', 'series-b', 'series-c+'];

const Startups = () => {
  const [query, setQuery] = useState('');
  const [stage, setStage] = useState('');
  const [hiring, setHiring] = useState(false);
  const [startups, setStartups] = useState([]);
  const [pagination, setPagination] = useState({});
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const fetchStartups = async (p = 1) => {
    setLoading(true);
    try {
      const params = { page: p, limit: 9 };
      if (query) params.q = query;
      if (stage) params.stage = stage;
      if (hiring) params.hiring = true;
      const { data } = await api.get('/startups', { params });
      setStartups(data.data);
      setPagination(data.pagination);
      setPage(p);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStartups(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, hiring]);

  const handleSubmit = (e) => {
    e.preventDefault();
    fetchStartups(1);
  };

  return (
    <div className="max-w-6xl mx-auto px-5 py-14">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <p className="ledger-index text-xs uppercase tracking-[0.3em] mb-2">Directory</p>
          <h1 className="font-display text-3xl">Startups</h1>
        </div>
        <Link
          to="/startups/new"
          className="px-5 py-2.5 rounded-card bg-gold text-ink font-medium hover:bg-gold2 transition-colors self-start"
        >
          List your startup
        </Link>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col md:flex-row gap-3 mb-8">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by name, tagline, or tag…"
          className="flex-1 bg-surface card-hairline rounded-card px-4 py-3 placeholder:text-muted outline-none focus:border-gold"
        />
        <select
          value={stage}
          onChange={(e) => setStage(e.target.value)}
          className="bg-surface card-hairline rounded-card px-4 py-3 outline-none focus:border-gold"
        >
          <option value="">All stages</option>
          {stages.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <label className="flex items-center gap-2 bg-surface card-hairline rounded-card px-4 py-3 cursor-pointer">
          <input type="checkbox" checked={hiring} onChange={(e) => setHiring(e.target.checked)} />
          <span className="text-sm">Hiring only</span>
        </label>
        <button className="px-6 py-3 rounded-card bg-gold text-ink font-medium hover:bg-gold2 transition-colors">
          Search
        </button>
      </form>

      {loading ? (
        <p className="text-muted">Loading startups…</p>
      ) : startups.length === 0 ? (
        <p className="text-muted">No startups match your filters yet.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {startups.map((s) => (
            <StartupCard key={s._id} startup={s} />
          ))}
        </div>
      )}

      {pagination.totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-10 font-mono text-sm">
          {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              onClick={() => fetchStartups(p)}
              className={`w-9 h-9 rounded-card card-hairline ${
                p === page ? 'bg-gold text-ink' : 'bg-surface hover:border-gold'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default Startups;
