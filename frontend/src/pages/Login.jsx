import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(form.email, form.password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-5 py-20">
      <p className="ledger-index text-xs uppercase tracking-[0.3em] mb-3">Access</p>
      <h1 className="font-display text-3xl mb-8">Log in to StartupHub</h1>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div>
          <label className="text-sm text-muted block mb-1">Email</label>
          <input
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full bg-surface card-hairline rounded-card px-4 py-3 outline-none focus:border-gold"
            placeholder="asha@demo.dev"
          />
        </div>
        <div>
          <label className="text-sm text-muted block mb-1">Password</label>
          <input
            type="password"
            required
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="w-full bg-surface card-hairline rounded-card px-4 py-3 outline-none focus:border-gold"
            placeholder="••••••••"
          />
        </div>

        {error && <p className="text-rose text-sm">{error}</p>}

        <button
          disabled={loading}
          className="mt-2 px-6 py-3 rounded-card bg-gold text-ink font-medium hover:bg-gold2 transition-colors disabled:opacity-60"
        >
          {loading ? 'Logging in…' : 'Log in'}
        </button>
      </form>

      <p className="text-sm text-muted mt-6">
        Don't have an account?{' '}
        <Link to="/register" className="text-gold hover:text-gold2">
          Create one
        </Link>
      </p>

      <p className="text-xs text-muted mt-8 font-mono card-hairline rounded-card p-3 bg-surface">
        Demo login (after seeding): asha@demo.dev / password123
      </p>
    </div>
  );
};

export default Login;
