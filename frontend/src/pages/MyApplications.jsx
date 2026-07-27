import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client.js';

const statusColor = {
  submitted: 'text-muted border-paper/20',
  reviewing: 'text-gold border-gold/40',
  interview: 'text-green border-green/40',
  offer: 'text-green border-green/40',
  rejected: 'text-rose border-rose/40',
  withdrawn: 'text-muted border-paper/20',
};

const MyApplications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const { data } = await api.get('/applications/me');
    setApplications(data.data);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const handleWithdraw = async (id) => {
    await api.delete(`/applications/${id}`);
    load();
  };

  return (
    <div className="max-w-3xl mx-auto px-5 py-14">
      <p className="ledger-index text-xs uppercase tracking-[0.3em] mb-2">Your pipeline</p>
      <h1 className="font-display text-3xl mb-10">My applications</h1>

      {loading ? (
        <p className="text-muted">Loading…</p>
      ) : applications.length === 0 ? (
        <p className="text-muted">
          No applications yet.{' '}
          <Link to="/jobs" className="text-gold hover:text-gold2">
            Browse open roles →
          </Link>
        </p>
      ) : (
        <div className="flex flex-col gap-4">
          {applications.map((app) => (
            <div key={app._id} className="card-hairline rounded-card p-5 bg-surface flex items-center justify-between gap-4">
              <div>
                <p className="text-xs text-muted">{app.startup?.name}</p>
                <Link to={`/jobs/${app.job?._id}`} className="font-display text-lg hover:text-gold transition-colors">
                  {app.job?.title}
                </Link>
                <p className="text-xs font-mono text-muted mt-1">
                  Applied {new Date(app.createdAt).toLocaleDateString()}
                </p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <span
                  className={`text-[10px] uppercase tracking-wider font-mono border rounded-full px-2 py-0.5 ${
                    statusColor[app.status] || 'text-muted border-paper/20'
                  }`}
                >
                  {app.status}
                </span>
                {app.status !== 'withdrawn' && app.status !== 'rejected' && (
                  <button
                    onClick={() => handleWithdraw(app._id)}
                    className="text-xs text-muted hover:text-rose transition-colors"
                  >
                    Withdraw
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyApplications;
