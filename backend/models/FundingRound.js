const mongoose = require('mongoose');

const FundingRoundSchema = new mongoose.Schema(
  {
    startup: { type: mongoose.Schema.Types.ObjectId, ref: 'Startup', required: true },
    roundType: {
      type: String,
      enum: ['pre-seed', 'seed', 'series-a', 'series-b', 'series-c+', 'debt', 'grant'],
      required: true,
    },
    amount: { type: Number, required: true },
    currency: { type: String, default: 'USD' },
    announcedDate: { type: Date, default: Date.now },
    investors: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Investor' }],
    leadInvestor: { type: mongoose.Schema.Types.ObjectId, ref: 'Investor' },
    valuation: { type: Number },
    sourceUrl: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('FundingRound', FundingRoundSchema);
