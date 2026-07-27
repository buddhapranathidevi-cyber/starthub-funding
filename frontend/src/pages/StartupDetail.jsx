import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import JobCard from '../components/JobCard.jsx';
import { downloadStartupPdf } from '../utils/pdfExport.js';

const formatMoney = (n) => {
  if (!n) return '—';
  if (n >= 1000000) return `$${(n / 1000000).toFixed(1)}M`;
  if (n >= 1000) return `$${(n / 1000).toFixed(0)}K`;
  return `$${n}`;
};

const StartupDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [startup, setStartup] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const { data } = await api.get(`/startups/${id}`);
    setStartup(data.startup);
    setJobs(data.jobs);
    setLoading(false);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    if (user?.savedStartups) {
      setSaved(user.savedStartups.some((s) => (s._id || s) === id));
    }
  }, [user, id]);

  const toggleSave = async () => {
    if (!user) return;
    const { data } = await api.post(`/users/me/save-startup/${id}`);
    setSaved(data.savedStartups.some((s) => (s._id || s) === id));
  };

  if (loading) return <p className="text-center py-24 text-muted">Loading…</p>;
  if (!startup) return <p className="text-center py-24 text-muted">Startup not found.</p>;

  const isOwner = user && startup.owner?._id === user._id;

  return (
    <div className="max-w-4xl mx-auto px-5 py-14">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-card bg-surface flex items-center justify-center font-display text-2xl text-gold card-hairline">
            {startup.name[0]}
          </div>
          <div>
            <h1 className="font-display text-3xl">{startup.name}</h1>
            <p className="text-muted mt-1">{startup.tagline}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => downloadStartupPdf(startup)}
            className="px-4 py-2 rounded-card card-hairline bg-surface hover:border-gold text-sm transition-colors"
          >
            Download PDF
          </button>
          {user && (
            <button
              onClick={toggleSave}
              className={`px-4 py-2 rounded-card card-hairline text-sm transition-colors ${
                saved ? 'bg-gold text-ink border-gold' : 'bg-surface hover:border-gold'
              }`}
            >
              {saved ? 'Saved' : 'Save'}
            </button>
          )}
          {isOwner && (
            <Link
              to={`/startups/${id}/edit`}
              className="px-4 py-2 rounded-card card-hairline bg-surface hover:border-gold text-sm"
            >
              Manage
            </Link>
          )}
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mt-5">
        {(startup.industry || []).map((tag) => (
          <span key={tag} className="text-xs px-2.5 py-1 rounded-full bg-surface card-hairline text-muted">
            {tag}
          </span>
        ))}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8 font-mono text-sm">
        <div className="card-hairline rounded-card p-4 bg-surface">
          <p className="text-muted text-xs uppercase">Stage</p>
          <p className="mt-1 text-gold">{startup.stage?.replace('-', ' ')}</p>
        </div>
        <div className="card-hairline rounded-card p-4 bg-surface">
          <p className="text-muted text-xs uppercase">Total raised</p>
          <p className="mt-1 text-green">{formatMoney(startup.totalRaised)}</p>
        </div>
        <div className="card-hairline rounded-card p-4 bg-surface">
          <p className="text-muted text-xs uppercase">Team size</p>
          <p className="mt-1">{startup.teamSize}</p>
        </div>
        <div className="card-hairline rounded-card p-4 bg-surface">
          <p className="text-muted text-xs uppercase">Location</p>
          <p className="mt-1">{startup.location || '—'}</p>
        </div>
      </div>

      {startup.description && (
        <section className="mt-10">
          <h2 className="font-display text-xl mb-3">About</h2>
          <p className="text-paper/80 leading-relaxed">{startup.description}</p>
        </section>
      )}

      {startup.fundingRounds?.length > 0 && (
        <section className="mt-10">
          <h2 className="font-display text-xl mb-3">Funding history</h2>
          <div className="flex flex-col gap-2">
            {startup.fundingRounds.map((round, i) => (
              <div
                key={round._id}
                className="flex items-center justify-between card-hairline rounded-card p-4 bg-surface font-mono text-sm"
              >
                <div className="flex items-center gap-3">
                  <span className="ledger-index">{String(i + 1).padStart(2, '0')}</span>
                  <span className="uppercase">{round.roundType?.replace('-', ' ')}</span>
                </div>
                <span className="text-green">{formatMoney(round.amount)}</span>
                <span className="text-muted">{round.leadInvestor?.firmName || '—'}</span>
                <span className="text-muted">{new Date(round.announcedDate).getFullYear()}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {jobs.length > 0 && (
        <section className="mt-10">
          <h2 className="font-display text-xl mb-3">Open roles</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {jobs.map((job) => (
              <JobCard key={job._id} job={{ ...job, startup }} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default StartupDetail;
