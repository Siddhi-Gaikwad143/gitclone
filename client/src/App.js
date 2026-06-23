import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

// Pages
import LoginPage       from './pages/LoginPage';
import RegisterPage    from './pages/RegisterPage';
import DashboardPage   from './pages/DashboardPage';
import CreateRepoPage  from './pages/CreateRepoPage';
import RepoPage        from './pages/RepoPage';
import CommitHistoryPage from './pages/CommitHistoryPage';
import CommitDetailPage  from './pages/CommitDetailPage';
import NewCommitPage   from './pages/NewCommitPage';
import NotFoundPage    from './pages/NotFoundPage';

// Layout
import Navbar from './components/layout/Navbar';

/* Route guard — redirects to /login if not authenticated */
const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen bg-canvas-default flex items-center justify-center"><Spinner /></div>;
  return user ? children : <Navigate to="/login" replace />;
};

/* Redirect authenticated users away from auth pages */
const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return null;
  return user ? <Navigate to="/dashboard" replace /> : children;
};

const Spinner = () => (
  <div className="w-8 h-8 border-2 border-border-default border-t-accent-fg rounded-full animate-spin" />
);

const AppRoutes = () => (
  <div className="min-h-screen bg-canvas-default">
    <Navbar />
    <Routes>
      {/* Public */}
      <Route path="/"        element={<Navigate to="/dashboard" replace />} />
      <Route path="/login"   element={<PublicRoute><LoginPage /></PublicRoute>} />
      <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />

      {/* Protected */}
      <Route path="/dashboard" element={<PrivateRoute><DashboardPage /></PrivateRoute>} />
      <Route path="/new"       element={<PrivateRoute><CreateRepoPage /></PrivateRoute>} />

      {/* Repo routes (accessible without login for public repos) */}
      <Route path="/:owner/:repo"                    element={<RepoPage />} />
      <Route path="/:owner/:repo/commits"            element={<CommitHistoryPage />} />
      <Route path="/:owner/:repo/commit/:hash"       element={<CommitDetailPage />} />
      <Route path="/:owner/:repo/new-commit"         element={<PrivateRoute><NewCommitPage /></PrivateRoute>} />

      {/* 404 */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  </div>
);

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
