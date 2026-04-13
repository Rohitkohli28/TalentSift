const express = require('express');
const {
  getResumeFeedback,
  getJobMatchFeedback,
  chat,
  clearChat,
  getHRInsights,
} = require('../controllers/aiController');
const { protect } = require('../middleware/authMiddleware');
const { requireHR } = require('../middleware/roleMiddleware');

const router = express.Router();

// All AI routes require authentication
router.use(protect);

// POST /api/ai/resume-feedback — Get AI resume analysis (both roles)
router.post('/resume-feedback', getResumeFeedback);

// POST /api/ai/job-match-feedback — Get job match analysis (both roles)
router.post('/job-match-feedback', getJobMatchFeedback);

// POST /api/ai/chat — Chat with AI assistant (both roles)
router.post('/chat', chat);

// POST /api/ai/chat/clear — Clear chat history
router.post('/chat/clear', clearChat);

// POST /api/ai/hr-insights — Get HR-only candidate insights
router.post('/hr-insights', requireHR, getHRInsights);

module.exports = router;
