const express = require('express');
const { body, validationResult } = require('express-validator');
const FundingRequest = require('../models/FundingRequest');
const Startup = require('../models/Startup');
const asyncHandler = require('../middleware/asyncHandler');
const { protect } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/funding-requests
// Query params: q, stage, industry, minAmount, maxAmount, status, page, limit
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { q, stage, industry, minAmount, maxAmount, status, startup, page = 1, limit = 12 } = req.query;
    const filter = {};

    // Used by the dashboard to pull a founder's own funding requests for
    // their startup(s), across any status (not just "open"). Public browsing
    // (no startup filter) still defaults to "open" as before.
    const effectiveStatus = status || (startup ? undefined : 'open');
    if (startup) filter.startup = { $in: startup.split(',') };
    if (effectiveStatus && effectiveStatus !== 'all') filter.status = effectiveStatus;

    if (q) filter.$text = { $search: q };
    if (stage) filter.stage = { $in: stage.split(',') };
    if (industry) filter.industry = { $in: industry.split(',') };
    if (minAmount || maxAmount) {
      filter.amountRequested = {};
      if (minAmount) filter.amountRequested.$gte = Number(minAmount);
      if (maxAmount) filter.amountRequested.$lte = Number(maxAmount);
    }

    const pageNum = Math.max(parseInt(page, 10) || 1, 1);
    const limitNum = Math.min(parseInt(limit, 10) || 12, 50);

    const [data, total] = await Promise.all([
      FundingRequest.find(filter)
        .populate('startup', 'name logoUrl industry stage location')
        .sort('-createdAt')
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum),
      FundingRequest.countDocuments(filter),
    ]);

    res.json({ data, pagination: { total, page: pageNum, limit: limitNum, totalPages: Math.ceil(total / limitNum) } });
  })
);

// @route   GET /api/funding-requests/:id
router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const fundingRequest = await FundingRequest.findById(req.params.id)
      .populate('startup', 'name logoUrl industry stage location website teamSize totalRaised')
      .populate('interestedInvestors', 'firmName logoUrl type');
    if (!fundingRequest) return res.status(404).json({ message: 'Funding request not found' });
    res.json({ fundingRequest });
  })
);

// @route   POST /api/funding-requests
// @desc    Open a funding ask for a startup (owner only)
router.post(
  '/',
  protect,
  [
    body('startup').notEmpty().withMessage('startup id is required'),
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('stage').notEmpty().withMessage('stage is required'),
    body('amountRequested').isNumeric().withMessage('amountRequested must be a number'),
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
      return res.status(403).json({ message: 'Only the startup owner can open a funding request' });
    }

    const fundingRequest = await FundingRequest.create({ ...req.body, createdBy: req.user._id });
    res.status(201).json({ fundingRequest });
  })
);

// @route   PUT /api/funding-requests/:id
router.put(
  '/:id',
  protect,
  asyncHandler(async (req, res) => {
    const fundingRequest = await FundingRequest.findById(req.params.id);
    if (!fundingRequest) return res.status(404).json({ message: 'Funding request not found' });

    if (fundingRequest.createdBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only the creator can edit this funding request' });
    }

    Object.assign(fundingRequest, req.body);
    await fundingRequest.save();
    res.json({ fundingRequest });
  })
);

// @route   POST /api/funding-requests/:id/interest
// @desc    An investor signals interest in a founder's funding request
router.post(
  '/:id/interest',
  protect,
  asyncHandler(async (req, res) => {
    if (!req.user.investorProfile) {
      return res.status(403).json({ message: 'Only investors with a profile can express interest' });
    }
    const fundingRequest = await FundingRequest.findById(req.params.id);
    if (!fundingRequest) return res.status(404).json({ message: 'Funding request not found' });

    const already = fundingRequest.interestedInvestors.some(
      (id) => id.toString() === req.user.investorProfile.toString()
    );
    if (already) {
      fundingRequest.interestedInvestors = fundingRequest.interestedInvestors.filter(
        (id) => id.toString() !== req.user.investorProfile.toString()
      );
    } else {
      fundingRequest.interestedInvestors.push(req.user.investorProfile);
      if (fundingRequest.status === 'open') fundingRequest.status = 'in-discussion';
    }
    await fundingRequest.save();
    res.json({ fundingRequest });
  })
);

// @route   DELETE /api/funding-requests/:id
router.delete(
  '/:id',
  protect,
  asyncHandler(async (req, res) => {
    const fundingRequest = await FundingRequest.findById(req.params.id);
    if (!fundingRequest) return res.status(404).json({ message: 'Funding request not found' });

    if (fundingRequest.createdBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only the creator can delete this funding request' });
    }

    await fundingRequest.deleteOne();
    res.json({ message: 'Funding request deleted' });
  })
);

module.exports = router;
