/**
 * Custom Version Control System Engine
 * ------------------------------------
 * This is the core of our custom VCS — no Git used here.
 *
 * Concepts:
 *  - Repository: a namespace for files + commits
 *  - Commit: a full snapshot of all files at a point in time
 *  - File Snapshot: stored on disk at storage/<repoId>/<commitHash>/<filePath>
 *  - Diff: text comparison between two file versions
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const STORAGE_ROOT = path.join(__dirname, '..', 'storage');

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Generate a short unique commit hash (12 hex chars) */
const generateHash = () => crypto.randomBytes(6).toString('hex');

/** Hash file content for change detection */
const hashContent = (content) =>
  crypto.createHash('sha256').update(content).digest('hex').slice(0, 16);

/** Ensure a directory exists */
const ensureDir = (dirPath) => {
  if (!fs.existsSync(dirPath)) fs.mkdirSync(dirPath, { recursive: true });
};

/** Normalize a file path (remove leading slashes, normalize separators) */
const normalizePath = (filePath) =>
  filePath.replace(/\\/g, '/').replace(/^\/+/, '').trim();

// ─── Repo Storage ──────────────────────────────────────────────────────────────

/**
 * Get the root storage path for a repository
 */
const getRepoStoragePath = (repoId) => path.join(STORAGE_ROOT, repoId.toString());

/**
 * Initialize storage for a new repository
 */
const initRepoStorage = (repoId) => {
  const repoPath = getRepoStoragePath(repoId);
  ensureDir(repoPath);
  return repoPath;
};

// ─── File Operations ───────────────────────────────────────────────────────────

/**
 * Write a file into a specific commit's storage snapshot
 * Returns the absolute path where the file was stored
 */
const writeFileToCommit = (repoId, commitHash, filePath, content) => {
  const normalizedPath = normalizePath(filePath);
  const commitDir = path.join(STORAGE_ROOT, repoId.toString(), commitHash);
  const fullPath = path.join(commitDir, normalizedPath);

  // Ensure the parent directory exists
  ensureDir(path.dirname(fullPath));

  // Write the file
  const buffer = typeof content === 'string' ? Buffer.from(content, 'utf8') : content;
  fs.writeFileSync(fullPath, buffer);

  return fullPath;
};

/**
 * Read a file from a specific commit's snapshot
 * Returns content as string (or null if not found)
 */
const readFileFromCommit = (repoId, commitHash, filePath) => {
  const normalizedPath = normalizePath(filePath);
  const fullPath = path.join(STORAGE_ROOT, repoId.toString(), commitHash, normalizedPath);

  if (!fs.existsSync(fullPath)) return null;
  return fs.readFileSync(fullPath, 'utf8');
};

/**
 * List all files in a commit snapshot
 * Returns array of relative file paths
 */
const listFilesInCommit = (repoId, commitHash) => {
  const commitDir = path.join(STORAGE_ROOT, repoId.toString(), commitHash);
  if (!fs.existsSync(commitDir)) return [];

  const results = [];
  const walk = (dir, base = '') => {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      const rel = base ? `${base}/${entry.name}` : entry.name;
      if (entry.isDirectory()) {
        walk(path.join(dir, entry.name), rel);
      } else {
        results.push(rel);
      }
    }
  };
  walk(commitDir);
  return results;
};

// ─── Commit Operations ─────────────────────────────────────────────────────────

/**
 * Build a new commit snapshot from uploaded files + previous commit
 *
 * @param {string} repoId         - MongoDB ObjectId of the repo
 * @param {Object[]} newFiles     - Array of { path, content } objects
 * @param {Object[]} prevFiles    - Array of file snapshots from the parent commit
 * @param {string[]} deletedPaths - File paths to mark as deleted
 * @returns {Object} commit data: { hash, files, stats }
 */
const buildCommitSnapshot = (repoId, newFiles = [], prevFiles = [], deletedPaths = []) => {
  const commitHash = generateHash();
  const fileSnapshots = [];
  const stats = { added: 0, modified: 0, deleted: 0, total: 0 };

  // Build a map of previous files for quick lookup
  const prevMap = {};
  for (const f of prevFiles) {
    prevMap[normalizePath(f.path)] = f;
  }

  // Track which previous files we've "seen" in this commit
  const seenPaths = new Set();

  // Process new/modified files
  for (const file of newFiles) {
    const filePath = normalizePath(file.path);
    const content = file.content || '';
    const contentHash = hashContent(content);

    // Store the file on disk
    const storagePath = writeFileToCommit(repoId, commitHash, filePath, content);

    const prev = prevMap[filePath];
    let changeType = 'added';

    if (prev) {
      changeType = prev.hash !== contentHash ? 'modified' : 'unchanged';
    }

    fileSnapshots.push({
      path: filePath,
      storagePath,
      size: Buffer.byteLength(content, 'utf8'),
      mimeType: detectMimeType(filePath),
      hash: contentHash,
      changeType,
    });

    if (changeType === 'added') stats.added++;
    else if (changeType === 'modified') stats.modified++;

    seenPaths.add(filePath);
  }

  // Carry over unchanged files from parent commit (re-link them)
  for (const [filePath, prevFile] of Object.entries(prevMap)) {
    if (seenPaths.has(filePath)) continue; // already handled above
    if (deletedPaths.map(normalizePath).includes(filePath)) {
      // Mark as deleted — don't carry forward
      fileSnapshots.push({ ...prevFile, changeType: 'deleted' });
      stats.deleted++;
      continue;
    }

    // Copy the file to the new commit directory so snapshot is self-contained
    const newStoragePath = writeFileToCommit(
      repoId,
      commitHash,
      filePath,
      fs.readFileSync(prevFile.storagePath)
    );

    fileSnapshots.push({
      ...prevFile,
      storagePath: newStoragePath,
      changeType: 'unchanged',
    });
  }

  stats.total = fileSnapshots.filter((f) => f.changeType !== 'deleted').length;

  return { hash: commitHash, files: fileSnapshots, stats };
};

