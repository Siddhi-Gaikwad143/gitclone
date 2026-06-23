import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { GitCommit, ArrowLeft, RotateCcw } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useRepo, useCommits } from '../hooks/useData';
import CommitItem from '../components/repo/CommitItem';
import { PageLoader, Alert, EmptyState, Pagination, ConfirmModal } from '../components/common';
import api from '../utils/api';
import { getErrorMessage } from '../utils/helpers';

export default function CommitHistoryPage() {
  const { owner, repo: repoName } = useParams();
  const { user } = useAuth();

  const { repo, loading: repoLoading } = useRepo(owner, repoName);
  const [page, setPage] = useState(1);
  const { commits, total, pages, loading, error, refetch } = useCommits(repo?._id, page);

  const [restoreHash, setRestoreHash]   = useState(null);
  const [restoring, setRestoring]       = useState(false);
  const [restoreError, setRestoreError] = useState('');
  const [restoreSuccess, setRestoreSuccess] = useState('');

  const isOwner = user && repo && user._id === (typeof repo.owner === 'object' ? repo.owner._id : repo.owner);

  const handleRestore = async () => {
    setRestoring(true);
    setRestoreError('');
    try {
      await api.post(`/commits/${repo._id}/restore/${restoreHash}`);
      setRestoreSuccess(`Repository restored to commit ${restoreHash.slice(0, 7)} successfully.`);
      setRestoreHash(null);
      refetch();
    } catch (err) {
      setRestoreError(getErrorMessage(err));
    } finally {
      setRestoring(false);
    }
  };

  if (repoLoading) return <PageLoader />;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <Link to={`/${owner}/${repoName}`} className="btn-ghost btn-sm p-1">
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <div className="flex items-center gap-2 text-sm text-fg-muted mb-0.5">
            <Link to={`/${owner}`} className="hover:underline">{owner}</Link>
            <span>/</span>
            <Link to={`/${owner}/${repoName}`} className="hover:underline">{repoName}</Link>
          </div>
          <h1 className="flex items-center gap-2 text-xl font-bold text-fg-default">
            <GitCommit className="w-5 h-5 text-accent-fg" />
            Commits
            <span className="text-sm font-normal text-fg-muted">({total})</span>
          </h1>
        </div>
      </div>

      <Alert type="error"   message={error || restoreError} className="mb-4" />
      <Alert type="success" message={restoreSuccess} onDismiss={() => setRestoreSuccess('')} className="mb-4" />

      {loading ? (
        <div className="card divide-y divide-border-muted animate-pulse">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="p-4 flex gap-3">
              <div className="w-7 h-7 rounded-full bg-border-muted flex-shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-border-muted rounded w-3/4" />
                <div className="h-3 bg-border-muted rounded w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : commits.length === 0 ? (
        <EmptyState icon={GitCommit} title="No commits yet" description="Make your first commit to see history here." />
      ) : (
        <div className="card divide-y divide-border-muted">
          {commits.map(commit => (
            <CommitItem
              key={commit._id}
              commit={commit}
              repoOwner={owner}
              repoName={repoName}
              showRestore={isOwner && commits[0]?._id !== commit._id}
              onRestore={(hash) => setRestoreHash(hash)}
            />
          ))}
        </div>
      )}

      <Pagination page={page} pages={pages} onChange={setPage} />

      {/* Restore Confirm */}
      <ConfirmModal
        isOpen={!!restoreHash}
        title="Restore to this commit?"
        message={`This will create a new commit restoring the repository to the state at ${restoreHash?.slice(0, 7)}. Your current files will not be lost — they remain in history.`}
        onConfirm={handleRestore}
        onCancel={() => setRestoreHash(null)}
      />
    </div>
  );
}
