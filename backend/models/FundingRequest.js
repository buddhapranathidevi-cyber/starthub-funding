const mongoose = require('mongoose');

const FundingRequestSchema = new mongoose.Schema(
  {
    startup: { type: mongoose.Schema.Types.ObjectId, ref: 'Startup', required: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true },
    stage: {
      type: String,
      enum: ['idea', 'pre-seed', 'seed', 'series-a', 'series-b', 'series-c+'],
      required: true,
    },
    amountRequested: { type: Number, required: true },
    currency: { type: String, default: 'USD' },
    minCheckSize: { type: Number, default: 0 },
    equityOffered: { type: Number }, // percentage
    useOfFunds: { type: String, default: '' },
    pitchSummary: { type: String, default: '' },
    deckUrl: { type: String, default: '' },
    industry: [{ type: String }],
    status: {
      type: String,
      enum: ['open', 'in-discussion', 'funded', 'closed'],
      default: 'open',
    },
    amountCommitted: { type: Number, default: 0 },
    interestedInvestors: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Investor' }],
    deadline: { type: Date },
  },
  { timestamps: true }
);

FundingRequestSchema.index({ title: 'text', pitchSummary: 'text', useOfFunds: 'text', industry: 'text' });

module.exports = mongoose.model('FundingRequest', FundingRequestSchema);
