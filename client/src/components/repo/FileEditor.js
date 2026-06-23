import React, { useState, useCallback } from 'react';
import { Plus, FileText, Upload, X, Folder, FolderOpen } from 'lucide-react';

export default function FileEditor({ files, onChange }) {
  const [dragOver, setDragOver] = useState(false);
  const [uploadMode, setUploadMode] = useState('files'); // 'files' | 'folder'

  const addBlankFile = () => {
    onChange([...files, { path: 'new-file.txt', content: '', isNew: true }]);
  };

  const updateFile = (idx, field, value) => {
    const updated = files.map((f, i) => i === idx ? { ...f, [field]: value } : f);
    onChange(updated);
  };

  const removeFile = (idx) => {
    onChange(files.filter((_, i) => i !== idx));
  };

  // Read a single File object and return { path, content }
  const readFile = (file, basePath = '') => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        // Preserve folder structure using webkitRelativePath (for folder upload)
        // or just file.name (for individual file upload)
        const relativePath = file.webkitRelativePath || file.name;
        // If basePath provided, strip just the top-level folder name
        let finalPath = relativePath;
        if (file.webkitRelativePath) {
          // webkitRelativePath = "folderName/sub/file.js"
          // We keep the full relative path as-is so folder structure is preserved
          finalPath = file.webkitRelativePath;
        }
        resolve({
          path: finalPath,
          content: ev.target.result || '',
          isNew: true,
        });
      };
      reader.onerror = () => resolve({ path: file.name, content: '', isNew: true });
      reader.readAsText(file);
    });
  };

  // Handle individual file(s) selection
  const handleFileInput = async (e) => {
    const selected = Array.from(e.target.files);
    if (!selected.length) return;
    const results = await Promise.all(selected.map(f => readFile(f)));
    onChange(prev => {
      // Avoid duplicate paths — replace if same path exists
      const existingPaths = new Set(prev.map(f => f.path));
      const newFiles = results.filter(f => !existingPaths.has(f.path));
      const updated = prev.map(f => {
        const match = results.find(r => r.path === f.path);
        return match ? { ...f, content: match.content } : f;
      });
      return [...updated, ...newFiles];
    });
    e.target.value = '';
  };

  // Handle folder selection (uses webkitdirectory attribute)
  const handleFolderInput = async (e) => {
    const selected = Array.from(e.target.files);
    if (!selected.length) return;
    const results = await Promise.all(selected.map(f => readFile(f)));
    // Filter out common junk files
    const filtered = results.filter(f =>
      !f.path.includes('node_modules/') &&
      !f.path.includes('.git/') &&
      !f.path.includes('__pycache__/') &&
      !f.path.endsWith('.DS_Store') &&
      !f.path.endsWith('Thumbs.db')
    );
    onChange(prev => [...prev, ...filtered]);
    e.target.value = '';
  };

  // Handle drag and drop (files only — browsers don't support folder DnD easily)
  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setDragOver(false);
    const droppedFiles = Array.from(e.dataTransfer.files);
    Promise.all(droppedFiles.map(f => readFile(f))).then(results => {
      onChange(prev => [...prev, ...results]);
    });
  }, [onChange]);

  return (
    <div className="space-y-3">

      {/* Mode Toggle */}
      <div className="flex rounded-lg border border-border-default overflow-hidden w-fit">
        <button
          type="button"
          onClick={() => setUploadMode('files')}
          className={`flex items-center gap-1.5 px-4 py-2 text-sm transition-colors ${
            uploadMode === 'files'
              ? 'bg-accent-muted text-accent-fg'
              : 'text-fg-muted hover:bg-canvas-subtle'
          }`}
        >
          <FileText className="w-4 h-4" />
          Upload Files
        </button>
        <button
          type="button"
          onClick={() => setUploadMode('folder')}
          className={`flex items-center gap-1.5 px-4 py-2 text-sm transition-colors border-l border-border-default ${
            uploadMode === 'folder'
              ? 'bg-accent-muted text-accent-fg'
              : 'text-fg-muted hover:bg-canvas-subtle'
          }`}
        >
          <Folder className="w-4 h-4" />
          Upload Folder
        </button>
      </div>

      {/* Drop Zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
          dragOver
            ? 'border-accent-fg bg-accent-muted'
            : 'border-border-default hover:border-fg-subtle'
        }`}
      >
        {uploadMode === 'files' ? (
          <>
            <Upload className="w-10 h-10 text-fg-subtle mx-auto mb-3" />
            <p className="text-sm font-medium text-fg-default mb-1">
              Drag & drop files here
            </p>
            <p className="text-xs text-fg-muted mb-4">
              Supports multiple files at once
            </p>
            <label className="btn-secondary btn-sm cursor-pointer">
              <FileText className="w-3.5 h-3.5" />
              Browse Files
              <input
                type="file"
                multiple
                className="hidden"
                onChange={handleFileInput}
              />
            </label>
          </>
        ) : (
          <>
            <FolderOpen className="w-10 h-10 text-accent-fg mx-auto mb-3" />
            <p className="text-sm font-medium text-fg-default mb-1">
              Select an entire folder
            </p>
            <p className="text-xs text-fg-muted mb-4">
              All files inside the folder will be uploaded with their folder structure preserved.
              <br />
              <span className="text-attention-fg">node_modules and .git folders are automatically excluded.</span>
            </p>
            <label className="btn-primary btn-sm cursor-pointer">
              <Folder className="w-3.5 h-3.5" />
              Browse Folder
              <input
                type="file"
                className="hidden"
                /* These two attributes enable folder selection in Chrome/Edge/Firefox */
                webkitdirectory=""
                directory=""
                multiple
                onChange={handleFolderInput}
              />
            </label>
          </>
        )}
      </div>

      {/* File count summary */}
      {files.length > 0 && (
        <div className="flex items-center justify-between px-1">
          <span className="text-sm text-fg-muted">
            <span className="font-semibold text-fg-default">{files.length}</span> file{files.length !== 1 ? 's' : ''} staged
          </span>
          <button
            type="button"
            onClick={() => onChange([])}
            className="text-xs text-danger-fg hover:underline"
          >
            Remove all
          </button>
        </div>
      )}

      {/* File List */}
      {files.length > 0 && (
        <div className="space-y-2 max-h-[50vh] overflow-y-auto pr-1">
          {files.map((file, idx) => (
            <FileEntry
              key={idx}
              file={file}
              onPathChange={(v) => updateFile(idx, 'path', v)}
              onContentChange={(v) => updateFile(idx, 'content', v)}
              onRemove={() => removeFile(idx)}
            />
          ))}
        </div>
      )}

      {/* Add blank file button */}
      <button
        type="button"
        onClick={addBlankFile}
        className="btn-ghost btn-sm w-full border border-dashed border-border-default hover:border-fg-subtle"
      >
        <Plus className="w-3.5 h-3.5" />
        Add blank file manually
      </button>
    </div>
  );
}

