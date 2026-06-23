import React from 'react';
import { Link } from 'react-router-dom';
import { GitCommit, Star, Lock, Globe, Clock } from 'lucide-react';
import { timeAgo, shortHash } from '../../utils/helpers';

export default function RepoCard({ repo, showOwner = false }) {
  const { owner, name, description, isPrivate, stars, headCommit, commitCount, updatedAt } = repo;
  const ownerName = typeof owner === 'object' ? owner.username : owner;

  return (
    <div className="card p-4 hover:border-fg-subtle transition-colors group">
      {/* Header */}
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex items-center gap-2 min-w-0">
          {isPrivate
            ? <Lock className="w-4 h-4 text-fg-subtle flex-shrink-0" />
            : <Globe className="w-4 h-4 text-fg-subtle flex-shrink-0" />
          }
          <Link
            to={`/${ownerName}/${name}`}
            className="font-semibold text-accent-fg hover:underline truncate text-sm"
          >
            {showOwner ? `${ownerName}/` : ''}{name}
          </Link>
          <span className={`badge-default text-xs flex-shrink-0`}>
            {isPrivate ? 'Private' : 'Public'}
          </span>
        </div>

        {/* Star count */}
        <div className="flex items-center gap-1 text-xs text-fg-muted flex-shrink-0">
          <Star className="w-3.5 h-3.5" />
          {stars?.length || 0}
        </div>
      </div>

      {/* Description */}
      {description && (
        <p className="text-sm text-fg-muted mb-3 line-clamp-2">{description}</p>
      )}

      {/* Footer */}
      <div className="flex items-center gap-4 text-xs text-fg-subtle mt-auto">
        {commitCount > 0 && (
          <span className="flex items-center gap-1">
            <GitCommit className="w-3.5 h-3.5" />
            {commitCount} commit{commitCount !== 1 ? 's' : ''}
          </span>
        )}

        {headCommit && (
          <span className="flex items-center gap-1 font-mono">
            <GitCommit className="w-3.5 h-3.5" />
            {shortHash(headCommit.hash)}
          </span>
        )}

        <span className="flex items-center gap-1 ml-auto">
          <Clock className="w-3.5 h-3.5" />
          {timeAgo(updatedAt)}
        </span>
      </div>
    </div>
  );
}
