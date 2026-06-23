import React, { useState } from 'react';
import { Plus, Minus, Equal } from 'lucide-react';

export default function DiffViewer({ diff = [], oldContent = '', newContent = '', filePath = '' }) {
  const [mode, setMode] = useState('split'); // 'split' | 'unified'

  const added   = diff.filter(l => l.type === 'added').length;
  const removed = diff.filter(l => l.type === 'removed').length;

  return (
    <div className="border border-border-default rounded-md overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2 bg-canvas-subtle border-b border-border-default">
        <div className="flex items-center gap-3">
          <span className="font-mono text-xs text-fg-muted">{filePath}</span>
          <span className="text-xs text-success-fg flex items-center gap-0.5">
            <Plus className="w-3 h-3" />+{added}
          </span>
          <span className="text-xs text-danger-fg flex items-center gap-0.5">
            <Minus className="w-3 h-3" />-{removed}
          </span>
        </div>
        <div className="flex rounded border border-border-default overflow-hidden">
          {['unified', 'split'].map(m => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`px-3 py-1 text-xs capitalize transition-colors ${
                mode === m ? 'bg-accent-muted text-accent-fg' : 'text-fg-muted hover:bg-canvas-subtle'
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      {/* Diff Content */}
      <div className="overflow-auto max-h-[60vh] bg-canvas-inset text-sm font-mono">
        {mode === 'unified' ? (
          <UnifiedDiff diff={diff} />
        ) : (
          <SplitDiff diff={diff} />
        )}
      </div>
    </div>
  );
}

/* Unified diff view */
const UnifiedDiff = ({ diff }) => (
  <table className="w-full border-collapse">
    <tbody>
      {diff.map((line, i) => {
        const bg = line.type === 'added' ? 'bg-green-900/25' : line.type === 'removed' ? 'bg-red-900/25' : '';
        const text = line.type === 'added' ? 'text-success-fg' : line.type === 'removed' ? 'text-danger-fg' : 'text-fg-muted';
        const prefix = line.type === 'added' ? '+' : line.type === 'removed' ? '-' : ' ';
        return (
          <tr key={i} className={`${bg} group`}>
            <td className={`select-none w-10 text-right pr-3 pl-2 py-0 text-xs border-r border-border-muted ${text}`}>
              {line.oldLine ?? ''}
            </td>
            <td className={`select-none w-10 text-right pr-3 py-0 text-xs border-r border-border-muted ${text}`}>
              {line.newLine ?? ''}
            </td>
            <td className={`select-none w-5 text-center py-0 text-xs ${text}`}>{prefix}</td>
            <td className={`pl-3 pr-4 py-0 whitespace-pre leading-6 ${line.type === 'added' ? 'text-green-200' : line.type === 'removed' ? 'text-red-200' : 'text-fg-default'}`}>
              {line.content || ' '}
            </td>
          </tr>
        );
      })}
    </tbody>
  </table>
);

/* Split diff view */
const SplitDiff = ({ diff }) => {
  // Pair removed/added lines
  const leftLines  = diff.filter(l => l.type !== 'added');
  const rightLines = diff.filter(l => l.type !== 'removed');
  const maxLen = Math.max(leftLines.length, rightLines.length);

  return (
    <div className="grid grid-cols-2 divide-x divide-border-muted">
      {/* Left (old) */}
      <table className="w-full border-collapse">
        <tbody>
          {leftLines.map((line, i) => {
            const isRemoved = line.type === 'removed';
            return (
              <tr key={i} className={isRemoved ? 'bg-red-900/25' : ''}>
                <td className="select-none w-10 text-right pr-2 pl-2 py-0 text-xs text-fg-subtle border-r border-border-muted">{line.oldLine ?? ''}</td>
                <td className={`pl-3 pr-2 py-0 whitespace-pre leading-6 text-xs ${isRemoved ? 'text-red-200' : 'text-fg-default'}`}>
                  {line.content || ' '}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {/* Right (new) */}
      <table className="w-full border-collapse">
        <tbody>
          {rightLines.map((line, i) => {
            const isAdded = line.type === 'added';
            return (
              <tr key={i} className={isAdded ? 'bg-green-900/25' : ''}>
                <td className="select-none w-10 text-right pr-2 pl-2 py-0 text-xs text-fg-subtle border-r border-border-muted">{line.newLine ?? ''}</td>
                <td className={`pl-3 pr-2 py-0 whitespace-pre leading-6 text-xs ${isAdded ? 'text-green-200' : 'text-fg-default'}`}>
                  {line.content || ' '}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};
