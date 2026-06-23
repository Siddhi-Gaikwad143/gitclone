const Repository = require('../models/Repository');
const Commit = require('../models/Commit');
const {
  buildCommitSnapshot,
  readFileFromCommit,
  generateDiff,
  extractCommitFiles,
} = require('../vcs/vcsEngine');

/**
 * Helper: verify user owns the repo and return it
 */
const getOwnedRepo = async (repoId, userId) => {
  const repo = await Repository.findById(repoId);
  if (!repo) throw Object.assign(new Error('Repository not found.'), { status: 404 });
  if (repo.owner.toString() !== userId.toString())
    throw Object.assign(new Error('Not authorized.'), { status: 403 });
  return repo;
};

/** POST /api/commits/:repoId — Create a new commit */
const createCommit = async (req, res) => {
  try {
    const repo = await getOwnedRepo(req.params.repoId, req.user._id);

    const { message, files, deletedPaths = [] } = req.body;
    // files: [{ path: string, content: string }]

    if (!message) return res.status(400).json({ message: 'Commit message is required.' });
    if (!files || !Array.isArray(files) || files.length === 0) {
      return res.status(400).json({ message: 'At least one file is required.' });
    }

    // Get previous commit's files for diff tracking
    let prevFiles = [];
    if (repo.headCommit) {
      const parentCommit = await Commit.findById(repo.headCommit);
      if (parentCommit) prevFiles = parentCommit.files;
    }

    // Build the snapshot using VCS engine
    const { hash, files: snapshots, stats } = buildCommitSnapshot(
      repo._id,
      files,
      prevFiles,
      deletedPaths
    );

    // Save commit to DB
    const commit = await Commit.create({
      hash,
      message,
      author: req.user._id,
      repository: repo._id,
      parent: repo.headCommit || null,
      files: snapshots,
      stats,
      branch: repo.defaultBranch,
    });

    // Update repo HEAD and commit count
    repo.headCommit = commit._id;
    repo.commitCount += 1;
    await repo.save();

    const populated = await commit.populate('author', 'username avatarUrl');
    res.status(201).json({ commit: populated });
  } catch (err) {
    if (err.status) return res.status(err.status).json({ message: err.message });
    console.error(err);
    res.status(500).json({ message: 'Failed to create commit.' });
  }
};

/** GET /api/commits/:repoId — Get commit history */
const getCommitHistory = async (req, res) => {
  try {
    const { repoId } = req.params;
    const { page = 1, limit = 20 } = req.query;
    const skip = (page - 1) * limit;

    const repo = await Repository.findById(repoId);
    if (!repo) return res.status(404).json({ message: 'Repository not found.' });

    // Access control
    if (repo.isPrivate) {
      if (!req.user || req.user._id.toString() !== repo.owner.toString()) {
        return res.status(403).json({ message: 'This repository is private.' });
      }
    }

    const [commits, total] = await Promise.all([
      Commit.find({ repository: repoId })
        .populate('author', 'username avatarUrl')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit))
        .select('-files'), // Exclude heavy file list for performance
      Commit.countDocuments({ repository: repoId }),
    ]);

    res.json({ commits, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch commit history.' });
  }
};

/** GET /api/commits/:repoId/:hash — Get a single commit with files */
const getCommit = async (req, res) => {
  try {
    const { repoId, hash } = req.params;

    const commit = await Commit.findOne({ repository: repoId, hash })
      .populate('author', 'username avatarUrl')
      .populate('parent', 'hash message');

    if (!commit) return res.status(404).json({ message: 'Commit not found.' });

    // Return file list without reading content (for listing)
    const fileList = commit.files.map((f) => ({
      path: f.path,
      changeType: f.changeType,
      size: f.size,
      mimeType: f.mimeType,
    }));

    res.json({ commit: { ...commit.toJSON(), fileList } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch commit.' });
  }
};

/** GET /api/commits/:repoId/:hash/diff/:filePath* — Get diff for a file */
const getFileDiff = async (req, res) => {
  try {
    const { repoId, hash } = req.params;
    const filePath = req.params[0]; // wildcard param

    const commit = await Commit.findOne({ repository: repoId, hash });
    if (!commit) return res.status(404).json({ message: 'Commit not found.' });

    // Get current content
    const newContent = readFileFromCommit(repoId, hash, filePath);

    // Get previous version if parent exists
    let oldContent = '';
    if (commit.parent) {
      const parentCommit = await Commit.findById(commit.parent);
      if (parentCommit) {
        oldContent = readFileFromCommit(repoId, parentCommit.hash, filePath) || '';
      }
    }

    const diff = generateDiff(oldContent, newContent || '');
    res.json({ diff, oldContent, newContent });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to generate diff.' });
  }
};

/** POST /api/commits/:repoId/restore/:hash — Restore repo to a previous commit */
const restoreCommit = async (req, res) => {
  try {
    const repo = await getOwnedRepo(req.params.repoId, req.user._id);
    const { hash } = req.params;

    const targetCommit = await Commit.findOne({ repository: repo._id, hash });
    if (!targetCommit) return res.status(404).json({ message: 'Commit not found.' });

    // Extract files from target commit
    const files = extractCommitFiles(targetCommit.files);

    if (files.length === 0) {
      return res.status(400).json({ message: 'No files to restore.' });
    }

    // Get current HEAD files for diff tracking
    let prevFiles = [];
    if (repo.headCommit) {
      const currentHead = await Commit.findById(repo.headCommit);
      if (currentHead) prevFiles = currentHead.files;
    }

    // Create a new "restore" commit
    const { hash: newHash, files: snapshots, stats } = buildCommitSnapshot(
      repo._id,
      files,
      prevFiles,
      []
    );

    const restoreCommitDoc = await Commit.create({
      hash: newHash,
      message: `Restore to commit ${hash.slice(0, 7)}`,
      author: req.user._id,
      repository: repo._id,
      parent: repo.headCommit,
      files: snapshots,
      stats,
      branch: repo.defaultBranch,
    });

    repo.headCommit = restoreCommitDoc._id;
    repo.commitCount += 1;
    await repo.save();

    res.json({ commit: restoreCommitDoc, message: 'Repository restored successfully.' });
  } catch (err) {
    if (err.status) return res.status(err.status).json({ message: err.message });
    console.error(err);
    res.status(500).json({ message: 'Failed to restore commit.' });
  }
};

module.exports = { createCommit, getCommitHistory, getCommit, getFileDiff, restoreCommit };
