const express = require('express');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const asyncHandler = require('../middleware/asyncHandler');
const { protect } = require('../middleware/auth');

const router = express.Router();

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

// @route   POST /api/auth/register
// @desc    Register a new user
router.post(
  '/register',
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('A valid email is required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('role').optional().isIn(['founder', 'investor', 'jobseeker']),
  ],
  asyncHandler(async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg, errors: errors.array() });
    }

    const { name, email, password, role } = req.body;
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists' });
    }

    const user = await User.create({ name, email, password, role });
    const token = signToken(user._id);
    res.status(201).json({ token, user: user.toSafeObject() });
  })
);

// @route   POST /api/auth/login
// @desc    Authenticate user and return token
router.post(
  '/login',
  [body('email').isEmail(), body('password').notEmpty()],
  asyncHandler(async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const { email, password } = req.body;
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = signToken(user._id);
    res.json({ token, user: user.toSafeObject() });
  })
);

// Fields populated onto the logged-in user so the frontend (dashboard, forms,
// dropdowns) always has real objects to render instead of bare ObjectIds.
const populateMe = (query) =>
  query
    .populate('startups', 'name tagline industry stage location teamSize totalRaised hiring logoUrl')
    .populate('savedStartups', 'name tagline industry stage location logoUrl')
    .populate('savedJobs', 'title location employmentType remotePolicy salaryMin salaryMax startup')
    .populate('investorProfile', 'firmName type checkSizeMin checkSizeMax preferredStages industries');

// @route   GET /api/auth/me
// @desc    Get the currently authenticated user
router.get(
  '/me',
  protect,
  asyncHandler(async (req, res) => {
    const user = await populateMe(User.findById(req.user._id));
    res.json({ user: user.toSafeObject() });
  })
);

module.exports = router;
