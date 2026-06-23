import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GitBranch, Plus, ChevronDown, LogOut, User, LayoutDashboard, Menu, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getInitials, stringToColor } from '../../utils/helpers';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const dropRef = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (dropRef.current && !dropRef.current.contains(e.target)) setDropdownOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-50 bg-canvas-inset border-b border-border-default">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14">

          {/* Logo */}
          <Link to={user ? '/dashboard' : '/'} className="flex items-center gap-2 text-fg-default hover:no-underline">
            <GitBranch className="w-6 h-6 text-accent-fg" />
            <span className="font-bold text-lg tracking-tight">GitClone</span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-2">
            {user ? (
              <>
                {/* New Repo Button */}
                <Link to="/new" className="btn-secondary btn-sm">
                  <Plus className="w-3.5 h-3.5" />
                  New
                </Link>

                {/* User Dropdown */}
                <div className="relative" ref={dropRef}>
                  <button
                    onClick={() => setDropdownOpen((v) => !v)}
                    className="flex items-center gap-1.5 px-2 py-1 rounded-md hover:bg-canvas-subtle transition-colors"
                  >
                    <Avatar username={user.username} size={24} />
                    <span className="text-sm text-fg-default">{user.username}</span>
                    <ChevronDown className="w-3.5 h-3.5 text-fg-muted" />
                  </button>

                  {dropdownOpen && (
                    <div className="absolute right-0 mt-1 w-52 card shadow-xl py-1 z-50">
                      <div className="px-4 py-2 border-b border-border-muted">
                        <p className="text-xs text-fg-muted">Signed in as</p>
                        <p className="text-sm font-semibold text-fg-default truncate">{user.username}</p>
                      </div>
                      <DropItem to="/dashboard" icon={<LayoutDashboard className="w-4 h-4" />} label="Dashboard" onClick={() => setDropdownOpen(false)} />
                      <DropItem to={`/${user.username}`} icon={<User className="w-4 h-4" />} label="Your repos" onClick={() => setDropdownOpen(false)} />
                      <div className="border-t border-border-muted mt-1 pt-1">
                        <button
                          onClick={handleLogout}
                          className="w-full flex items-center gap-2 px-4 py-1.5 text-sm text-danger-fg hover:bg-danger-muted transition-colors"
                        >
                          <LogOut className="w-4 h-4" />
                          Sign out
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <Link to="/login"    className="btn-ghost btn-sm">Sign in</Link>
                <Link to="/register" className="btn-primary btn-sm">Sign up</Link>
              </>
            )}
          </div>

          {/* Mobile hamburger */}
          <button className="md:hidden btn-ghost p-1.5" onClick={() => setMobileOpen((v) => !v)}>
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-border-default bg-canvas-subtle px-4 py-3 space-y-2">
          {user ? (
            <>
              <div className="flex items-center gap-2 pb-2 border-b border-border-muted">
                <Avatar username={user.username} size={28} />
                <span className="text-sm font-medium">{user.username}</span>
              </div>
              <MobileLink to="/dashboard" onClick={() => setMobileOpen(false)}>Dashboard</MobileLink>
              <MobileLink to="/new" onClick={() => setMobileOpen(false)}>New repository</MobileLink>
              <button
                onClick={() => { handleLogout(); setMobileOpen(false); }}
                className="w-full text-left text-sm text-danger-fg py-1.5"
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <MobileLink to="/login"    onClick={() => setMobileOpen(false)}>Sign in</MobileLink>
              <MobileLink to="/register" onClick={() => setMobileOpen(false)}>Sign up</MobileLink>
            </>
          )}
        </div>
      )}
    </header>
  );
}

/* Avatar component */
export const Avatar = ({ username = '', size = 32, className = '' }) => {
  const bg = stringToColor(username);
  const initials = getInitials(username);
  return (
    <div
      className={`rounded-full flex items-center justify-center text-white font-bold flex-shrink-0 ${className}`}
      style={{ width: size, height: size, backgroundColor: bg, fontSize: size * 0.4 }}
    >
      {initials}
    </div>
  );
};

const DropItem = ({ to, icon, label, onClick }) => (
  <Link
    to={to}
    onClick={onClick}
    className="flex items-center gap-2 px-4 py-1.5 text-sm text-fg-default hover:bg-canvas-subtle transition-colors hover:no-underline"
  >
    {icon} {label}
  </Link>
);

const MobileLink = ({ to, onClick, children }) => (
  <Link to={to} onClick={onClick} className="block text-sm text-fg-default py-1.5 hover:no-underline">
    {children}
  </Link>
);
