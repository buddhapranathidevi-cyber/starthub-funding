import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';

const stages = ['idea', 'pre-seed', 'seed', 'series-a', 'series-b', 'series-c+'];

const CreateFundingRequest = () => {
  const navigate = useNavigate();
  const { user, refreshUser } = useAuth();
  const [myStartups, setMyStartups] = useState([]);
  const [form, setForm] = useState({
    startup: '',
    title: '',
    stage: 'seed',
    amountRequested: '',
    minCheckSize: '',
    equityOffered: '',
    useOfFunds: '',
    pitchSummary: '',
    industry: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user?.startups?.length) {
      setMyStartups(user.startups);
      setForm((f) => ({ ...f, startup: user.startups[0]._id || user.startups[0] }));
    }
  }, [user]);

  const handleChange = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.startup) {
      setError('You need a startup listed before opening a funding request.');
      return;
    }
    setLoading(true);
    try {
      const payload = {
        ...form,
        industry: form.industry.split(',').map((s) => s.trim()).filter(Boolean),
        amountRequested: Number(form.amountRequested),
        minCheckSize: form.minCheckSize ? Number(form.minCheckSize) : undefined,
        equityOffered: form.equityOffered ? Number(form.equityOffered) : undefined,
      };
      const { data } = await api.post('/funding-requests', payload);
      await refreshUser();
      navigate(`/funding-requests/${data.fundingRequest._id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not open funding request');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto px-5 py-14">
      <p className="ledger-index text-xs uppercase tracking-[0.3em] mb-3">Fundraising</p>
      <h1 className="font-display text-3xl mb-8">Open a funding request</h1>

      {myStartups.length === 0 && (
        <p className="text-muted text-sm mb-6 card-hairline rounded-card p-4 bg-surface">
          You don't have a startup listed yet. Create one first, then come back to open a funding request for it.
        </p>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div>
          <label className="text-sm text-muted block mb-1">Startup</label>
          <select value={form.startup} onChange={handleChange('startup')} className="input">
            {myStartups.map((s) => (
              <option key={s._id || s} value={s._id || s}>
                {s.name || s}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-sm text-muted block mb-1">Title</label>
          <input
            required
            value={form.title}
            onChange={handleChange('title')}
            placeholder="Seed round to scale go-to-market"
            className="input"
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-sm text-muted block mb-1">Stage</label>
            <select value={form.stage} onChange={handleChange('stage')} className="input">
              {stages.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-sm text-muted block mb-1">Amount requested ($)</label>
            <input
              required
              type="number"
              value={form.amountRequested}
              onChange={handleChange('amountRequested')}
              className="input"
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-sm text-muted block mb-1">Min check size ($)</label>
            <input type="number" value={form.minCheckSize} onChange={handleChange('minCheckSize')} className="input" />
          </div>
          <div>
            <label className="text-sm text-muted block mb-1">Equity offered (%)</label>
            <input type="number" value={form.equityOffered} onChange={handleChange('equityOffered')} className="input" />
          </div>
        </div>
        <div>
          <label className="text-sm text-muted block mb-1">Industry / tags (comma separated)</label>
          <input
            value={form.industry}
            onChange={handleChange('industry')}
            placeholder="Fintech, AI"
            className="input"
          />
        </div>
        <div>
          <label className="text-sm text-muted block mb-1">Pitch summary</label>
          <textarea rows={4} value={form.pitchSummary} onChange={handleChange('pitchSummary')} className="input" />
        </div>
        <div>
          <label className="text-sm text-muted block mb-1">Use of funds</label>
          <textarea rows={4} value={form.useOfFunds} onChange={handleChange('useOfFunds')} className="input" />
        </div>

        {error && <p className="text-rose text-sm">{error}</p>}

        <button
          disabled={loading}
          className="mt-2 px-6 py-3 rounded-card bg-gold text-ink font-medium hover:bg-gold2 transition-colors disabled:opacity-60"
        >
          {loading ? 'Publishing…' : 'Open funding request'}
        </button>
      </form>

      <style>{`.input { width: 100%; background: #16211C; border: 1px solid rgba(147,163,153,0.18); border-radius: 10px; padding: 0.75rem 1rem; outline: none; color: #EDEAE0; } .input:focus { border-color: #C9A227; }`}</style>
    </div>
  );
};

export default CreateFundingRequest;
