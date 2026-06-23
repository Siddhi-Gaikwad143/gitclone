import React from 'react';
import { Link } from 'react-router-dom';
import { GitBranch, Home, Search } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="min-h-[calc(100vh-56px)] flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="text-8xl font-black text-border-default mb-4 select-none">404</div>
        <GitBranch className="w-12 h-12 text-accent-fg mx-auto mb-4" />
        <h1 className="text-2xl font-bold text-fg-default mb-2">Page not found</h1>
        <p className="text-fg-muted mb-8">
          The page you're looking for doesn't exist or has been moved.
          It might be a private repository you don't have access to.
        </p>
        <div className="flex items-center justify-center gap-3">
          <Link to="/" className="btn-primary">
            <Home className="w-4 h-4" /> Go home
          </Link>
          <Link to="/dashboard" className="btn-secondary">
            Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
