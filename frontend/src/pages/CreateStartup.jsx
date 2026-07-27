import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';

const stages = ['idea', 'pre-seed', 'seed', 'series-a', 'series-b', 'series-c+'];
const remotePolicies = ['remote', 'hybrid', 'onsite'];

const CreateStartup = () => {
  const navigate = useNavigate();
  const { refreshUser } = useAuth();
  const [form, setForm] = useState({
    name: '',
    tagline: '',
    description: '',
    industry: '',
    stage: 'seed',
    location: '',
    remotePolicy: 'hybrid',
    foundedYear: '',
    teamSize: '',
    website: '',
    hiring: false,
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (field) => (e) =>
    setForm({ ...form, [field]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const payload = {
        ...form,
        industry: form.industry.split(',').map((s) => s.trim()).filter(Boolean),
        foundedYear: form.foundedYear ? Number(form.foundedYear) : undefined,
        teamSize: form.teamSize ? Number(form.teamSize) : undefined,
      };
      const { data } = await api.post('/startups', payload);
      await refreshUser();
      navigate(`/startups/${data.startup._id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not create startup');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto px-5 py-14">
      <p className="ledger-index text-xs uppercase tracking-[0.3em] mb-3">New listing</p>
      <h1 className="font-display text-3xl mb-8">List your startup</h1>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Field label="Startup name">
          <input required value={form.name} onChange={handleChange('name')} className="input" />
        </Field>
        <Field label="Tagline">
          <input required value={form.tagline} onChange={handleChange('tagline')} className="input" />
        </Field>
        <Field label="Description">
          <textarea rows={4} value={form.description} onChange={handleChange('description')} className="input" />
        </Field>
        <Field label="Industries (comma separated)">
          <input
            value={form.industry}
            onChange={handleChange('industry')}
            placeholder="Fintech, AI, Developer Tools"
            className="input"
          />
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Stage">
            <select value={form.stage} onChange={handleChange('stage')} className="input">
              {stages.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Remote policy">
            <select value={form.remotePolicy} onChange={handleChange('remotePolicy')} className="input">
              {remotePolicies.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Location">
            <input value={form.location} onChange={handleChange('location')} className="input" />
          </Field>
          <Field label="Founded year">
            <input type="number" value={form.foundedYear} onChange={handleChange('foundedYear')} className="input" />
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Team size">
            <input type="number" value={form.teamSize} onChange={handleChange('teamSize')} className="input" />
          </Field>
          <Field label="Website">
            <input value={form.website} onChange={handleChange('website')} className="input" />
          </Field>
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={form.hiring} onChange={handleChange('hiring')} />
          Currently hiring
        </label>

        {error && <p className="text-rose text-sm">{error}</p>}

        <button
          disabled={loading}
          className="mt-2 px-6 py-3 rounded-card bg-gold text-ink font-medium hover:bg-gold2 transition-colors disabled:opacity-60"
        >
          {loading ? 'Creating…' : 'Create startup'}
        </button>
      </form>

      <style>{`.input { width: 100%; background: #16211C; border: 1px solid rgba(147,163,153,0.18); border-radius: 10px; padding: 0.75rem 1rem; outline: none; color: #EDEAE0; } .input:focus { border-color: #C9A227; }`}</style>
    </div>
  );
};

const Field = ({ label, children }) => (
  <div>
    <label className="text-sm text-muted block mb-1">{label}</label>
    {children}
  </div>
);

export default CreateStartup;
