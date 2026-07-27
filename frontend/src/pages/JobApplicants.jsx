import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/client.js';

const STATUSES = ['submitted', 'reviewing', 'interview', 'offer', 'rejected'];

const JobApplicants = () => {
  const { id } = useParams();
  const [job, setJob] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const [jobRes, appsRes] = await Promise.all([
        api.get(`/jobs/${id}`),
        api.get(`/jobs/${id}/applications`),
      ]);
      setJob(jobRes.data.job);
      setApplications(appsRes.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load applicants');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const updateStatus = async (appId, status) => {
    const { data } = await api.put(`/applications/${appId}/status`, { status });
    setApplications((prev) => prev.map((a) => (a._id === appId ? data.application : a)));
  };

  if (loading) return <p className="text-center py-24 text-muted">Loading…</p>;
  if (error) return <p className="text-center py-24 text-rose">{error}</p>;

  return (
    <div className="max-w-4xl mx-auto px-5 py-14">
      <p className="ledger-index text-xs uppercase tracking-[0.3em] mb-2">{job?.startup?.name}</p>
      <h1 className="font-display text-3xl mb-1">Applicants for {job?.title}</h1>
      <p className="text-muted mb-10">{applications.length} applicant{applications.length === 1 ? '' : 's'}</p>

      {applications.length === 0 ? (
        <p className="text-muted">No one has applied yet.</p>
      ) : (
        <div className="flex flex-col gap-4">
          {applications.map((app) => (
            <div key={app._id} className="card-hairline rounded-card p-5 bg-surface flex flex-col gap-3">
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div>
                  <Link to={`/users/${app.applicant?._id}`} className="font-display text-lg hover:text-gold transition-colors">
                    {app.applicant?.name}
                  </Link>
                  <p className="text-sm text-muted">{app.applicant?.headline}</p>
                  <p className="text-xs font-mono text-muted mt-1">
                    Applied {new Date(app.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <select
                  value={app.status}
                  onChange={(e) => updateStatus(app._id, e.target.value)}
                  className="bg-ink card-hairline rounded-card px-3 py-1.5 text-sm outline-none focus:border-gold"
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              {app.note && <p className="text-sm text-paper/80 border-t border-paper/10 pt-3">{app.note}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default JobApplicants;
