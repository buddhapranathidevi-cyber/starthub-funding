import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';

const JobDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applied, setApplied] = useState(false);
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  const load = async () => {
    setLoading(true);
    const { data } = await api.get(`/jobs/${id}`);
    setJob(data.job);
    setLoading(false);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    if (user?.savedJobs) {
      setSaved(user.savedJobs.some((j) => (j._id || j) === id));
    }
  }, [user, id]);

  const handleApply = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post(`/jobs/${id}/apply`, { note });
      setApplied(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not submit application');
    }
  };

  const toggleSave = async () => {
    if (!user) return;
    const { data } = await api.post(`/users/me/save-job/${id}`);
    setSaved(data.savedJobs.some((j) => (j._id || j) === id));
  };

  if (loading) return <p className="text-center py-24 text-muted">Loading…</p>;
  if (!job) return <p className="text-center py-24 text-muted">Job not found.</p>;

  return (
    <div className="max-w-3xl mx-auto px-5 py-14">
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <p className="ledger-index text-xs uppercase tracking-[0.3em] mb-2">
            {job.startup?.name}
          </p>
          <h1 className="font-display text-3xl">{job.title}</h1>
          <Link to={`/startups/${job.startup?._id}`} className="text-gold text-sm hover:text-gold2">
            View {job.startup?.name} →
          </Link>
        </div>
        {user && (
          <div className="flex items-center gap-3">
            {(job.postedBy === user._id || job.postedBy?._id === user._id) && (
              <Link
                to={`/jobs/${id}/applicants`}
                className="px-4 py-2 rounded-card card-hairline text-sm bg-surface hover:border-gold transition-colors"
              >
                View applicants{typeof job.applicantCount === 'number' ? ` (${job.applicantCount})` : ''}
              </Link>
            )}
            <button
              onClick={toggleSave}
              className={`px-4 py-2 rounded-card card-hairline text-sm transition-colors ${
                saved ? 'bg-gold text-ink border-gold' : 'bg-surface hover:border-gold'
              }`}
            >
              {saved ? 'Saved' : 'Save'}
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8 font-mono text-sm">
        <div className="card-hairline rounded-card p-4 bg-surface">
          <p className="text-muted text-xs uppercase">Type</p>
          <p className="mt-1">{job.employmentType?.replace('-', ' ')}</p>
        </div>
        <div className="card-hairline rounded-card p-4 bg-surface">
          <p className="text-muted text-xs uppercase">Location policy</p>
          <p className="mt-1 text-gold">{job.remotePolicy}</p>
        </div>
        <div className="card-hairline rounded-card p-4 bg-surface">
          <p className="text-muted text-xs uppercase">Location</p>
          <p className="mt-1">{job.location || '—'}</p>
        </div>
        <div className="card-hairline rounded-card p-4 bg-surface">
          <p className="text-muted text-xs uppercase">Salary</p>
          <p className="mt-1 text-green">
            {job.salaryMin && job.salaryMax
              ? `$${Math.round(job.salaryMin / 1000)}K–$${Math.round(job.salaryMax / 1000)}K`
              : 'Not disclosed'}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mt-6">
        {(job.tags || []).map((tag) => (
          <span key={tag} className="text-xs px-2.5 py-1 rounded-full bg-surface card-hairline text-muted">
            {tag}
          </span>
        ))}
      </div>

      {job.description && (
        <section className="mt-10">
          <h2 className="font-display text-xl mb-3">About the role</h2>
          <p className="text-paper/80 leading-relaxed whitespace-pre-line">{job.description}</p>
        </section>
      )}

      <section className="mt-10 card-hairline rounded-card p-6 bg-surface">
        <h2 className="font-display text-xl mb-4">Apply</h2>
        {!user ? (
          <p className="text-muted text-sm">
            <Link to="/login" className="text-gold hover:text-gold2">
              Log in
            </Link>{' '}
            to apply to this role.
          </p>
        ) : applied ? (
          <p className="text-green text-sm">Application submitted — good luck!</p>
        ) : (
          <form onSubmit={handleApply} className="flex flex-col gap-3">
            <textarea
              rows={4}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="A short note to the founders (optional)"
              className="w-full bg-ink card-hairline rounded-card px-4 py-3 outline-none focus:border-gold"
            />
            {error && <p className="text-rose text-sm">{error}</p>}
            <button className="self-start px-6 py-3 rounded-card bg-gold text-ink font-medium hover:bg-gold2 transition-colors">
              Submit application
            </button>
          </form>
        )}
      </section>
    </div>
  );
};

export default JobDetail;
