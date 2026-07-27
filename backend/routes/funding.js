const express = require('express');
const { body, validationResult } = require('express-validator');
const FundingRound = require('../models/FundingRound');
const Startup = require('../models/Startup');
const Investor = require('../models/Investor');
const asyncHandler = require('../middleware/asyncHandler');
const { protect } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/funding
// @desc    Recent funding rounds across the platform (like a funding feed/ticker)
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { limit = 20 } = req.query;
    const rounds = await FundingRound.find({})
      .populate('startup', 'name logoUrl industry')
      .populate('leadInvestor', 'firmName logoUrl')
      .sort('-announcedDate')
      .limit(Math.min(parseInt(limit, 10) || 20, 100));
    res.json({ data: rounds });
  })
);

// @route   POST /api/funding
// @desc    Record a new funding round for a startup (owner/admin only)
router.post(
  '/',
  protect,
  [
    body('startup').notEmpty().withMessage('startup id is required'),
    body('roundType').notEmpty(),
    body('amount').isNumeric().withMessage('amount must be a number'),
  ],
  asyncHandler(async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg });
    }

    const startup = await Startup.findById(req.body.startup);
    if (!startup) return res.status(404).json({ message: 'Startup not found' });

    const isOwner = startup.owner.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only the startup owner can log a funding round' });
    }

    const round = await FundingRound.create(req.body);
    startup.fundingRounds.push(round._id);
    startup.totalRaised += Number(req.body.amount);
    if (req.body.roundType) startup.stage = req.body.roundType;
    await startup.save();

    if (Array.isArray(req.body.investors)) {
      await Investor.updateMany(
        { _id: { $in: req.body.investors } },
        { $addToSet: { portfolio: startup._id }, $inc: { investmentsCount: 1 } }
      );
    }

    res.status(201).json({ round });
  })
);

module.exports = router;
