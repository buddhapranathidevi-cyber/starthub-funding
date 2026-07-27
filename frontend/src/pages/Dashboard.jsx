import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import StartupCard from '../components/StartupCard.jsx';
import JobCard from '../components/JobCard.jsx';
import FundingRequestCard from '../components/FundingRequestCard.jsx';

const formatMoney = (n) => {
  if (n === undefined || n === null || n === '') return '—';
  if (n >= 1000000) return `$${(n / 1000000).toFixed(1)}M`;
  if (n >= 1000) return `$${Math.round(n / 1000)}K`;
  return `$${n}`;
};

// Computes a min–max range across a list for a given numeric field, ignoring
// missing/zero values. Returns null when there isn't enough data for a range.
const numericRange = (items, field) => {
  const values = (items || [])
    .map((item) => item?.[field])
    .filter((v) => typeof v === 'number' && !Number.isNaN(v) && v > 0);
  if (values.length === 0) return null;
  return { min: Math.min(...values), max: Math.max(...values), count: values.length };
};

const RangeStat = ({ label, range, format = (n) => n, suffix = '' }) => (
  <div className="card-hairline rounded-card p-4 bg-surface flex flex-col gap-1">
    <p className="text-muted text-xs uppercase tracking-wide">{label}</p>
    {range ? (
      <p className="font-mono text-gold text-lg">
        {format(range.min)}
        {suffix} – {format(range.max)}
        {suffix}
      </p>
    ) : (
      <p className="font-mono text-muted text-lg">—</p>
    )}
  </div>
);

const ModuleSummary = ({ title, count, children, actionTo, actionLabel }) => (
  <div className="card-hairline rounded-card p-5 bg-surface flex flex-col gap-4">
    <div className="flex items-center justify-between">
      <div>
        <p className="ledger-index text-xs uppercase tracking-[0.3em]">{title}</p>
        <p className="font-display text-2xl mt-1">{count}</p>
      </div>
      {actionTo && (
        <Link to={actionTo} className="text-gold hover:text-gold2 text-sm shrink-0">
          {actionLabel} →
        </Link>
      )}
    </div>
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">{children}</div>
  </div>
);

