import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';

const employmentTypes = ['full-time', 'part-time', 'contract', 'internship'];
const remotePolicies = ['remote', 'hybrid', 'onsite'];

const PostJob = () => {
  const navigate = useNavigate();
  const { user, refreshUser } = useAuth();
  const [myStartups, setMyStartups] = useState([]);
  const [form, setForm] = useState({
    startup: '',
    title: '',
    description: '',
    location: '',
    remotePolicy: 'hybrid',
    employmentType: 'full-time',
    salaryMin: '',
    salaryMax: '',
    tags: '',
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
      setError('You need a startup listed before you can post a job. List one first.');
      return;
    }
    setLoading(true);
    try {
      const payload = {
        ...form,
        tags: form.tags.split(',').map((s) => s.trim()).filter(Boolean),
        salaryMin: form.salaryMin ? Number(form.salaryMin) : undefined,
        salaryMax: form.salaryMax ? Number(form.salaryMax) : undefined,
      };
      const { data } = await api.post('/jobs', payload);
      await refreshUser();
      navigate(`/jobs/${data.job._id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not post job');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto px-5 py-14">
      <p className="ledger-index text-xs uppercase tracking-[0.3em] mb-3">Hiring</p>
      <h1 className="font-display text-3xl mb-8">Post a job</h1>

      {myStartups.length === 0 && (
        <p className="text-muted text-sm mb-6 card-hairline rounded-card p-4 bg-surface">
          You don't have a startup listed yet. Create one first, then come back to post roles for it.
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
          <label className="text-sm text-muted block mb-1">Job title</label>
          <input required value={form.title} onChange={handleChange('title')} className="input" />
        </div>
        <div>
          <label className="text-sm text-muted block mb-1">Description</label>
          <textarea rows={5} value={form.description} onChange={handleChange('description')} className="input" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-sm text-muted block mb-1">Employment type</label>
            <select value={form.employmentType} onChange={handleChange('employmentType')} className="input">
              {employmentTypes.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-sm text-muted block mb-1">Location policy</label>
            <select value={form.remotePolicy} onChange={handleChange('remotePolicy')} className="input">
              {remotePolicies.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label className="text-sm text-muted block mb-1">Location</label>
          <input value={form.location} onChange={handleChange('location')} className="input" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-sm text-muted block mb-1">Salary min ($)</label>
            <input type="number" value={form.salaryMin} onChange={handleChange('salaryMin')} className="input" />
          </div>
          <div>
            <label className="text-sm text-muted block mb-1">Salary max ($)</label>
            <input type="number" value={form.salaryMax} onChange={handleChange('salaryMax')} className="input" />
          </div>
        </div>
        <div>
          <label className="text-sm text-muted block mb-1">Tags / skills (comma separated)</label>
          <input value={form.tags} onChange={handleChange('tags')} placeholder="React, Node.js" className="input" />
        </div>

        {error && <p className="text-rose text-sm">{error}</p>}

        <button
          disabled={loading}
          className="mt-2 px-6 py-3 rounded-card bg-gold text-ink font-medium hover:bg-gold2 transition-colors disabled:opacity-60"
        >
          {loading ? 'Posting…' : 'Post job'}
        </button>
      </form>

      <style>{`.input { width: 100%; background: #16211C; border: 1px solid rgba(147,163,153,0.18); border-radius: 10px; padding: 0.75rem 1rem; outline: none; color: #EDEAE0; } .input:focus { border-color: #C9A227; }`}</style>
    </div>
  );
};

export default PostJob;
