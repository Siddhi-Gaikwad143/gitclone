const Repository = require('../models/Repository');
const Commit = require('../models/Commit');
const { readFileFromCommit, detectMimeType } = require('../vcs/vcsEngine');
const path = require('path');

/**
 * GET /api/files/:repoId/tree
 * Returns the file tree of the HEAD commit (or specified commit hash)
 */
const getFileTree = async (req, res) => {
  try {
    const { repoId } = req.params;
    const { commitHash } = req.query;

    const repo = await Repository.findById(repoId).populate('headCommit');
    if (!repo) return res.status(404).json({ message: 'Repository not found.' });

    // Access control
    if (repo.isPrivate && (!req.user || req.user._id.toString() !== repo.owner.toString())) {
      return res.status(403).json({ message: 'Private repository.' });
    }

    // Find the target commit
    let commit;
    if (commitHash) {
      commit = await Commit.findOne({ repository: repoId, hash: commitHash });
    } else {
      commit = repo.headCommit;
    }

    if (!commit) {
      return res.json({ tree: [], isEmpty: true });
    }

    // Build file tree from flat list
    const tree = buildFileTree(
      commit.files
        .filter((f) => f.changeType !== 'deleted')
        .map((f) => ({ path: f.path, size: f.size, mimeType: f.mimeType }))
    );

    res.json({ tree, commitHash: commit.hash, isEmpty: false });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch file tree.' });
  }
};

/**
 * GET /api/files/:repoId/content/*
 * Read the content of a specific file at HEAD (or specified commit)
 */
const getFileContent = async (req, res) => {
  try {
    const { repoId } = req.params;
    const filePath = req.params[0]; // wildcard
    const { commitHash } = req.query;

    const repo = await Repository.findById(repoId).populate('headCommit');
    if (!repo) return res.status(404).json({ message: 'Repository not found.' });

    if (repo.isPrivate && (!req.user || req.user._id.toString() !== repo.owner.toString())) {
      return res.status(403).json({ message: 'Private repository.' });
    }

    let targetHash = commitHash;
    if (!targetHash) {
      if (!repo.headCommit) return res.status(404).json({ message: 'No commits yet.' });
      targetHash = repo.headCommit.hash;
    }

    const content = readFileFromCommit(repoId, targetHash, filePath);
    if (content === null) {
      return res.status(404).json({ message: 'File not found in this commit.' });
    }

    const mimeType = detectMimeType(filePath);
    const isBinary = !mimeType.startsWith('text/') && mimeType !== 'application/json';

    res.json({
      content: isBinary ? '[Binary file — cannot display]' : content,
      path: filePath,
      mimeType,
      commitHash: targetHash,
      isBinary,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to read file content.' });
  }
};

// ─── Tree Builder ──────────────────────────────────────────────────────────────

/**
 * Converts a flat list of file paths into a nested tree structure
 * Input:  [{ path: 'src/index.js', size: 100 }, ...]
 * Output: [{ name: 'src', type: 'tree', children: [...] }, ...]
 */
const buildFileTree = (files) => {
  const root = [];

  for (const file of files) {
    const parts = file.path.split('/');
    let current = root;

    for (let i = 0; i < parts.length; i++) {
      const name = parts[i];
      const isLast = i === parts.length - 1;

      if (isLast) {
        // It's a file
        current.push({
          name,
          path: file.path,
          type: 'blob',
          size: file.size,
          mimeType: file.mimeType,
        });
      } else {
        // It's a directory — find or create
        let dir = current.find((n) => n.name === name && n.type === 'tree');
        if (!dir) {
          dir = { name, path: parts.slice(0, i + 1).join('/'), type: 'tree', children: [] };
          current.push(dir);
        }
        current = dir.children;
      }
    }
  }

  // Sort: directories first, then files
  const sortTree = (nodes) => {
    nodes.sort((a, b) => {
      if (a.type !== b.type) return a.type === 'tree' ? -1 : 1;
      return a.name.localeCompare(b.name);
    });
    nodes.forEach((n) => n.children && sortTree(n.children));
    return nodes;
  };

  return sortTree(root);
};

module.exports = { getFileTree, getFileContent };
