const express = require('express');
const Anthropic = require('@anthropic-ai/sdk');
const ChatMessage = require('../models/ChatMessage');
const asyncHandler = require('../middleware/asyncHandler');
const { protect } = require('../middleware/auth');

const router = express.Router();

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const SYSTEM_PROMPT = `You are the StartupHub Assistant, embedded in a startup/investor/hiring platform.
You help founders sharpen their pitch and funding requests, help jobseekers with applications and
career questions, and help investors think through deal fit. Keep answers concise, practical, and
specific to startups, fundraising, hiring, and careers. If asked something unrelated to the platform,
answer briefly and steer back to how StartupHub can help.`;

const HISTORY_LIMIT = 20;

// @route   GET /api/chat/history
// @desc    Get the logged-in user's recent chat history
router.get(
  '/history',
  protect,
  asyncHandler(async (req, res) => {
    const messages = await ChatMessage.find({ user: req.user._id })
      .sort('-createdAt')
      .limit(HISTORY_LIMIT);
    res.json({ data: messages.reverse() });
  })
);

// @route   POST /api/chat
// @desc    Send a message to the AI assistant and get a reply
router.post(
  '/',
  protect,
  asyncHandler(async (req, res) => {
    const { message } = req.body;
    if (!message || !message.trim()) {
      return res.status(400).json({ message: 'message is required' });
    }
    if (!process.env.ANTHROPIC_API_KEY) {
      return res.status(503).json({ message: 'AI assistant is not configured on this server' });
    }

    const priorMessages = await ChatMessage.find({ user: req.user._id })
      .sort('-createdAt')
      .limit(HISTORY_LIMIT);
    const history = priorMessages.reverse().map((m) => ({ role: m.role, content: m.content }));

    await ChatMessage.create({ user: req.user._id, role: 'user', content: message });

    let response;
    try {
      response = await anthropic.messages.create({
        model: process.env.ANTHROPIC_MODEL || 'claude-sonnet-4-6',
        max_tokens: 600,
        system: SYSTEM_PROMPT,
        messages: [...history, { role: 'user', content: message }],
      });
    } catch (apiErr) {
      // Surface a clear message instead of letting this bubble up as a
      // generic 500 with no explanation (bad API key, wrong model name,
      // rate limit, etc. all land here).
      console.error('Anthropic API error:', apiErr?.status, apiErr?.message);
      const status = apiErr?.status === 401 ? 503 : 502;
      return res.status(status).json({
        message:
          apiErr?.status === 401
            ? 'AI assistant is not configured correctly on this server (invalid API key).'
            : 'The AI assistant is temporarily unavailable. Please try again.',
      });
    }

    const replyText = response.content
      .filter((block) => block.type === 'text')
      .map((block) => block.text)
      .join('\n')
      .trim();

    const assistantMessage = await ChatMessage.create({
      user: req.user._id,
      role: 'assistant',
      content: replyText || "Sorry, I couldn't generate a reply just now.",
    });

    res.status(201).json({ reply: assistantMessage });
  })
);

// @route   DELETE /api/chat/history
// @desc    Clear the logged-in user's chat history
router.delete(
  '/history',
  protect,
  asyncHandler(async (req, res) => {
    await ChatMessage.deleteMany({ user: req.user._id });
    res.json({ message: 'Chat history cleared' });
  })
);

module.exports = router;
