const mongoose = require('mongoose');

// Represents a single file entry within a commit snapshot
const fileSnapshotSchema = new mongoose.Schema(
  {
    path: { type: String, required: true },      // e.g. "src/index.js"
    storagePath: { type: String, required: true }, // absolute path on disk
    size: { type: Number, default: 0 },
    mimeType: { type: String, default: 'text/plain' },
    hash: { type: String },                       // SHA-like hash of content
    changeType: {
      type: String,
      enum: ['added', 'modified', 'deleted', 'unchanged'],
      default: 'added',
    },
  },
  { _id: false }
);

const commitSchema = new mongoose.Schema(
  {
    // Unique short hash (like git's 7-char SHA)
    hash: { type: String, required: true, unique: true },

    message: {
      type: String,
      required: [true, 'Commit message is required'],
      trim: true,
      maxlength: [500, 'Commit message cannot exceed 500 characters'],
    },

    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },

    repository: { type: mongoose.Schema.Types.ObjectId, ref: 'Repository', required: true },

    // Parent commit (null for first commit)
    parent: { type: mongoose.Schema.Types.ObjectId, ref: 'Commit', default: null },

    // Full snapshot of all files at this commit
    files: [fileSnapshotSchema],

    // Summary of changes
    stats: {
      added: { type: Number, default: 0 },
      modified: { type: Number, default: 0 },
      deleted: { type: Number, default: 0 },
      total: { type: Number, default: 0 },
    },

    // Branch this commit belongs to
    branch: { type: String, default: 'main' },
  },
  { timestamps: true }
);

// Index for fast history queries
commitSchema.index({ repository: 1, createdAt: -1 });

module.exports = mongoose.model('Commit', commitSchema);
