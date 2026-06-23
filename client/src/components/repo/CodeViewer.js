import React, { useState } from 'react';
import { Copy, Check, FileText } from 'lucide-react';
import { mimeToLanguage } from '../../utils/helpers';

export default function CodeViewer({ content = '', filePath = '', mimeType = 'text/plain', loading }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const lines = content.split('\n');

  if (loading) {
    return (
      <div className="animate-pulse space-y-2 p-4">
        {[...Array(8)].map((_, i) => (
          <div key={i} className="h-4 bg-border-muted rounded" style={{ width: `${40 + Math.random() * 50}%` }} />
        ))}
      </div>
    );
  }

  return (
    <div className="border border-border-default rounded-md overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2 bg-canvas-subtle border-b border-border-default">
        <div className="flex items-center gap-2 text-sm text-fg-muted">
          <FileText className="w-4 h-4" />
          <span className="font-mono text-xs">{filePath}</span>
          <span className="badge-default">{mimeToLanguage(mimeType)}</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-fg-subtle">{lines.length} lines</span>
          <button onClick={handleCopy} className="btn-ghost btn-sm gap-1.5">
            {copied ? <Check className="w-3.5 h-3.5 text-success-fg" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
      </div>

      {/* Code */}
      <div className="overflow-auto max-h-[70vh] bg-canvas-inset">
        <table className="w-full border-collapse text-sm font-mono">
          <tbody>
            {lines.map((line, i) => (
              <tr key={i} className="hover:bg-canvas-subtle/50 group">
                <td className="select-none text-right pr-4 pl-4 py-0 text-fg-subtle text-xs w-12 border-r border-border-muted sticky left-0 bg-canvas-inset group-hover:bg-canvas-subtle/50">
                  {i + 1}
                </td>
                <td className="pl-4 pr-4 py-0 whitespace-pre text-fg-default leading-6">
                  {line || ' '}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
