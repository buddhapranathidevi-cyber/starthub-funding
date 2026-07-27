const express = require('express');
const { body, validationResult } = require('express-validator');
const Investor = require('../models/Investor');
const asyncHandler = require('../middleware/asyncHandler');
const { protect } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/investors
// Query params: q, type, stage, industry, page, limit
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { q, type, stage, industry, page = 1, limit = 12 } = req.query;
    const filter = {};

    if (q) filter.$text = { $search: q };
    if (type) filter.type = { $in: type.split(',') };
    if (stage) filter.preferredStages = { $in: stage.split(',') };
    if (industry) filter.industries = { $in: industry.split(',') };

    const pageNum = Math.max(parseInt(page, 10) || 1, 1);
    const limitNum = Math.min(parseInt(limit, 10) || 12, 50);

    const [investors, total] = await Promise.all([
      Investor.find(filter)
        .sort('-investmentsCount')
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum),
      Investor.countDocuments(filter),
    ]);

    res.json({
      data: investors,
      pagination: { total, page: pageNum, limit: limitNum, totalPages: Math.ceil(total / limitNum) },
    });
  })
);

// @route   GET /api/investors/:id
router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const investor = await Investor.findById(req.params.id).populate(
      'portfolio',
      'name tagline logoUrl stage industry'
    );
    if (!investor) return res.status(404).json({ message: 'Investor not found' });
    res.json({ investor });
  })
);

// @route   POST /api/investors
// @desc    Create an investor profile
router.post(
  '/',
  protect,
  [body('firmName').trim().notEmpty().withMessage('Firm name is required')],
  asyncHandler(async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg });
    }

    const existing = await Investor.findOne({ user: req.user._id });
    if (existing) {
      return res.status(409).json({ message: 'You already have an investor profile' });
    }

    const investor = await Investor.create({ ...req.body, user: req.user._id });
    req.user.investorProfile = investor._id;
    req.user.role = 'investor';
    await req.user.save();

    res.status(201).json({ investor });
  })
);

// @route   PUT /api/investors/:id
router.put(
  '/:id',
  protect,
  asyncHandler(async (req, res) => {
    const investor = await Investor.findById(req.params.id);
    if (!investor) return res.status(404).json({ message: 'Investor not found' });

    const isOwner = investor.user?.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only the owner can edit this investor profile' });
    }

    Object.assign(investor, req.body);
    await investor.save();
    res.json({ investor });
  })
);

module.exports = router;
