import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client.js';
import InvestorCard from '../components/InvestorCard.jsx';

const types = ['angel', 'vc-firm', 'accelerator', 'corporate-vc', 'family-office'];

const Investors = () => {
  const [query, setQuery] = useState('');
  const [type, setType] = useState('');
  const [investors, setInvestors] = useState([]);
  const [pagination, setPagination] = useState({});
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const fetchInvestors = async (p = 1) => {
    setLoading(true);
    try {
      const params = { page: p, limit: 9 };
      if (query) params.q = query;
      if (type) params.type = type;
      const { data } = await api.get('/investors', { params });
      setInvestors(data.data);
      setPagination(data.pagination);
      setPage(p);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInvestors(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [type]);

  const handleSubmit = (e) => {
    e.preventDefault();
    fetchInvestors(1);
  };

  return (
    <div className="max-w-6xl mx-auto px-5 py-14">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <p className="ledger-index text-xs uppercase tracking-[0.3em] mb-2">Directory</p>
          <h1 className="font-display text-3xl">Investors</h1>
        </div>
        <Link
          to="/investors/new"
          className="px-5 py-2.5 rounded-card bg-gold text-ink font-medium hover:bg-gold2 transition-colors self-start"
        >
          Create investor profile
        </Link>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col md:flex-row gap-3 mb-8">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by firm name or thesis…"
          className="flex-1 bg-surface card-hairline rounded-card px-4 py-3 placeholder:text-muted outline-none focus:border-gold"
        />
        <select
          value={type}
          onChange={(e) => setType(e.target.value)}
          className="bg-surface card-hairline rounded-card px-4 py-3 outline-none focus:border-gold"
        >
          <option value="">All types</option>
          {types.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
        <button className="px-6 py-3 rounded-card bg-gold text-ink font-medium hover:bg-gold2 transition-colors">
          Search
        </button>
      </form>

      {loading ? (
        <p className="text-muted">Loading investors…</p>
      ) : investors.length === 0 ? (
        <p className="text-muted">No investors match your filters yet.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {investors.map((i) => (
            <InvestorCard key={i._id} investor={i} />
          ))}
        </div>
      )}

      {pagination.totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-10 font-mono text-sm">
          {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              onClick={() => fetchInvestors(p)}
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

export default Investors;
