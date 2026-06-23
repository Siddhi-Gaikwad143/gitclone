import React from 'react';
import { Link } from 'react-router-dom';
import { GitCommit, Plus, Minus, FileEdit } from 'lucide-react';
import { Avatar } from '../layout/Navbar';
import { timeAgo, shortHash } from '../../utils/helpers';

export default function CommitItem({ commit, repoOwner, repoName, showRestore, onRestore }) {
  const { hash, message, author, stats, createdAt } = commit;
  const authorName = typeof author === 'object' ? author.username : author;

  return (
    <div className="flex items-start gap-3 p-4 border-b border-border-muted last:border-0 hover:bg-canvas-subtle/50 group transition-colors">
      {/* Avatar */}
      <Avatar username={authorName} size={28} className="mt-0.5 flex-shrink-0" />

      <div className="flex-1 min-w-0">
        {/* Message */}
        <Link
          to={`/${repoOwner}/${repoName}/commit/${hash}`}
          className="text-sm font-medium text-fg-default hover:text-accent-fg hover:underline line-clamp-1 block"
        >
          {message}
        </Link>

        {/* Meta */}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1">
          <span className="text-xs text-fg-muted">
            <span className="font-medium text-fg-default">{authorName}</span> committed {timeAgo(createdAt)}
          </span>

          {/* Stats */}
          {stats && (
            <div className="flex items-center gap-2 text-xs">
              {stats.added > 0 && (
                <span className="flex items-center gap-0.5 text-success-fg">
                  <Plus className="w-3 h-3" />{stats.added}
                </span>
              )}
              {stats.modified > 0 && (
                <span className="flex items-center gap-0.5 text-attention-fg">
                  <FileEdit className="w-3 h-3" />{stats.modified}
                </span>
              )}
              {stats.deleted > 0 && (
                <span className="flex items-center gap-0.5 text-danger-fg">
                  <Minus className="w-3 h-3" />{stats.deleted}
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Hash + actions */}
      <div className="flex items-center gap-2 flex-shrink-0">
        <Link
          to={`/${repoOwner}/${repoName}/commit/${hash}`}
          className="font-mono text-xs text-accent-fg hover:underline bg-accent-muted px-2 py-0.5 rounded"
        >
          {shortHash(hash)}
        </Link>
        {showRestore && (
          <button
            onClick={() => onRestore(hash)}
            className="btn-secondary btn-sm opacity-0 group-hover:opacity-100 transition-opacity text-xs"
          >
            Restore
          </button>
        )}
      </div>
    </div>
  );
}
