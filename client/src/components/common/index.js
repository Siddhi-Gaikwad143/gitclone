import React from 'react';
import { AlertCircle, CheckCircle, Info, XCircle, ChevronLeft, ChevronRight, FolderOpen } from 'lucide-react';

/* ─── Spinner ───────────────────────────────────────────────────── */
export const Spinner = ({ size = 'md', className = '' }) => {
  const sizes = { sm: 'w-4 h-4 border', md: 'w-7 h-7 border-2', lg: 'w-10 h-10 border-2' };
  return (
    <div className={`${sizes[size]} border-border-default border-t-accent-fg rounded-full animate-spin ${className}`} />
  );
};

export const PageLoader = () => (
  <div className="flex items-center justify-center py-24">
    <Spinner size="lg" />
  </div>
);

/* ─── Alert ─────────────────────────────────────────────────────── */
const alertStyles = {
  error:   { wrap: 'bg-danger-muted border-danger-emphasis/40 text-danger-fg',   Icon: XCircle },
  success: { wrap: 'bg-success-muted border-success-emphasis/40 text-success-fg', Icon: CheckCircle },
  info:    { wrap: 'bg-accent-muted border-accent-emphasis/40 text-accent-fg',   Icon: Info },
  warning: { wrap: 'bg-attention-muted border-attention-emphasis/40 text-attention-fg', Icon: AlertCircle },
};

export const Alert = ({ type = 'info', message, onDismiss, className = '' }) => {
  if (!message) return null;
  const { wrap, Icon } = alertStyles[type] || alertStyles.info;
  return (
    <div className={`flex items-start gap-3 p-3.5 rounded-md border text-sm ${wrap} ${className}`}>
      <Icon className="w-4 h-4 mt-0.5 flex-shrink-0" />
      <span className="flex-1">{message}</span>
      {onDismiss && (
        <button onClick={onDismiss} className="opacity-60 hover:opacity-100 ml-2">
          <XCircle className="w-4 h-4" />
        </button>
      )}
    </div>
  );
};

/* ─── EmptyState ────────────────────────────────────────────────── */
export const EmptyState = ({ icon: Icon = FolderOpen, title, description, action }) => (
  <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
    <div className="w-14 h-14 rounded-full bg-canvas-subtle border border-border-default flex items-center justify-center mb-4">
      <Icon className="w-7 h-7 text-fg-subtle" />
    </div>
    <h3 className="text-base font-semibold text-fg-default mb-1">{title}</h3>
    {description && <p className="text-sm text-fg-muted max-w-sm mb-4">{description}</p>}
    {action}
  </div>
);

/* ─── Pagination ────────────────────────────────────────────────── */
export const Pagination = ({ page, pages, onChange }) => {
  if (pages <= 1) return null;
  return (
    <div className="flex items-center justify-center gap-2 py-4">
      <button
        onClick={() => onChange(page - 1)}
        disabled={page === 1}
        className="btn-secondary btn-sm disabled:opacity-40"
      >
        <ChevronLeft className="w-3.5 h-3.5" />
        Prev
      </button>
      <span className="text-sm text-fg-muted px-2">
        Page {page} of {pages}
      </span>
      <button
        onClick={() => onChange(page + 1)}
        disabled={page === pages}
        className="btn-secondary btn-sm disabled:opacity-40"
      >
        Next
        <ChevronRight className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};

/* ─── Skeleton ──────────────────────────────────────────────────── */
export const Skeleton = ({ className = '' }) => (
  <div className={`skeleton ${className}`} />
);

export const RepoCardSkeleton = () => (
  <div className="card p-4 space-y-3">
    <div className="flex items-center gap-2">
      <Skeleton className="w-4 h-4 rounded" />
      <Skeleton className="w-32 h-4 rounded" />
      <Skeleton className="w-14 h-4 rounded-full ml-1" />
    </div>
    <Skeleton className="w-full h-3 rounded" />
    <Skeleton className="w-3/4 h-3 rounded" />
    <div className="flex gap-4">
      <Skeleton className="w-16 h-3 rounded" />
      <Skeleton className="w-20 h-3 rounded" />
    </div>
  </div>
);

/* ─── ConfirmModal ──────────────────────────────────────────────── */
export const ConfirmModal = ({ isOpen, title, message, onConfirm, onCancel, danger = false }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onCancel} />
      <div className="relative card p-6 w-full max-w-md shadow-2xl">
        <h3 className="text-base font-semibold text-fg-default mb-2">{title}</h3>
        <p className="text-sm text-fg-muted mb-6">{message}</p>
        <div className="flex justify-end gap-2">
          <button onClick={onCancel} className="btn-secondary">Cancel</button>
          <button onClick={onConfirm} className={danger ? 'btn-danger' : 'btn-primary'}>
            Confirm
          </button>
        </div>
      </div>
    </div>
  );
};

/* ─── Badge ─────────────────────────────────────────────────────── */
export const PrivacyBadge = ({ isPrivate }) => (
  <span className={isPrivate ? 'badge-default' : 'badge-green'}>
    {isPrivate ? '🔒 Private' : '🌍 Public'}
  </span>
);
