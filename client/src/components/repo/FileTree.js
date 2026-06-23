import React, { useState } from 'react';
import { Folder, FolderOpen, FileText, ChevronRight, ChevronDown } from 'lucide-react';

/* File icon by extension */
const fileIconColor = (name = '') => {
  const ext = name.split('.').pop()?.toLowerCase();
  const colors = {
    js: 'text-yellow-400', jsx: 'text-yellow-400',
    ts: 'text-blue-400', tsx: 'text-blue-400',
    json: 'text-yellow-300',
    css: 'text-pink-400', html: 'text-orange-400',
    md: 'text-purple-400', py: 'text-green-400',
    sh: 'text-gray-400', yml: 'text-red-400', yaml: 'text-red-400',
  };
  return colors[ext] || 'text-fg-muted';
};

/* A single tree node */
const TreeNode = ({ node, depth = 0, onFileClick, selectedPath }) => {
  const [open, setOpen] = useState(depth < 2); // auto-open top 2 levels
  const isDir = node.type === 'tree';
  const isSelected = !isDir && node.path === selectedPath;
  const indent = depth * 12;

  if (isDir) {
    return (
      <div>
        <button
          onClick={() => setOpen((v) => !v)}
          className="w-full flex items-center gap-1.5 px-2 py-1 text-sm text-fg-default hover:bg-canvas-subtle rounded transition-colors group"
          style={{ paddingLeft: `${8 + indent}px` }}
        >
          {open
            ? <ChevronDown className="w-3.5 h-3.5 text-fg-subtle flex-shrink-0" />
            : <ChevronRight className="w-3.5 h-3.5 text-fg-subtle flex-shrink-0" />
          }
          {open
            ? <FolderOpen className="w-4 h-4 text-accent-fg flex-shrink-0" />
            : <Folder className="w-4 h-4 text-accent-fg flex-shrink-0" />
          }
          <span className="truncate font-medium">{node.name}</span>
        </button>
        {open && node.children?.map((child) => (
          <TreeNode
            key={child.path}
            node={child}
            depth={depth + 1}
            onFileClick={onFileClick}
            selectedPath={selectedPath}
          />
        ))}
      </div>
    );
  }

  // File node
  return (
    <button
      onClick={() => onFileClick(node)}
      className={`w-full flex items-center gap-1.5 px-2 py-1 text-sm rounded transition-colors group
        ${isSelected
          ? 'bg-accent-muted text-accent-fg'
          : 'text-fg-default hover:bg-canvas-subtle'}`}
      style={{ paddingLeft: `${8 + indent + 14}px` }}
    >
      <FileText className={`w-4 h-4 flex-shrink-0 ${fileIconColor(node.name)}`} />
      <span className="truncate">{node.name}</span>
      {node.size > 0 && (
        <span className="ml-auto text-xs text-fg-subtle opacity-0 group-hover:opacity-100 transition-opacity">
          {node.size < 1024 ? `${node.size}B` : `${(node.size / 1024).toFixed(1)}K`}
        </span>
      )}
    </button>
  );
};

export default function FileTree({ tree = [], onFileClick, selectedPath, loading }) {
  if (loading) {
    return (
      <div className="p-3 space-y-1.5">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="skeleton h-6 rounded" style={{ width: `${50 + i * 8}%`, marginLeft: i % 3 === 0 ? 0 : 12 }} />
        ))}
      </div>
    );
  }

  if (!tree.length) {
    return <p className="p-4 text-sm text-fg-muted text-center">No files yet.</p>;
  }

  return (
    <div className="py-1">
      {tree.map((node) => (
        <TreeNode
          key={node.path}
          node={node}
          depth={0}
          onFileClick={onFileClick}
          selectedPath={selectedPath}
        />
      ))}
    </div>
  );
}
