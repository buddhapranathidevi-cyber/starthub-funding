const express = require('express');
const User = require('../models/User');
const asyncHandler = require('../middleware/asyncHandler');
const { protect } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/users/:id
// @desc    Public profile view
router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const user = await User.findById(req.params.id).populate('startups', 'name tagline logoUrl stage');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ user: user.toSafeObject() });
  })
);

// @route   PUT /api/users/me
// @desc    Update own profile
router.put(
  '/me',
  protect,
  asyncHandler(async (req, res) => {
    const allowedFields = ['name', 'headline', 'location', 'avatarUrl', 'bio', 'linkedIn', 'website', 'skills'];
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) req.user[field] = req.body[field];
    });
    await req.user.save();
    res.json({ user: req.user.toSafeObject() });
  })
);

// @route   POST /api/users/me/save-startup/:startupId
// @desc    Bookmark a startup
router.post(
  '/me/save-startup/:startupId',
  protect,
  asyncHandler(async (req, res) => {
    const { startupId } = req.params;
    const already = req.user.savedStartups.some((id) => id.toString() === startupId);
    if (already) {
      req.user.savedStartups = req.user.savedStartups.filter((id) => id.toString() !== startupId);
    } else {
      req.user.savedStartups.push(startupId);
    }
    await req.user.save();
    res.json({ savedStartups: req.user.savedStartups });
  })
);

// @route   POST /api/users/me/save-job/:jobId
// @desc    Bookmark a job
router.post(
  '/me/save-job/:jobId',
  protect,
  asyncHandler(async (req, res) => {
    const { jobId } = req.params;
    const already = req.user.savedJobs.some((id) => id.toString() === jobId);
    if (already) {
      req.user.savedJobs = req.user.savedJobs.filter((id) => id.toString() !== jobId);
    } else {
      req.user.savedJobs.push(jobId);
    }
    await req.user.save();
    res.json({ savedJobs: req.user.savedJobs });
  })
);

module.exports = router;
