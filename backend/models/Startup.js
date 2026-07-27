const mongoose = require('mongoose');

const StartupSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    tagline: { type: String, required: true },
    description: { type: String, default: '' },
    logoUrl: { type: String, default: '' },
    website: { type: String, default: '' },
    industry: [{ type: String }],
    stage: {
      type: String,
      enum: ['idea', 'pre-seed', 'seed', 'series-a', 'series-b', 'series-c+', 'public', 'acquired'],
      default: 'seed',
    },
    location: { type: String, default: '' },
    remotePolicy: {
      type: String,
      enum: ['remote', 'hybrid', 'onsite'],
      default: 'hybrid',
    },
    foundedYear: { type: Number },
    teamSize: { type: Number, default: 1 },
    totalRaised: { type: Number, default: 0 },
    founders: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    fundingRounds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'FundingRound' }],
    hiring: { type: Boolean, default: false },
    tags: [{ type: String }],
    status: { type: String, enum: ['active', 'acquired', 'shut-down'], default: 'active' },
  },
  { timestamps: true }
);

StartupSchema.index({ name: 'text', tagline: 'text', description: 'text', tags: 'text' });

module.exports = mongoose.model('Startup', StartupSchema);
