import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, GitCommit, FileText, Plus, Minus, FileEdit, ChevronDown, ChevronRight } from 'lucide-react';
import { Avatar } from '../components/layout/Navbar';
import DiffViewer from '../components/repo/DiffViewer';
import { PageLoader, Alert } from '../components/common';
import { timeAgo, shortHash, getErrorMessage, formatDate } from '../utils/helpers';
import api from '../utils/api';

export default function CommitDetailPage() {
  const { owner, repo: repoName, hash } = useParams();

  const [commit, setCommit]   = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');

  // Which file's diff is expanded
  const [expandedDiffs, setExpandedDiffs] = useState({});
  const [diffs, setDiffs] = useState({});
  const [diffLoading, setDiffLoading] = useState({});

  // Load commit details
  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        // Get repo ID first
        const repoRes = await api.get(`/repos/${owner}/${repoName}`);
        const repoId  = repoRes.data.repo._id;
        const commitRes = await api.get(`/commits/${repoId}/${hash}`);
        setCommit(commitRes.data.commit);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [owner, repoName, hash]);

  const toggleDiff = async (filePath) => {
    const key = filePath;
    setExpandedDiffs(prev => ({ ...prev, [key]: !prev[key] }));

    if (!diffs[key] && !diffLoading[key]) {
      setDiffLoading(prev => ({ ...prev, [key]: true }));
      try {
        const repoRes = await api.get(`/repos/${owner}/${repoName}`);
        const repoId  = repoRes.data.repo._id;
        const { data } = await api.get(`/commits/${repoId}/${hash}/diff/${filePath}`);
        setDiffs(prev => ({ ...prev, [key]: data }));
      } catch (err) {
        console.error('Diff error:', err);
      } finally {
        setDiffLoading(prev => ({ ...prev, [key]: false }));
      }
    }
  };

  if (loading) return <PageLoader />;
  if (error)   return <div className="max-w-4xl mx-auto px-4 py-12"><Alert type="error" message={error} /></div>;
  if (!commit) return null;

  const authorName = typeof commit.author === 'object' ? commit.author.username : commit.author;
  const changedFiles = commit.fileList?.filter(f => f.changeType !== 'unchanged') || [];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      {/* Back */}
      <Link to={`/${owner}/${repoName}/commits`} className="inline-flex items-center gap-1.5 text-sm text-fg-muted hover:text-fg-default mb-6 hover:no-underline">
        <ArrowLeft className="w-4 h-4" /> Back to commits
      </Link>

      {/* Commit info card */}
      <div className="card p-5 mb-6">
        <h1 className="text-xl font-semibold text-fg-default mb-4 leading-snug">{commit.message}</h1>

        <div className="flex flex-wrap items-center gap-4 text-sm">
          <div className="flex items-center gap-2">
            <Avatar username={authorName} size={24} />
            <span className="font-medium text-fg-default">{authorName}</span>
            <span className="text-fg-muted">committed {timeAgo(commit.createdAt)}</span>
          </div>

          <div className="ml-auto flex items-center gap-3 text-xs text-fg-muted">
            <span>
              Full hash: <span className="font-mono text-fg-default">{commit.hash}</span>
            </span>
            {commit.parent && (
              <span>
                Parent: <span className="font-mono text-accent-fg">{shortHash(commit.parent.hash)}</span>
              </span>
            )}
            <span>{formatDate(commit.createdAt)}</span>
          </div>
        </div>

        {/* Stats */}
        <div className="flex items-center gap-4 mt-4 pt-4 border-t border-border-muted text-sm">
          <span className="flex items-center gap-1.5 text-fg-muted">
            <FileText className="w-4 h-4" />
            {commit.stats?.total || 0} files
          </span>
          {commit.stats?.added > 0 && (
            <span className="flex items-center gap-1 text-success-fg">
              <Plus className="w-3.5 h-3.5" />{commit.stats.added} added
            </span>
          )}
          {commit.stats?.modified > 0 && (
            <span className="flex items-center gap-1 text-attention-fg">
              <FileEdit className="w-3.5 h-3.5" />{commit.stats.modified} modified
            </span>
          )}
          {commit.stats?.deleted > 0 && (
            <span className="flex items-center gap-1 text-danger-fg">
              <Minus className="w-3.5 h-3.5" />{commit.stats.deleted} deleted
            </span>
          )}
        </div>
      </div>

      {/* Changed files */}
      {changedFiles.length === 0 ? (
        <p className="text-fg-muted text-sm text-center py-8">No changes in this commit.</p>
      ) : (
        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-fg-muted uppercase tracking-wide">
            Changed files ({changedFiles.length})
          </h2>
          {changedFiles.map((file) => {
            const isExpanded = expandedDiffs[file.path];
            const diffData   = diffs[file.path];
            const isLoading  = diffLoading[file.path];

            const changeColor = {
              added: 'text-success-fg',
              modified: 'text-attention-fg',
              deleted: 'text-danger-fg',
            }[file.changeType] || 'text-fg-muted';

            return (
              <div key={file.path} className="border border-border-default rounded-lg overflow-hidden">
                <button
                  onClick={() => toggleDiff(file.path)}
                  className="w-full flex items-center gap-3 px-4 py-3 bg-canvas-subtle hover:bg-canvas-subtle/80 text-left transition-colors"
                >
                  {isExpanded
                    ? <ChevronDown className="w-4 h-4 text-fg-muted flex-shrink-0" />
                    : <ChevronRight className="w-4 h-4 text-fg-muted flex-shrink-0" />
                  }
                  <FileText className="w-4 h-4 text-fg-muted flex-shrink-0" />
                  <span className="font-mono text-sm text-fg-default flex-1 text-left">{file.path}</span>
                  <span className={`text-xs font-medium capitalize ${changeColor}`}>{file.changeType}</span>
                </button>

                {isExpanded && (
                  <div>
                    {isLoading ? (
                      <div className="p-6 text-center text-sm text-fg-muted">
                        <span className="inline-block w-4 h-4 border border-border-default border-t-accent-fg rounded-full animate-spin mr-2" />
                        Loading diff…
                      </div>
                    ) : diffData ? (
                      <DiffViewer
                        diff={diffData.diff}
                        oldContent={diffData.oldContent}
                        newContent={diffData.newContent}
                        filePath={file.path}
                      />
                    ) : (
                      <p className="p-4 text-sm text-fg-muted">Could not load diff.</p>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
