import React, { useEffect, useState } from 'react';
import api from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import MatchCard from '../components/MatchCard.jsx';

const Matches = () => {
  const { user } = useAuth();
  const [suggestions, setSuggestions] = useState([]);
  const [connections, setConnections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [connectingId, setConnectingId] = useState(null);
  const [selectedStartup, setSelectedStartup] = useState(null);

  const isInvestor = Boolean(user?.investorProfile);
  const startups = user?.startups || [];

  useEffect(() => {
    if (!user) return;
    if (startups.length > 0) {
      setSelectedStartup(startups[0]._id || startups[0]);
    }
  }, [user]); // eslint-disable-line react-hooks/exhaustive-deps

  const load = async () => {
    setLoading(true);
    try {
      const { data: myMatches } = await api.get('/matches/me');
      setConnections(myMatches.data);

      if (isInvestor) {
        const { data } = await api.get(`/matches/investor/${user.investorProfile}`);
        setSuggestions(data.data);
      } else if (selectedStartup) {
        const { data } = await api.get(`/matches/startup/${selectedStartup}`);
        setSuggestions(data.data);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user && (isInvestor || selectedStartup)) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, selectedStartup]);

  const handleConnect = async (investor, startupId) => {
    const key = investor._id;
    setConnectingId(key);
    try {
      await api.post('/matches/connect', { startupId, investorId: investor._id });
      await load();
    } finally {
      setConnectingId(null);
    }
  };

  const handleConnectAsInvestor = async (startup) => {
    setConnectingId(startup._id);
    try {
      await api.post('/matches/connect', { startupId: startup._id, investorId: user.investorProfile });
      await load();
    } finally {
      setConnectingId(null);
    }
  };

  const handleRespond = async (matchId, status) => {
    await api.put(`/matches/${matchId}/status`, { status });
    await load();
  };

  if (!user) return null;

  return (
    <div className="max-w-6xl mx-auto px-5 py-14">
      <p className="ledger-index text-xs uppercase tracking-[0.3em] mb-2">Deal flow</p>
      <h1 className="font-display text-3xl mb-10">Investor matches</h1>

      {!isInvestor && startups.length === 0 && (
        <p className="text-muted">
          List a startup or create an investor profile to see personalized matches.
        </p>
      )}

      {!isInvestor && startups.length > 1 && (
        <div className="mb-8">
          <label className="text-sm text-muted block mb-1">Matching for startup</label>
          <select
            value={selectedStartup || ''}
            onChange={(e) => setSelectedStartup(e.target.value)}
            className="bg-surface card-hairline rounded-card px-4 py-2.5 text-paper outline-none focus:border-gold"
          >
            {startups.map((s) => (
              <option key={s._id || s} value={s._id || s}>
                {s.name || s}
              </option>
            ))}
          </select>
        </div>
      )}

      {loading ? (
        <p className="text-muted">Loading…</p>
      ) : (
        <>
          <section className="mb-14">
            <h2 className="font-display text-xl mb-4">Suggested for you</h2>
            {suggestions.length === 0 ? (
              <p className="text-muted text-sm">No strong matches yet — try broadening your industries or stage.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {suggestions.map((m) =>
                  isInvestor ? (
                    <MatchCard
                      key={m.startup._id}
                      perspective="investor"
                      match={{ startup: m.startup, score: m.score, reasons: m.reasons }}
                      connecting={connectingId === m.startup._id}
                      onConnect={() => handleConnectAsInvestor(m.startup)}
                    />
                  ) : (
                    <MatchCard
                      key={m.investor._id}
                      perspective="founder"
                      match={{ investor: m.investor, score: m.score, reasons: m.reasons }}
                      connecting={connectingId === m.investor._id}
                      onConnect={() => handleConnect(m.investor, selectedStartup)}
                    />
                  )
                )}
              </div>
            )}
          </section>

          <section>
            <h2 className="font-display text-xl mb-4">Your connections</h2>
            {connections.length === 0 ? (
              <p className="text-muted text-sm">No connection requests yet.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {connections.map((m) => (
                  <MatchCard
                    key={m._id}
                    perspective={isInvestor ? 'investor' : 'founder'}
                    match={m}
                    onRespond={(status) => handleRespond(m._id, status)}
                  />
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
};

export default Matches;
