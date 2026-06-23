import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, BookOpen, Search } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useRepos } from '../hooks/useData';
import RepoCard from '../components/repo/RepoCard';
import { EmptyState, RepoCardSkeleton, Pagination, Alert } from '../components/common';

export default function DashboardPage() {
  const { user } = useAuth();
  const [page, setPage]     = useState(1);
  const [search, setSearch] = useState('');

  const { repos, total, pages, loading, error } = useRepos({ page, limit: 12 });

  // Client-side filter by search term
  const filtered = repos.filter(r =>
    !search || r.name.toLowerCase().includes(search.toLowerCase()) ||
    r.description?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-fg-default">Dashboard</h1>
          <p className="text-fg-muted text-sm mt-0.5">
            Welcome back, <span className="text-fg-default font-medium">{user?.username}</span> · {total} repositories
          </p>
        </div>
        <Link to="/new" className="btn-primary self-start sm:self-auto">
          <Plus className="w-4 h-4" />
          New repository
        </Link>
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-fg-muted" />
        <input
          type="search"
          placeholder="Find a repository…"
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="input pl-9"
        />
      </div>

      <Alert type="error" message={error} className="mb-4" />

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <RepoCardSkeleton key={i} />)}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title={search ? 'No matching repositories' : 'No repositories yet'}
          description={search ? 'Try a different search term.' : 'Create your first repository to get started.'}
          action={
            !search && (
              <Link to="/new" className="btn-primary">
                <Plus className="w-4 h-4" />
                Create repository
              </Link>
            )
          }
        />
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filtered.map(repo => <RepoCard key={repo._id} repo={repo} />)}
          </div>
          <Pagination page={page} pages={pages} onChange={setPage} />
        </>
      )}
    </div>
  );
}
