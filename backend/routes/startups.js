const express = require('express');
const { body, validationResult } = require('express-validator');
const Startup = require('../models/Startup');
const Job = require('../models/Job');
const asyncHandler = require('../middleware/asyncHandler');
const { protect, optionalAuth } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/startups
// @desc    List/search startups with filters + pagination
// Query params: q, industry, stage, location, hiring, page, limit, sort
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { q, industry, stage, location, hiring, page = 1, limit = 12, sort = '-createdAt' } = req.query;
    const filter = {};

    if (q) filter.$text = { $search: q };
    if (industry) filter.industry = { $in: industry.split(',') };
    if (stage) filter.stage = { $in: stage.split(',') };
    if (location) filter.location = { $regex: location, $options: 'i' };
    if (hiring === 'true') filter.hiring = true;

    const pageNum = Math.max(parseInt(page, 10) || 1, 1);
    const limitNum = Math.min(parseInt(limit, 10) || 12, 50);

    const [startups, total] = await Promise.all([
      Startup.find(filter)
        .populate('founders', 'name headline avatarUrl')
        .sort(sort)
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum),
      Startup.countDocuments(filter),
    ]);

    res.json({
      data: startups,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  })
);

// @route   GET /api/startups/:id
router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const startup = await Startup.findById(req.params.id)
      .populate('founders', 'name headline avatarUrl location')
      .populate('owner', 'name email')
      .populate({
        path: 'fundingRounds',
        populate: [{ path: 'investors', select: 'firmName logoUrl' }, { path: 'leadInvestor', select: 'firmName logoUrl' }],
      });

    if (!startup) return res.status(404).json({ message: 'Startup not found' });

    const jobs = await Job.find({ startup: startup._id, status: 'open' });

    res.json({ startup, jobs });
  })
);

// @route   POST /api/startups
// @desc    Create a startup profile (founder/admin only)
router.post(
  '/',
  protect,
  [
    body('name').trim().notEmpty().withMessage('Startup name is required'),
    body('tagline').trim().notEmpty().withMessage('Tagline is required'),
  ],
  asyncHandler(async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg });
    }

    const startup = await Startup.create({
      ...req.body,
      owner: req.user._id,
      founders: req.body.founders?.length ? req.body.founders : [req.user._id],
    });

    req.user.startups.push(startup._id);
    await req.user.save();

    res.status(201).json({ startup });
  })
);

// @route   PUT /api/startups/:id
// @desc    Update a startup profile (owner or admin only)
router.put(
  '/:id',
  protect,
  asyncHandler(async (req, res) => {
    const startup = await Startup.findById(req.params.id);
    if (!startup) return res.status(404).json({ message: 'Startup not found' });

    const isOwner = startup.owner.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only the owner can edit this startup' });
    }

    Object.assign(startup, req.body);
    await startup.save();
    res.json({ startup });
  })
);

// @route   DELETE /api/startups/:id
router.delete(
  '/:id',
  protect,
  asyncHandler(async (req, res) => {
    const startup = await Startup.findById(req.params.id);
    if (!startup) return res.status(404).json({ message: 'Startup not found' });

    const isOwner = startup.owner.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only the owner can delete this startup' });
    }

    await startup.deleteOne();
    res.json({ message: 'Startup deleted' });
  })
);

module.exports = router;
