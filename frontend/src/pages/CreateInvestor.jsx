import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';

const types = ['angel', 'vc-firm', 'accelerator', 'corporate-vc', 'family-office'];
const stages = ['idea', 'pre-seed', 'seed', 'series-a', 'series-b', 'series-c+'];

const CreateInvestor = () => {
  const navigate = useNavigate();
  const { refreshUser } = useAuth();
  const [form, setForm] = useState({
    firmName: '',
    type: 'vc-firm',
    description: '',
    website: '',
    location: '',
    checkSizeMin: '',
    checkSizeMax: '',
    preferredStages: [],
    industries: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const toggleStage = (stage) => {
    setForm((f) => ({
      ...f,
      preferredStages: f.preferredStages.includes(stage)
        ? f.preferredStages.filter((s) => s !== stage)
        : [...f.preferredStages, stage],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const payload = {
        ...form,
        industries: form.industries.split(',').map((s) => s.trim()).filter(Boolean),
        checkSizeMin: form.checkSizeMin ? Number(form.checkSizeMin) : undefined,
        checkSizeMax: form.checkSizeMax ? Number(form.checkSizeMax) : undefined,
      };
      const { data } = await api.post('/investors', payload);
      await refreshUser();
      navigate(`/investors/${data.investor._id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not create investor profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto px-5 py-14">
      <p className="ledger-index text-xs uppercase tracking-[0.3em] mb-3">New profile</p>
      <h1 className="font-display text-3xl mb-8">Create an investor profile</h1>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div>
          <label className="text-sm text-muted block mb-1">Firm / fund name</label>
          <input
            required
            value={form.firmName}
            onChange={(e) => setForm({ ...form, firmName: e.target.value })}
            className="input"
          />
        </div>
        <div>
          <label className="text-sm text-muted block mb-1">Investor type</label>
          <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="input">
            {types.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-sm text-muted block mb-1">Investment thesis</label>
          <textarea
            rows={4}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="input"
          />
        </div>
        <div>
          <label className="text-sm text-muted block mb-1">Industries (comma separated)</label>
          <input
            value={form.industries}
            onChange={(e) => setForm({ ...form, industries: e.target.value })}
            placeholder="Fintech, Climate Tech"
            className="input"
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-sm text-muted block mb-1">Min check size ($)</label>
            <input
              type="number"
              value={form.checkSizeMin}
              onChange={(e) => setForm({ ...form, checkSizeMin: e.target.value })}
              className="input"
            />
          </div>
          <div>
            <label className="text-sm text-muted block mb-1">Max check size ($)</label>
            <input
              type="number"
              value={form.checkSizeMax}
              onChange={(e) => setForm({ ...form, checkSizeMax: e.target.value })}
              className="input"
            />
          </div>
        </div>
        <div>
          <label className="text-sm text-muted block mb-2">Preferred stages</label>
          <div className="flex flex-wrap gap-2">
            {stages.map((s) => (
              <button
                type="button"
                key={s}
                onClick={() => toggleStage(s)}
                className={`text-xs px-3 py-1.5 rounded-full card-hairline transition-colors ${
                  form.preferredStages.includes(s) ? 'bg-gold text-ink border-gold' : 'bg-surface'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="text-sm text-muted block mb-1">Location</label>
          <input
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            className="input"
          />
        </div>

        {error && <p className="text-rose text-sm">{error}</p>}

        <button
          disabled={loading}
          className="mt-2 px-6 py-3 rounded-card bg-gold text-ink font-medium hover:bg-gold2 transition-colors disabled:opacity-60"
        >
          {loading ? 'Creating…' : 'Create profile'}
        </button>
      </form>

      <style>{`.input { width: 100%; background: #16211C; border: 1px solid rgba(147,163,153,0.18); border-radius: 10px; padding: 0.75rem 1rem; outline: none; color: #EDEAE0; } .input:focus { border-color: #C9A227; }`}</style>
    </div>
  );
};

export default CreateInvestor;
