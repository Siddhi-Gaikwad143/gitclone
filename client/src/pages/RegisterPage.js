import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GitBranch, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Alert } from '../components/common';
import { getErrorMessage } from '../utils/helpers';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm]       = useState({ username: '', email: '', password: '' });
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw]   = useState(false);

  const handleChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password.length < 6) { setError('Password must be at least 6 characters.'); return; }
    setLoading(true);
    try {
      await register(form.username, form.email, form.password);
      navigate('/dashboard');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-56px)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-2">
            <GitBranch className="w-8 h-8 text-accent-fg" />
            <span className="text-2xl font-bold">GitClone</span>
          </div>
          <p className="text-fg-muted text-sm">Create your free account</p>
        </div>

        <div className="card p-6">
          <Alert type="error" message={error} onDismiss={() => setError('')} className="mb-4" />

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Username</label>
              <input
                type="text" name="username" autoComplete="username" required
                value={form.username} onChange={handleChange}
                className="input" placeholder="octocat"
                pattern="^[a-zA-Z0-9_-]+$" minLength={3} maxLength={30}
              />
              <p className="text-xs text-fg-subtle mt-1">Letters, numbers, - and _ only.</p>
            </div>

            <div>
              <label className="label">Email address</label>
              <input
                type="email" name="email" autoComplete="email" required
                value={form.email} onChange={handleChange}
                className="input" placeholder="you@example.com"
              />
            </div>

            <div>
              <label className="label">Password</label>
              <div className="relative">
                <input
                  type={showPw ? 'text' : 'password'} name="password"
                  autoComplete="new-password" required minLength={6}
                  value={form.password} onChange={handleChange}
                  className="input pr-10" placeholder="Min. 6 characters"
                />
                <button
                  type="button" onClick={() => setShowPw(v => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-fg-muted hover:text-fg-default"
                >
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full justify-center">
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border border-white/30 border-t-white rounded-full animate-spin" />
                  Creating account…
                </span>
              ) : 'Create account'}
            </button>
          </form>
        </div>

        <p className="text-center text-sm text-fg-muted mt-4">
          Already have an account?{' '}
          <Link to="/login" className="text-accent-fg hover:underline font-medium">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
