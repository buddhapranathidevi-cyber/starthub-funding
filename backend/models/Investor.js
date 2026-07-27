const mongoose = require('mongoose');

const InvestorSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    firmName: { type: String, required: true, trim: true },
    logoUrl: { type: String, default: '' },
    type: {
      type: String,
      enum: ['angel', 'vc-firm', 'accelerator', 'corporate-vc', 'family-office'],
      default: 'vc-firm',
    },
    description: { type: String, default: '' },
    website: { type: String, default: '' },
    location: { type: String, default: '' },
    checkSizeMin: { type: Number, default: 0 },
    checkSizeMax: { type: Number, default: 0 },
    preferredStages: [
      {
        type: String,
        enum: ['idea', 'pre-seed', 'seed', 'series-a', 'series-b', 'series-c+'],
      },
    ],
    industries: [{ type: String }],
    portfolio: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Startup' }],
    investmentsCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

InvestorSchema.index({ firmName: 'text', description: 'text', industries: 'text' });

module.exports = mongoose.model('Investor', InvestorSchema);
