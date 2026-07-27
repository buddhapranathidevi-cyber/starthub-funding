const express = require('express');
const { body, validationResult } = require('express-validator');
const Application = require('../models/Application');
const Job = require('../models/Job');
const asyncHandler = require('../middleware/asyncHandler');
const { protect } = require('../middleware/auth');

const router = express.Router();

const STATUSES = ['submitted', 'reviewing', 'interview', 'offer', 'rejected', 'withdrawn'];

// @route   GET /api/applications/me
// @desc    All applications submitted by the logged-in user
router.get(
  '/me',
  protect,
  asyncHandler(async (req, res) => {
    const applications = await Application.find({ applicant: req.user._id })
      .populate('job', 'title location remotePolicy employmentType status')
      .populate('startup', 'name logoUrl')
      .sort('-createdAt');

    res.json({ data: applications });
  })
);

// @route   GET /api/applications/:id
router.get(
  '/:id',
  protect,
  asyncHandler(async (req, res) => {
    const application = await Application.findById(req.params.id)
      .populate('job', 'title postedBy')
      .populate('startup', 'name logoUrl owner')
      .populate('applicant', 'name email avatarUrl headline location skills');
    if (!application) return res.status(404).json({ message: 'Application not found' });

    const isApplicant = application.applicant._id.toString() === req.user._id.toString();
    const isPoster = application.job.postedBy.toString() === req.user._id.toString();
    if (!isApplicant && !isPoster && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to view this application' });
    }

    res.json({ application });
  })
);

// @route   PUT /api/applications/:id/status
// @desc    Founder/poster moves an applicant through the pipeline
router.put(
  '/:id/status',
  protect,
  [body('status').isIn(STATUSES).withMessage(`status must be one of: ${STATUSES.join(', ')}`)],
  asyncHandler(async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg });
    }

    const application = await Application.findById(req.params.id).populate('job', 'postedBy');
    if (!application) return res.status(404).json({ message: 'Application not found' });

    const isPoster = application.job.postedBy.toString() === req.user._id.toString();
    if (!isPoster && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only the job poster can update application status' });
    }

    application.status = req.body.status;
    application.statusHistory.push({ status: req.body.status });
    await application.save();

    res.json({ application });
  })
);

// @route   DELETE /api/applications/:id
// @desc    Applicant withdraws their own application
router.delete(
  '/:id',
  protect,
  asyncHandler(async (req, res) => {
    const application = await Application.findById(req.params.id);
    if (!application) return res.status(404).json({ message: 'Application not found' });

    if (application.applicant.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only the applicant can withdraw this application' });
    }

    application.status = 'withdrawn';
    application.statusHistory.push({ status: 'withdrawn' });
    await application.save();

    await Job.findByIdAndUpdate(application.job, { $inc: { applicantCount: -1 } });

    res.json({ message: 'Application withdrawn' });
  })
);

module.exports = router;
