const express = require('express');
const {
  listRepos, createRepo, getRepo, updateRepo, deleteRepo, toggleStar,
} = require('../controllers/repoController');
const { protect, optionalAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/', optionalAuth, listRepos);
router.post('/', protect, createRepo);
router.get('/:owner/:name', optionalAuth, getRepo);
router.patch('/:id', protect, updateRepo);
router.delete('/:id', protect, deleteRepo);
router.post('/:id/star', protect, toggleStar);

module.exports = router;
