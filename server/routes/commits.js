const express = require('express');
const {
  createCommit, getCommitHistory, getCommit, getFileDiff, restoreCommit,
} = require('../controllers/commitController');
const { protect, optionalAuth } = require('../middleware/auth');

const router = express.Router();

router.post('/:repoId', protect, createCommit);
router.get('/:repoId', optionalAuth, getCommitHistory);
router.get('/:repoId/:hash', optionalAuth, getCommit);
router.get('/:repoId/:hash/diff/*', optionalAuth, getFileDiff);
router.post('/:repoId/restore/:hash', protect, restoreCommit);

module.exports = router;
