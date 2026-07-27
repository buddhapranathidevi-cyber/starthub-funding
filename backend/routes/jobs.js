const express = require('express');
const { body, validationResult } = require('express-validator');
const Job = require('../models/Job');
const Startup = require('../models/Startup');
const Application = require('../models/Application');
const asyncHandler = require('../middleware/asyncHandler');
const { protect } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/jobs
// Query params: q, remotePolicy, employmentType, location, page, limit
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { q, remotePolicy, employmentType, location, startup, status, page = 1, limit = 12 } = req.query;
    const effectiveStatus = status || (startup ? undefined : 'open');
    const filter = {};
    if (effectiveStatus && effectiveStatus !== 'all') filter.status = effectiveStatus;

    // Used by the dashboard to pull the jobs a founder posted for their own
    // startup(s), across any status (not just "open").
    if (startup) filter.startup = { $in: startup.split(',') };

    if (q) filter.$text = { $search: q };
    if (remotePolicy) filter.remotePolicy = remotePolicy;
    if (employmentType) filter.employmentType = employmentType;
    if (location) filter.location = { $regex: location, $options: 'i' };

    const pageNum = Math.max(parseInt(page, 10) || 1, 1);
    const limitNum = Math.min(parseInt(limit, 10) || 12, 50);

    const [jobs, total] = await Promise.all([
      Job.find(filter)
        .populate('startup', 'name logoUrl industry stage location')
        .sort('-createdAt')
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum),
      Job.countDocuments(filter),
    ]);

    res.json({ data: jobs, pagination: { total, page: pageNum, limit: limitNum, totalPages: Math.ceil(total / limitNum) } });
  })
);

// @route   GET /api/jobs/:id
router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const job = await Job.findById(req.params.id).populate('startup', 'name logoUrl industry stage location website');
    if (!job) return res.status(404).json({ message: 'Job not found' });
    res.json({ job });
  })
);

// @route   POST /api/jobs
// @desc    Post a job under a startup (must be owner/founder of that startup)
router.post(
  '/',
  protect,
  [
    body('startup').notEmpty().withMessage('startup id is required'),
    body('title').trim().notEmpty().withMessage('Job title is required'),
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
      return res.status(403).json({ message: 'Only the startup owner can post jobs for it' });
    }

    const job = await Job.create({ ...req.body, postedBy: req.user._id });
    startup.hiring = true;
    await startup.save();

    res.status(201).json({ job });
  })
);

// @route   POST /api/jobs/:id/apply
// @desc    Apply to a job as the logged-in user (creates an Application record)
router.post(
  '/:id/apply',
  protect,
  asyncHandler(async (req, res) => {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found' });

    if (job.status !== 'open') {
      return res.status(400).json({ message: 'This role is no longer accepting applications' });
    }

    try {
      const application = await Application.create({
        job: job._id,
        startup: job.startup,
        applicant: req.user._id,
        note: req.body.note || '',
        resumeUrl: req.body.resumeUrl || '',
        statusHistory: [{ status: 'submitted' }],
      });

      job.applicantCount += 1;
      await job.save();

      res.status(201).json({ message: 'Application submitted', application });
    } catch (err) {
      if (err.code === 11000) {
        return res.status(409).json({ message: 'You already applied to this job' });
      }
      throw err;
    }
  })
);

// @route   GET /api/jobs/:id/applications
// @desc    List applicants for a job (poster/admin only)
router.get(
  '/:id/applications',
  protect,
  asyncHandler(async (req, res) => {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found' });

    if (job.postedBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only the poster can view applicants for this job' });
    }

    const applications = await Application.find({ job: job._id })
      .populate('applicant', 'name email avatarUrl headline location skills')
      .sort('-createdAt');

    res.json({ data: applications });
  })
);

// @route   PUT /api/jobs/:id
router.put(
  '/:id',
  protect,
  asyncHandler(async (req, res) => {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found' });

    if (job.postedBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only the poster can edit this job' });
    }

    Object.assign(job, req.body);
    await job.save();
    res.json({ job });
  })
);

// @route   DELETE /api/jobs/:id
router.delete(
  '/:id',
  protect,
  asyncHandler(async (req, res) => {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found' });

    if (job.postedBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only the poster can delete this job' });
    }

    await job.deleteOne();
    res.json({ message: 'Job deleted' });
  })
);

module.exports = router;
