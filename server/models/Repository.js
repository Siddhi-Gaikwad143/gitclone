const mongoose = require('mongoose');

const repositorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Repository name is required'],
      trim: true,
      minlength: [1, 'Name must be at least 1 character'],
      maxlength: [100, 'Name cannot exceed 100 characters'],
      match: [/^[a-zA-Z0-9_.-]+$/, 'Name can only contain letters, numbers, dots, underscores, and hyphens'],
    },
    description: { type: String, maxlength: 500, default: '' },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    isPrivate: { type: Boolean, default: false },

    // Default branch name
    defaultBranch: { type: String, default: 'main' },

    // HEAD commit reference (latest commit ID)
    headCommit: { type: mongoose.Schema.Types.ObjectId, ref: 'Commit', default: null },

    // Total commit count (cached for performance)
    commitCount: { type: Number, default: 0 },

    // Stars / watchers (simplified)
    stars: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],

    // Topics/tags
    topics: [{ type: String, trim: true }],

    // Storage path on disk (relative to /storage)
    storagePath: { type: String },
  },
  { timestamps: true }
);

// Compound index: one user can't have two repos with the same name
repositorySchema.index({ owner: 1, name: 1 }, { unique: true });

// Virtual: star count
repositorySchema.virtual('starCount').get(function () {
  return this.stars.length;
});

repositorySchema.set('toJSON', { virtuals: true });
repositorySchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Repository', repositorySchema);