// ─── Diff Engine ───────────────────────────────────────────────────────────────

/**
 * Generate a simple line-based diff between two text versions
 * Returns array of diff lines: { type: 'added'|'removed'|'unchanged', content, lineNum }
 */
const generateDiff = (oldContent, newContent) => {
  if (oldContent === null || oldContent === undefined) oldContent = '';
  if (newContent === null || newContent === undefined) newContent = '';

  const oldLines = oldContent.split('\n');
  const newLines = newContent.split('\n');

  // Simple LCS-based diff (Myers-like, simplified)
  const diff = [];
  const matrix = buildLCSMatrix(oldLines, newLines);
  const changes = backtrackLCS(matrix, oldLines, newLines);

  let oldLine = 1;
  let newLine = 1;

  for (const change of changes) {
    if (change.type === 'unchanged') {
      diff.push({ type: 'unchanged', content: change.content, oldLine: oldLine++, newLine: newLine++ });
    } else if (change.type === 'removed') {
      diff.push({ type: 'removed', content: change.content, oldLine: oldLine++, newLine: null });
    } else if (change.type === 'added') {
      diff.push({ type: 'added', content: change.content, oldLine: null, newLine: newLine++ });
    }
  }

  return diff;
};

/** Build LCS matrix */
const buildLCSMatrix = (a, b) => {
  const m = a.length, n = b.length;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] = a[i - 1] === b[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
    }
  }
  return dp;
};

/** Backtrack through LCS matrix to get diff steps */
const backtrackLCS = (matrix, a, b) => {
  const result = [];
  let i = a.length, j = b.length;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && a[i - 1] === b[j - 1]) {
      result.unshift({ type: 'unchanged', content: a[i - 1] });
      i--; j--;
    } else if (j > 0 && (i === 0 || matrix[i][j - 1] >= matrix[i - 1][j])) {
      result.unshift({ type: 'added', content: b[j - 1] });
      j--;
    } else {
      result.unshift({ type: 'removed', content: a[i - 1] });
      i--;
    }
  }
  return result;
};

// ─── MIME Detection ────────────────────────────────────────────────────────────

const MIME_MAP = {
  js: 'text/javascript', ts: 'text/typescript', jsx: 'text/javascript',
  tsx: 'text/typescript', json: 'application/json', html: 'text/html',
  css: 'text/css', md: 'text/markdown', txt: 'text/plain',
  py: 'text/x-python', java: 'text/x-java', go: 'text/x-go',
  rs: 'text/x-rust', cpp: 'text/x-c++', c: 'text/x-c',
  sh: 'text/x-shellscript', yml: 'text/yaml', yaml: 'text/yaml',
  xml: 'text/xml', sql: 'text/x-sql', php: 'text/x-php',
  rb: 'text/x-ruby', swift: 'text/x-swift', kt: 'text/x-kotlin',
};

const detectMimeType = (filePath) => {
  const ext = path.extname(filePath).replace('.', '').toLowerCase();
  return MIME_MAP[ext] || 'text/plain';
};

// ─── Restore ──────────────────────────────────────────────────────────────────

/**
 * Copy all files from a commit snapshot to be used as the basis for a new commit
 * Returns array of { path, content } ready to re-commit
 */
const extractCommitFiles = (commitFiles) => {
  return commitFiles
    .filter((f) => f.changeType !== 'deleted')
    .map((f) => ({
      path: f.path,
      content: fs.existsSync(f.storagePath) ? fs.readFileSync(f.storagePath, 'utf8') : '',
    }));
};

// ─── Cleanup ──────────────────────────────────────────────────────────────────

/**
 * Delete all storage for a repository (used when deleting a repo)
 */
const deleteRepoStorage = (repoId) => {
  const repoPath = getRepoStoragePath(repoId);
  if (fs.existsSync(repoPath)) {
    fs.rmSync(repoPath, { recursive: true, force: true });
  }
};

module.exports = {
  generateHash,
  hashContent,
  initRepoStorage,
  getRepoStoragePath,
  writeFileToCommit,
  readFileFromCommit,
  listFilesInCommit,
  buildCommitSnapshot,
  generateDiff,
  extractCommitFiles,
  deleteRepoStorage,
  detectMimeType,
};
