const express = require('express');
const Match = require('../models/Match');
const Startup = require('../models/Startup');
const Investor = require('../models/Investor');
const asyncHandler = require('../middleware/asyncHandler');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Scores how well an investor fits a startup: industry overlap, stage fit, location.
// Returns { score (0-100), reasons[] }.
function scoreMatch(startup, investor) {
  let score = 0;
  const reasons = [];

  const startupIndustries = new Set((startup.industry || []).map((i) => i.toLowerCase()));
  const investorIndustries = new Set((investor.industries || []).map((i) => i.toLowerCase()));
  const sharedIndustries = [...startupIndustries].filter((i) => investorIndustries.has(i));
  if (sharedIndustries.length > 0) {
    score += Math.min(40, sharedIndustries.length * 20);
    reasons.push(`Invests in ${sharedIndustries.join(', ')}`);
  }

  if (investor.preferredStages?.includes(startup.stage)) {
    score += 35;
    reasons.push(`Backs ${startup.stage} stage companies`);
  }

  if (investor.location && startup.location && investor.location.toLowerCase() === startup.location.toLowerCase()) {
    score += 10;
    reasons.push('Same location');
  }

  if (investor.checkSizeMax > 0) {
    score += 15;
    reasons.push(`Check size up to $${Math.round(investor.checkSizeMax / 1000)}K`);
  }

  return { score: Math.min(100, score), reasons };
}

// @route   GET /api/matches/startup/:startupId
// @desc    Top matching investors for a startup, computed live
router.get(
  '/startup/:startupId',
  asyncHandler(async (req, res) => {
    const startup = await Startup.findById(req.params.startupId);
    if (!startup) return res.status(404).json({ message: 'Startup not found' });

    const investors = await Investor.find({});
    const ranked = investors
      .map((investor) => ({ investor, ...scoreMatch(startup, investor) }))
      .filter((m) => m.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 20);

    res.json({ data: ranked });
  })
);

// @route   GET /api/matches/investor/:investorId
// @desc    Top matching startups for an investor, computed live
router.get(
  '/investor/:investorId',
  asyncHandler(async (req, res) => {
    const investor = await Investor.findById(req.params.investorId);
    if (!investor) return res.status(404).json({ message: 'Investor not found' });

    const startups = await Startup.find({ status: 'active' });
    const ranked = startups
      .map((startup) => ({ startup, ...scoreMatch(startup, investor) }))
      .filter((m) => m.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 20);

    res.json({ data: ranked });
  })
);

// @route   POST /api/matches/connect
// @desc    Founder (or investor) turns a suggested match into a real connection request
router.post(
  '/connect',
  protect,
  asyncHandler(async (req, res) => {
    const { startupId, investorId, message = '' } = req.body;
    if (!startupId || !investorId) {
      return res.status(400).json({ message: 'startupId and investorId are required' });
    }

    const [startup, investor] = await Promise.all([
      Startup.findById(startupId),
      Investor.findById(investorId),
    ]);
    if (!startup) return res.status(404).json({ message: 'Startup not found' });
    if (!investor) return res.status(404).json({ message: 'Investor not found' });

    const isFounder = startup.owner.toString() === req.user._id.toString();
    const isInvestor = investor.user?.toString() === req.user._id.toString();
    if (!isFounder && !isInvestor && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only the startup owner or the investor can start a match' });
    }

    const { score, reasons } = scoreMatch(startup, investor);

    let match = await Match.findOne({ startup: startupId, investor: investorId });
    if (match) {
      match.status = 'requested';
      match.message = message;
      await match.save();
    } else {
      match = await Match.create({
        startup: startupId,
        investor: investorId,
        score,
        reasons,
        status: 'requested',
        initiatedBy: req.user._id,
        message,
      });
    }

    res.status(201).json({ match });
  })
);

// @route   GET /api/matches/me
// @desc    Match connections belonging to the logged-in user (as founder or investor)
router.get(
  '/me',
  protect,
  asyncHandler(async (req, res) => {
    const myStartups = await Startup.find({ owner: req.user._id }).select('_id');
    const myInvestor = await Investor.findOne({ user: req.user._id }).select('_id');

    const orClauses = [];
    if (myStartups.length) orClauses.push({ startup: { $in: myStartups.map((s) => s._id) } });
    if (myInvestor) orClauses.push({ investor: myInvestor._id });

    if (orClauses.length === 0) return res.json({ data: [] });

    const matches = await Match.find({ $or: orClauses })
      .populate('startup', 'name logoUrl stage industry')
      .populate('investor', 'firmName logoUrl type')
      .sort('-updatedAt');

    res.json({ data: matches });
  })
);

// @route   PUT /api/matches/:id/status
// @desc    Investor accepts or declines a match request
router.put(
  '/:id/status',
  protect,
  asyncHandler(async (req, res) => {
    const { status } = req.body;
    if (!['accepted', 'declined'].includes(status)) {
      return res.status(400).json({ message: 'status must be accepted or declined' });
    }

    const match = await Match.findById(req.params.id).populate('investor');
    if (!match) return res.status(404).json({ message: 'Match not found' });

    const isInvestor = match.investor.user?.toString() === req.user._id.toString();
    if (!isInvestor && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only the matched investor can respond' });
    }

    match.status = status;
    await match.save();
    res.json({ match });
  })
);

module.exports = router;
