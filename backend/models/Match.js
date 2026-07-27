const mongoose = require('mongoose');

const MatchSchema = new mongoose.Schema(
  {
    startup: { type: mongoose.Schema.Types.ObjectId, ref: 'Startup', required: true },
    investor: { type: mongoose.Schema.Types.ObjectId, ref: 'Investor', required: true },
    fundingRequest: { type: mongoose.Schema.Types.ObjectId, ref: 'FundingRequest' },
    score: { type: Number, required: true }, // 0-100
    reasons: [{ type: String }],
    status: {
      type: String,
      enum: ['suggested', 'requested', 'accepted', 'declined'],
      default: 'suggested',
    },
    initiatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    message: { type: String, default: '' },
  },
  { timestamps: true }
);

// A startup/investor pair should only have one active match record
MatchSchema.index({ startup: 1, investor: 1 }, { unique: true });

module.exports = mongoose.model('Match', MatchSchema);