/* Individual file entry row */
const FileEntry = ({ file, onPathChange, onContentChange, onRemove }) => {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="border border-border-default rounded-lg overflow-hidden">
      {/* File header */}
      <div className="flex items-center gap-2 px-3 py-2 bg-canvas-subtle">
        <FileText className="w-4 h-4 text-fg-muted flex-shrink-0" />
        <input
          value={file.path}
          onChange={(e) => onPathChange(e.target.value)}
          placeholder="path/to/file.js"
          className="flex-1 bg-transparent text-sm font-mono text-fg-default outline-none placeholder-fg-subtle min-w-0"
        />
        <span className="text-xs text-fg-subtle whitespace-nowrap">
          {file.content.length > 0 ? `${(file.content.length / 1024).toFixed(1)}KB` : 'empty'}
        </span>
        <button
          type="button"
          onClick={() => setExpanded(v => !v)}
          className="text-xs text-fg-muted hover:text-fg-default px-1 whitespace-nowrap"
        >
          {expanded ? 'Hide' : 'Edit'}
        </button>
        <button
          type="button"
          onClick={onRemove}
          className="text-fg-muted hover:text-danger-fg transition-colors p-0.5 flex-shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Expandable content editor */}
      {expanded && (
        <textarea
          value={file.content}
          onChange={(e) => onContentChange(e.target.value)}
          placeholder="// File content..."
          rows={12}
          className="w-full bg-canvas-inset text-fg-default font-mono text-xs p-4 resize-y outline-none focus:bg-canvas-default transition-colors border-t border-border-muted"
          spellCheck={false}
        />
      )}
    </div>
  );
};