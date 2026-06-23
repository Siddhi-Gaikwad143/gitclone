import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Lock, Globe, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { getErrorMessage } from '../utils/helpers';
import { Alert } from '../components/common';

export default function CreateRepoPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: '', description: '', isPrivate: false });
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);
  const [nameError, setNameError] = useState('');

  const validateName = (val) => {
    if (!val) { setNameError('Name is required.'); return false; }
    if (!/^[a-zA-Z0-9_.-]+$/.test(val)) {
      setNameError('Name can only contain letters, numbers, dots, dashes, and underscores.');
      return false;
    }
    setNameError('');
    return true;
  };

  const handleNameChange = (e) => {
    const val = e.target.value;
    setForm(f => ({ ...f, name: val }));
    if (val) validateName(val);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateName(form.name)) return;
    setError('');
    setLoading(true);
    try {
      const { data } = await api.post('/repos', form);
      navigate(`/${user.username}/${data.repo.name}`);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <div className="flex items-center gap-3 mb-8">
        <BookOpen className="w-7 h-7 text-accent-fg" />
        <h1 className="text-2xl font-bold text-fg-default">Create a new repository</h1>
      </div>

      <Alert type="error" message={error} onDismiss={() => setError('')} className="mb-6" />

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Owner / Name */}
        <div>
          <label className="label">Repository name <span className="text-danger-fg">*</span></label>
          <div className="flex items-center gap-2">
            <span className="input w-auto bg-canvas-subtle text-fg-muted cursor-default px-3 py-2 rounded-md border border-border-default text-sm whitespace-nowrap">
              {user?.username} /
            </span>
            <input
              type="text" required
              value={form.name} onChange={handleNameChange}
              className={`input flex-1 ${nameError ? 'border-danger-fg focus:ring-danger-fg' : ''}`}
              placeholder="my-awesome-project"
            />
          </div>
          {nameError && (
            <p className="flex items-center gap-1 text-xs text-danger-fg mt-1">
              <AlertCircle className="w-3 h-3" /> {nameError}
            </p>
          )}
          <p className="text-xs text-fg-muted mt-1">
            Great repository names are short and memorable.
          </p>
        </div>

        {/* Description */}
        <div>
          <label className="label">
            Description <span className="text-fg-subtle text-xs">(optional)</span>
          </label>
          <input
            type="text"
            value={form.description}
            onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
            className="input"
            placeholder="A short description of your repository"
            maxLength={500}
          />
        </div>

        <hr className="border-border-default" />

        {/* Visibility */}
        <div className="space-y-3">
          <label className="label mb-0">Visibility</label>

          <label className={`flex items-start gap-3 p-4 rounded-lg border-2 cursor-pointer transition-colors ${
            !form.isPrivate ? 'border-accent-fg bg-accent-muted/20' : 'border-border-default hover:border-fg-subtle'
          }`}>
            <input
              type="radio" name="visibility" checked={!form.isPrivate}
              onChange={() => setForm(f => ({ ...f, isPrivate: false }))}
              className="mt-0.5 accent-blue-500"
            />
            <div>
              <div className="flex items-center gap-2 font-medium text-fg-default">
                <Globe className="w-4 h-4 text-success-fg" /> Public
              </div>
              <p className="text-xs text-fg-muted mt-0.5">
                Anyone on the internet can see this repository.
              </p>
            </div>
          </label>

          <label className={`flex items-start gap-3 p-4 rounded-lg border-2 cursor-pointer transition-colors ${
            form.isPrivate ? 'border-accent-fg bg-accent-muted/20' : 'border-border-default hover:border-fg-subtle'
          }`}>
            <input
              type="radio" name="visibility" checked={form.isPrivate}
              onChange={() => setForm(f => ({ ...f, isPrivate: true }))}
              className="mt-0.5 accent-blue-500"
            />
            <div>
              <div className="flex items-center gap-2 font-medium text-fg-default">
                <Lock className="w-4 h-4 text-fg-muted" /> Private
              </div>
              <p className="text-xs text-fg-muted mt-0.5">
                Only you can see and commit to this repository.
              </p>
            </div>
          </label>
        </div>

        <hr className="border-border-default" />

        <button type="submit" disabled={loading || !!nameError} className="btn-primary btn-lg">
          {loading ? (
            <span className="flex items-center gap-2">
              <span className="w-4 h-4 border border-white/30 border-t-white rounded-full animate-spin" />
              Creating…
            </span>
          ) : 'Create repository'}
        </button>
      </form>
    </div>
  );
}
