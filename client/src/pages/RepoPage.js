import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  GitCommit, Star, Lock, Globe, Plus, Trash2, Clock,
  BookOpen, AlertCircle, Code
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useRepo } from '../hooks/useData';
import { useFileTree } from '../hooks/useData';
import FileTree from '../components/repo/FileTree';
import CodeViewer from '../components/repo/CodeViewer';
import { PageLoader, Alert, EmptyState, ConfirmModal, PrivacyBadge } from '../components/common';
import { Avatar } from '../components/layout/Navbar';
import { timeAgo, shortHash, getErrorMessage } from '../utils/helpers';
import api from '../utils/api';

export default function RepoPage() {
  const { owner, repo: repoName } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const { repo, setRepo, loading, error } = useRepo(owner, repoName);
  const { tree, isEmpty, loading: treeLoading } = useFileTree(repo?._id);

  const [selectedFile, setSelectedFile]   = useState(null);
  const [fileContent, setFileContent]     = useState('');
  const [fileLoading, setFileLoading]     = useState(false);
  const [fileError, setFileError]         = useState('');
  const [starred, setStarred]             = useState(false);
  const [showDelete, setShowDelete]       = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const isOwner = user && repo && user._id === (typeof repo.owner === 'object' ? repo.owner._id : repo.owner);

  // Load file content when a file is clicked
  const handleFileClick = async (node) => {
    setSelectedFile(node);
    setFileContent('');
    setFileError('');
    setFileLoading(true);
    try {
      const { data } = await api.get(`/files/${repo._id}/content/${node.path}`);
      setFileContent(data.content);
    } catch (err) {
      setFileError(getErrorMessage(err));
    } finally {
      setFileLoading(false);
    }
  };

  // Star toggle
  const handleStar = async () => {
    if (!user) { navigate('/login'); return; }
    try {
      const { data } = await api.post(`/repos/${repo._id}/star`);
      setStarred(data.starred);
      setRepo(r => ({ ...r, stars: { length: data.starCount } }));
    } catch {}
  };

  // Delete repo
  const handleDelete = async () => {
    setActionLoading(true);
    try {
      await api.delete(`/repos/${repo._id}`);
      navigate('/dashboard');
    } catch (err) {
      alert(getErrorMessage(err));
    } finally {
      setActionLoading(false);
      setShowDelete(false);
    }
  };

  if (loading) return <PageLoader />;
  if (error)   return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <Alert type="error" message={error} />
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
      {/* Repo Header */}
      <div className="mb-6">
        <div className="flex flex-wrap items-start gap-3 mb-3">
          <div className="flex items-center gap-2 min-w-0">
            <BookOpen className="w-5 h-5 text-accent-fg flex-shrink-0" />
            <span className="text-lg font-semibold">
              <Link to={`/${owner}`} className="text-accent-fg hover:underline">{owner}</Link>
              <span className="text-fg-muted mx-1">/</span>
              <span className="text-fg-default">{repo.name}</span>
            </span>
            <PrivacyBadge isPrivate={repo.isPrivate} />
          </div>

          <div className="flex items-center gap-2 ml-auto">
            {/* Star */}
            <button onClick={handleStar} className="btn-secondary btn-sm gap-1.5">
              <Star className={`w-3.5 h-3.5 ${starred ? 'fill-yellow-400 text-yellow-400' : ''}`} />
              Star
              <span className="bg-border-muted px-1.5 py-0 rounded-full text-xs">
                {repo.stars?.length || 0}
              </span>
            </button>

            {/* Owner actions */}
            {isOwner && (
              <>
                <Link to={`/${owner}/${repoName}/new-commit`} className="btn-primary btn-sm">
                  <Plus className="w-3.5 h-3.5" /> Commit files
                </Link>
                <button onClick={() => setShowDelete(true)} className="btn-danger btn-sm">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </>
            )}
          </div>
        </div>

        {repo.description && (
          <p className="text-fg-muted text-sm mb-3">{repo.description}</p>
        )}

        {/* Stats row */}
        <div className="flex flex-wrap items-center gap-4 text-sm text-fg-muted border-t border-border-muted pt-3">
          <Link to={`/${owner}/${repoName}/commits`} className="flex items-center gap-1.5 hover:text-accent-fg transition-colors">
            <GitCommit className="w-4 h-4" />
            <span>{repo.commitCount || 0} commits</span>
          </Link>

          {repo.headCommit && (
            <span className="flex items-center gap-1.5">
              <Clock className="w-4 h-4" />
              Last commit {timeAgo(repo.headCommit.createdAt || repo.updatedAt)}
            </span>
          )}

          <span className="flex items-center gap-1.5 ml-auto">
            {repo.isPrivate ? <Lock className="w-3.5 h-3.5" /> : <Globe className="w-3.5 h-3.5" />}
            {repo.isPrivate ? 'Private' : 'Public'}
          </span>
        </div>
      </div>

      {/* Latest commit bar */}
      {repo.headCommit && (
        <div className="flex items-center gap-3 p-3 card mb-4 text-sm">
          <Avatar username={typeof repo.headCommit.author === 'object' ? repo.headCommit.author?.username : owner} size={22} />
          <Link
            to={`/${owner}/${repoName}/commit/${repo.headCommit.hash}`}
            className="text-fg-default hover:text-accent-fg hover:underline flex-1 truncate"
          >
            {repo.headCommit.message}
          </Link>
          <span className="font-mono text-xs text-accent-fg bg-accent-muted px-2 py-0.5 rounded">
            {shortHash(repo.headCommit.hash)}
          </span>
          <span className="text-fg-subtle text-xs whitespace-nowrap">
            {timeAgo(repo.headCommit.createdAt || repo.updatedAt)}
          </span>
        </div>
      )}

      {/* Main content: File Tree + Code Viewer */}
      {isEmpty ? (
        <EmptyState
          icon={Code}
          title="This repository is empty"
          description="Get started by creating your first commit."
          action={
            isOwner && (
              <Link to={`/${owner}/${repoName}/new-commit`} className="btn-primary">
                <Plus className="w-4 h-4" /> Create first commit
              </Link>
            )
          }
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-4">
          {/* File Explorer */}
          <div className="card overflow-hidden">
            <div className="px-3 py-2 border-b border-border-muted bg-canvas-subtle">
              <span className="text-xs font-semibold text-fg-muted uppercase tracking-wide">Files</span>
            </div>
            <FileTree
              tree={tree}
              onFileClick={handleFileClick}
              selectedPath={selectedFile?.path}
              loading={treeLoading}
            />
          </div>

          {/* Code Viewer */}
          <div>
            {selectedFile ? (
              <>
                {fileError && <Alert type="error" message={fileError} className="mb-3" />}
                <CodeViewer
                  content={fileContent}
                  filePath={selectedFile.path}
                  mimeType={selectedFile.mimeType}
                  loading={fileLoading}
                />
              </>
            ) : (
              <div className="card h-full flex items-center justify-center py-16 text-center px-4">
                <div>
                  <Code className="w-10 h-10 text-fg-subtle mx-auto mb-3" />
                  <p className="text-fg-muted text-sm">Select a file to view its contents</p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Delete Confirm Modal */}
      <ConfirmModal
        isOpen={showDelete}
        title="Delete repository"
        message={`Are you sure you want to delete "${repoName}"? This action cannot be undone. All commits and files will be permanently deleted.`}
        onConfirm={handleDelete}
        onCancel={() => setShowDelete(false)}
        danger
      />
    </div>
  );
}
