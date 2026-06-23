const Repository = require('../models/Repository');
const Commit = require('../models/Commit');
const { initRepoStorage, deleteRepoStorage } = require('../vcs/vcsEngine');

/** GET /api/repos — List repos (public + owned private) */
const listRepos = async (req, res) => {
  try {
    const { username, page = 1, limit = 20 } = req.query;
    const skip = (page - 1) * limit;

    let query = {};

    if (username) {
      // Viewing another user's repos — only public
      const User = require('../models/User');
      const user = await User.findOne({ username });
      if (!user) return res.status(404).json({ message: 'User not found.' });

      query = { owner: user._id, isPrivate: false };

      // If requester is the owner, show private too
      if (req.user && req.user._id.toString() === user._id.toString()) {
        query = { owner: user._id };
      }
    } else if (req.user) {
      // Dashboard: show user's own repos
      query = { owner: req.user._id };
    } else {
      // Public explore
      query = { isPrivate: false };
    }

    const [repos, total] = await Promise.all([
      Repository.find(query)
        .populate('owner', 'username avatarUrl')
        .populate('headCommit', 'hash message createdAt')
        .sort({ updatedAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Repository.countDocuments(query),
    ]);

    res.json({ repos, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch repositories.' });
  }
};

/** POST /api/repos — Create a new repo */
const createRepo = async (req, res) => {
  try {
    const { name, description, isPrivate } = req.body;

    if (!name) return res.status(400).json({ message: 'Repository name is required.' });

    // Check for duplicate
    const exists = await Repository.findOne({ owner: req.user._id, name });
    if (exists) return res.status(400).json({ message: `Repository "${name}" already exists.` });

    const repo = await Repository.create({
      name,
      description: description || '',
      owner: req.user._id,
      isPrivate: isPrivate || false,
    });

    // Initialize storage on disk
    initRepoStorage(repo._id);

    const populated = await repo.populate('owner', 'username avatarUrl');
    res.status(201).json({ repo: populated });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ message: 'Repository name already exists.' });
    }
    console.error(err);
    res.status(500).json({ message: 'Failed to create repository.' });
  }
};

/** GET /api/repos/:owner/:name — Get a single repo */
const getRepo = async (req, res) => {
  try {
    const { owner: ownerUsername, name } = req.params;

    const User = require('../models/User');
    const ownerUser = await User.findOne({ username: ownerUsername });
    if (!ownerUser) return res.status(404).json({ message: 'User not found.' });

    const repo = await Repository.findOne({ owner: ownerUser._id, name })
      .populate('owner', 'username avatarUrl bio')
      .populate('headCommit', 'hash message createdAt author');

    if (!repo) return res.status(404).json({ message: 'Repository not found.' });

    // Private repo: only owner can view
    if (repo.isPrivate) {
      if (!req.user || req.user._id.toString() !== repo.owner._id.toString()) {
        return res.status(403).json({ message: 'This repository is private.' });
      }
    }

    res.json({ repo });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch repository.' });
  }
};

/** PATCH /api/repos/:id — Update repo */
const updateRepo = async (req, res) => {
  try {
    const repo = await Repository.findById(req.params.id);
    if (!repo) return res.status(404).json({ message: 'Repository not found.' });

    if (repo.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized.' });
    }

    const { description, isPrivate, topics } = req.body;

    if (description !== undefined) repo.description = description;
    if (isPrivate !== undefined) repo.isPrivate = isPrivate;
    if (topics !== undefined) repo.topics = topics;

    await repo.save();
    res.json({ repo });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update repository.' });
  }
};

/** DELETE /api/repos/:id — Delete repo */
const deleteRepo = async (req, res) => {
  try {
    const repo = await Repository.findById(req.params.id);
    if (!repo) return res.status(404).json({ message: 'Repository not found.' });

    if (repo.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized.' });
    }

    // Delete all commits
    await Commit.deleteMany({ repository: repo._id });

    // Delete storage on disk
    deleteRepoStorage(repo._id);

    await repo.deleteOne();
    res.json({ message: 'Repository deleted successfully.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to delete repository.' });
  }
};

/** POST /api/repos/:id/star — Toggle star */
const toggleStar = async (req, res) => {
  try {
    const repo = await Repository.findById(req.params.id);
    if (!repo) return res.status(404).json({ message: 'Repository not found.' });

    const userId = req.user._id.toString();
    const idx = repo.stars.map((s) => s.toString()).indexOf(userId);

    if (idx === -1) {
      repo.stars.push(req.user._id);
    } else {
      repo.stars.splice(idx, 1);
    }

    await repo.save();
    res.json({ starred: idx === -1, starCount: repo.stars.length });
  } catch (err) {
    res.status(500).json({ message: 'Failed to toggle star.' });
  }
};

module.exports = { listRepos, createRepo, getRepo, updateRepo, deleteRepo, toggleStar };