const Dashboard = () => {
  const { user, refreshUser } = useAuth();
  const [savedStartups, setSavedStartups] = useState([]);
  const [savedJobs, setSavedJobs] = useState([]);
  const [myJobs, setMyJobs] = useState([]);
  const [myFundingRequests, setMyFundingRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const myStartups = useMemo(() => (user?.startups || []).filter((s) => s && typeof s === 'object'), [user]);
  const myStartupIds = useMemo(() => myStartups.map((s) => s._id), [myStartups]);

  const loadModuleData = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const jobs = [];
      const promises = [];

      // Saved startups / saved jobs come back populated on the user object
      // now, but fall back to fetching by id in case an older cached user
      // object still has bare ids.
      if (user.savedStartups?.length) {
        const alreadyPopulated = user.savedStartups.every((s) => typeof s === 'object' && s?.name);
        if (alreadyPopulated) {
          setSavedStartups(user.savedStartups);
        } else {
          promises.push(
            Promise.all(user.savedStartups.map((id) => api.get(`/startups/${id}`).then((r) => r.data.startup))).then(
              setSavedStartups
            )
          );
        }
      } else {
        setSavedStartups([]);
      }

      if (user.savedJobs?.length) {
        const alreadyPopulated = user.savedJobs.every((j) => typeof j === 'object' && j?.title);
        if (alreadyPopulated) {
          setSavedJobs(user.savedJobs);
        } else {
          promises.push(
            Promise.all(user.savedJobs.map((id) => api.get(`/jobs/${id}`).then((r) => r.data.job))).then(setSavedJobs)
          );
        }
      } else {
        setSavedJobs([]);
      }

      // Jobs this founder posted, and funding requests they opened, for
      // any startup they own — across every status, not just "open".
      if (myStartupIds.length) {
        promises.push(
          api
            .get('/jobs', { params: { startup: myStartupIds.join(','), status: 'all' } })
            .then((r) => setMyJobs(r.data.data))
        );
        promises.push(
          api
            .get('/funding-requests', { params: { startup: myStartupIds.join(','), status: 'all' } })
            .then((r) => setMyFundingRequests(r.data.data))
        );
      } else {
        setMyJobs([]);
        setMyFundingRequests([]);
      }

      await Promise.all(promises);
    } finally {
      setLoading(false);
    }
  }, [user, myStartupIds]);

  useEffect(() => {
    loadModuleData();
  }, [loadModuleData]);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await refreshUser();
      await loadModuleData();
    } finally {
      setRefreshing(false);
    }
  };

  const teamSizeRange = numericRange(myStartups, 'teamSize');
  const totalRaisedRange = numericRange(myStartups, 'totalRaised');
  const jobSalaryMinRange = numericRange(myJobs, 'salaryMin');
  const jobSalaryMaxRange = numericRange(myJobs, 'salaryMax');
  const fundingAskRange = numericRange(myFundingRequests, 'amountRequested');
  const investor = user?.investorProfile && typeof user.investorProfile === 'object' ? user.investorProfile : null;

  return (
    <div className="max-w-6xl mx-auto px-5 py-14">
      <div className="flex items-start justify-between flex-wrap gap-4 mb-2">
        <div>
          <p className="ledger-index text-xs uppercase tracking-[0.3em] mb-2">Your desk</p>
          <h1 className="font-display text-3xl mb-2">Welcome back, {user?.name?.split(' ')[0]}</h1>
          <p className="text-muted capitalize">{user?.role}</p>
        </div>
        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="px-4 py-2 rounded-card card-hairline bg-surface hover:border-gold text-sm text-muted hover:text-paper transition-colors disabled:opacity-60"
        >
          {refreshing ? 'Refreshing…' : 'Refresh dashboard'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-14 mt-8">
        <Link
          to="/startups/new"
          className="card-hairline rounded-card p-6 bg-surface hover:bg-surface2 transition-colors"
        >
          <p className="ledger-index text-xs">01</p>
          <h3 className="font-display text-lg mt-2">List a startup</h3>
          <p className="text-sm text-muted mt-1">Get on the founder ledger and start raising visibility.</p>
        </Link>
        <Link
          to="/investors/new"
          className="card-hairline rounded-card p-6 bg-surface hover:bg-surface2 transition-colors"
        >
          <p className="ledger-index text-xs">02</p>
          <h3 className="font-display text-lg mt-2">Create investor profile</h3>
          <p className="text-sm text-muted mt-1">Publish your thesis and check size to founders.</p>
        </Link>
        <Link to="/jobs/new" className="card-hairline rounded-card p-6 bg-surface hover:bg-surface2 transition-colors">
          <p className="ledger-index text-xs">03</p>
          <h3 className="font-display text-lg mt-2">Post a job</h3>
          <p className="text-sm text-muted mt-1">Hire for a startup you already listed.</p>
        </Link>
        <Link
          to="/funding-requests/new"
          className="card-hairline rounded-card p-6 bg-surface hover:bg-surface2 transition-colors"
        >
          <p className="ledger-index text-xs">04</p>
          <h3 className="font-display text-lg mt-2">Open a funding request</h3>
          <p className="text-sm text-muted mt-1">Put a live capital ask in front of investors.</p>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-14">
        <Link to="/matches" className="card-hairline rounded-card p-6 bg-surface hover:bg-surface2 transition-colors">
          <p className="ledger-index text-xs uppercase tracking-[0.3em]">Deal flow</p>
          <h3 className="font-display text-lg mt-2">Investor matches</h3>
          <p className="text-sm text-muted mt-1">See who's a fit and manage connection requests.</p>
        </Link>
        <Link to="/applications" className="card-hairline rounded-card p-6 bg-surface hover:bg-surface2 transition-colors">
          <p className="ledger-index text-xs uppercase tracking-[0.3em]">Pipeline</p>
          <h3 className="font-display text-lg mt-2">My applications</h3>
          <p className="text-sm text-muted mt-1">Track the roles you've applied to.</p>
        </Link>
        <Link to="/funding-requests" className="card-hairline rounded-card p-6 bg-surface hover:bg-surface2 transition-colors">
          <p className="ledger-index text-xs uppercase tracking-[0.3em]">Market</p>
          <h3 className="font-display text-lg mt-2">Browse funding requests</h3>
          <p className="text-sm text-muted mt-1">See what other founders are raising right now.</p>
        </Link>
      </div>

      {/* Per-module snapshot with ranges — flexes to whichever modules the user is actually using */}
      <section className="mb-14">
        <h2 className="font-display text-xl mb-4">Your numbers at a glance</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
          <ModuleSummary title="Startups" count={myStartups.length} actionTo="/startups/new" actionLabel="List another">
            <RangeStat label="Team size" range={teamSizeRange} />
            <RangeStat label="Total raised" range={totalRaisedRange} format={formatMoney} />
          </ModuleSummary>

          <ModuleSummary title="Jobs posted" count={myJobs.length} actionTo="/jobs/new" actionLabel="Post a role">
            <RangeStat label="Min salary range" range={jobSalaryMinRange} format={formatMoney} />
            <RangeStat label="Max salary range" range={jobSalaryMaxRange} format={formatMoney} />
          </ModuleSummary>

          <ModuleSummary
            title="Funding requests"
            count={myFundingRequests.length}
            actionTo="/funding-requests/new"
            actionLabel="Open a request"
          >
            <RangeStat label="Amount requested" range={fundingAskRange} format={formatMoney} />
            <div className="card-hairline rounded-card p-4 bg-surface flex flex-col gap-1">
              <p className="text-muted text-xs uppercase tracking-wide">Open right now</p>
              <p className="font-mono text-gold text-lg">
                {myFundingRequests.filter((r) => r.status === 'open').length}
              </p>
            </div>
          </ModuleSummary>

          <ModuleSummary
            title="Investor profile"
            count={investor ? 1 : 0}
            actionTo={investor ? `/investors/${investor._id}` : '/investors/new'}
            actionLabel={investor ? 'View profile' : 'Create one'}
          >
            {investor ? (
              <>
                <RangeStat
                  label="Check size"
                  range={{ min: investor.checkSizeMin, max: investor.checkSizeMax }}
                  format={formatMoney}
                />
                <div className="card-hairline rounded-card p-4 bg-surface flex flex-col gap-1">
                  <p className="text-muted text-xs uppercase tracking-wide">Preferred stages</p>
                  <p className="font-mono text-paper text-sm">
                    {(investor.preferredStages || []).join(', ') || '—'}
                  </p>
                </div>
              </>
            ) : (
              <p className="text-muted text-sm sm:col-span-2">
                You don't have an investor profile yet — create one to see check size and stage ranges here.
              </p>
            )}
          </ModuleSummary>
        </div>
      </section>

      {myStartups.length > 0 && (
        <section className="mb-14">
          <h2 className="font-display text-xl mb-4">Your startups</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {myStartups.map((s) => (
              <StartupCard key={s._id} startup={s} />
            ))}
          </div>
        </section>
      )}

      {!loading && myJobs.length > 0 && (
        <section className="mb-14">
          <h2 className="font-display text-xl mb-4">Jobs you've posted</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {myJobs.map((j) => (
              <JobCard key={j._id} job={j} />
            ))}
          </div>
        </section>
      )}

      {!loading && myFundingRequests.length > 0 && (
        <section className="mb-14">
          <h2 className="font-display text-xl mb-4">Your funding requests</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {myFundingRequests.map((r) => (
              <FundingRequestCard key={r._id} request={r} />
            ))}
          </div>
        </section>
      )}

      {!loading && savedStartups.length > 0 && (
        <section className="mb-14">
          <h2 className="font-display text-xl mb-4">Saved startups</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {savedStartups.map((s) => (
              <StartupCard key={s._id} startup={s} />
            ))}
          </div>
        </section>
      )}

      {!loading && savedJobs.length > 0 && (
        <section className="mb-14">
          <h2 className="font-display text-xl mb-4">Saved jobs</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {savedJobs.map((j) => (
              <JobCard key={j._id} job={j} />
            ))}
          </div>
        </section>
      )}

      <Link to={`/users/${user?._id}`} className="text-gold hover:text-gold2 text-sm">
        Edit your public profile →
      </Link>
    </div>
  );
};

export default Dashboard;
