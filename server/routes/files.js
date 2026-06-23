const express = require('express');
const { getFileTree, getFileContent } = require('../controllers/fileController');
const { optionalAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/:repoId/tree', optionalAuth, getFileTree);
router.get('/:repoId/content/*', optionalAuth, getFileContent);

module.exports = router;
