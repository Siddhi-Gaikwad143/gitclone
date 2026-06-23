import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, GitCommit, Send, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import FileEditor from '../components/repo/FileEditor';
import { Alert, PageLoader } from '../components/common';
import { getErrorMessage } from '../utils/helpers';
import api from '../utils/api';

export default function NewCommitPage() {
  const { owner, repo: repoName } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [repo, setRepo]             = useState(null);
  const [repoLoading, setRepoLoading] = useState(true);
  const [files, setFiles]           = useState([]);
  const [deletedPaths, setDeletedPaths] = useState([]);
  const [message, setMessage]       = useState('');
  const [loading, setLoading]       = useState(false);
  const [error, setError]           = useState('');

  // Load current repo + existing files as starting point
  useEffect(() => {
    const load = async () => {
      try {
        const repoRes = await api.get(`/repos/${owner}/${repoName}`);
        setRepo(repoRes.data.repo);

        // Pre-load existing files if HEAD commit exists
        if (repoRes.data.repo.headCommit) {
          const treeRes = await api.get(`/files/${repoRes.data.repo._id}/tree`);
          if (!treeRes.data.isEmpty) {
            // Flatten file tree to load all files
            const flatFiles = flattenTree(treeRes.data.tree);
            const fileContents = await Promise.all(
              flatFiles.map(async (f) => {
                try {
                  const r = await api.get(`/files/${repoRes.data.repo._id}/content/${f.path}`);
                  return { path: f.path, content: r.data.content, isNew: false };
                } catch {
                  return { path: f.path, content: '', isNew: false };
                }
              })
            );
            setFiles(fileContents);
          }
        }
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setRepoLoading(false);
      }
    };
    load();
  }, [owner, repoName]);

  const flattenTree = (nodes, result = []) => {
    for (const node of nodes) {
      if (node.type === 'blob') result.push(node);
      else if (node.children) flattenTree(node.children, result);
    }
    return result;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!message.trim()) { setError('Commit message is required.'); return; }
    if (files.length === 0) { setError('Add at least one file.'); return; }

    const invalidFile = files.find(f => !f.path?.trim());
    if (invalidFile) { setError('All files must have a valid path.'); return; }

    setLoading(true);
    setError('');
    try {
      await api.post(`/commits/${repo._id}`, {
        message: message.trim(),
        files: files.map(f => ({ path: f.path.trim(), content: f.content })),
        deletedPaths,
      });
      navigate(`/${owner}/${repoName}`);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  if (repoLoading) return <PageLoader />;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <Link to={`/${owner}/${repoName}`} className="btn-ghost btn-sm p-1">
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <div className="text-xs text-fg-muted mb-0.5">
            <Link to={`/${owner}`} className="hover:underline">{owner}</Link>
            {' / '}
            <Link to={`/${owner}/${repoName}`} className="hover:underline">{repoName}</Link>
          </div>
          <h1 className="text-xl font-bold text-fg-default flex items-center gap-2">
            <GitCommit className="w-5 h-5 text-accent-fg" />
            {repo?.headCommit ? 'New Commit' : 'Initial Commit'}
          </h1>
        </div>
      </div>

      <Alert type="error" message={error} onDismiss={() => setError('')} className="mb-4" />

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6">
          {/* Files panel */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-fg-default">
                Files <span className="text-fg-muted font-normal">({files.length})</span>
              </h2>
              {files.length > 0 && (
                <button
                  type="button"
                  onClick={() => { setFiles([]); setDeletedPaths([]); }}
                  className="btn-ghost btn-sm text-danger-fg"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Clear all
                </button>
              )}
            </div>
            <FileEditor files={files} onChange={setFiles} />
          </div>

          {/* Commit message + submit */}
          <div className="lg:sticky lg:top-20 self-start space-y-4">
            <div className="card p-4 space-y-4">
              <h2 className="text-sm font-semibold text-fg-default border-b border-border-muted pb-2">
                Commit changes
              </h2>

              <div>
                <label className="label">Commit message <span className="text-danger-fg">*</span></label>
                <input
                  type="text"
                  value={message}
                  onChange={e => setMessage(e.target.value)}
                  placeholder="Add a descriptive commit message"
                  className="input"
                  maxLength={500}
                />
              </div>

              <div>
                <label className="label">Extended description <span className="text-fg-subtle text-xs">(optional)</span></label>
                <textarea
                  className="input resize-none"
                  rows={3}
                  placeholder="Add an optional extended description…"
                />
              </div>

              <div className="text-xs text-fg-muted border border-border-muted rounded p-3 bg-canvas-inset">
                <p className="font-medium text-fg-default mb-1">Committing as</p>
                <p>{user?.username} ({user?.email})</p>
                <p className="mt-1">Branch: <span className="font-mono">{repo?.defaultBranch || 'main'}</span></p>
              </div>

              <button
                type="submit"
                disabled={loading || !message.trim() || files.length === 0}
                className="btn-primary w-full justify-center"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <span className="w-4 h-4 border border-white/30 border-t-white rounded-full animate-spin" />
                    Committing…
                  </span>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    Commit {files.length} file{files.length !== 1 ? 's' : ''}
                  </>
                )}
              </button>
            </div>

            {/* Help text */}
            <div className="text-xs text-fg-muted space-y-1 px-1">
              <p>💡 <strong>Tip:</strong> Drag and drop files into the editor area to upload them.</p>
              <p>📁 Use paths like <code className="bg-canvas-subtle px-1 rounded">src/index.js</code> to organise files into folders.</p>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
