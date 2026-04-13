/**
 * AI Controller — handles all AI-powered endpoints.
 * Uses Gemini AI for chat, falls back to rule-based engine.
 * @module aiController
 */

const Candidate = require('../models/Candidate');
const Job = require('../models/Job');
const {
  generateResumeFeedback,
  generateJobMatchFeedback,
  generateHRInsights,
  processChat,
} = require('../utils/aiEngine');
const { chatWithGemini, clearHistory } = require('../utils/geminiService');
const { parseResume } = require('../utils/nlpParser');

/**
 * @desc    Get AI feedback on a resume (text or parsed data)
 * @route   POST /api/ai/resume-feedback
 * @access  Private
 */
const getResumeFeedback = async (req, res) => {
  try {
    const { resumeText, skills, experienceYears, education, certifications, email, phone, linkedIn } = req.body;

    const feedback = generateResumeFeedback({
      resumeText: resumeText || '',
      skills: skills || [],
      experienceYears: experienceYears || 0,
      education: education || '',
      certifications: certifications || [],
      email: email || '',
      phone: phone || '',
      linkedIn: linkedIn || '',
    });

    res.json(feedback);
  } catch (error) {
    console.error('Resume feedback error:', error.message);
    res.status(500).json({ message: 'Server error generating feedback' });
  }
};

/**
 * @desc    Get AI job-match feedback for a candidate-job pair
 * @route   POST /api/ai/job-match-feedback
 * @access  Private
 */
const getJobMatchFeedback = async (req, res) => {
  try {
    const { candidateId, jobId } = req.body;

    let candidate, job;

    if (candidateId) {
      candidate = await Candidate.findById(candidateId);
      if (!candidate) return res.status(404).json({ message: 'Candidate not found' });
    } else {
      candidate = req.body.candidate;
    }

    if (jobId) {
      job = await Job.findById(jobId);
      if (!job) return res.status(404).json({ message: 'Job not found' });
    } else if (candidate?.jobId) {
      job = await Job.findById(candidate.jobId);
    } else {
      job = req.body.job;
    }

    if (!candidate || !job) {
      return res.status(400).json({ message: 'Candidate and Job data are required' });
    }

    const feedback = generateJobMatchFeedback({ candidate, job });
    res.json(feedback);
  } catch (error) {
    console.error('Job match feedback error:', error.message);
    res.status(500).json({ message: 'Server error generating match feedback' });
  }
};

/**
 * @desc    Chat with AI assistant (Gemini-powered with fallback)
 * @route   POST /api/ai/chat
 * @access  Private
 */
const chat = async (req, res) => {
  try {
    const { message } = req.body;
    const role = req.user.role;
    const userId = req.user._id.toString();

    if (!message || !message.trim()) {
      return res.status(400).json({ message: 'Message is required' });
    }

    // Build context for candidate users
    let context = {};
    if (role === 'candidate') {
      const latestApp = await Candidate.findOne({ userId: req.user._id })
        .sort({ createdAt: -1 })
        .populate('jobId', 'title requiredSkills');

      if (latestApp) {
        context = {
          matchScore: latestApp.matchScore,
          matchedSkills: latestApp.matchedSkills,
          missingSkills: latestApp.missingSkills,
          skills: latestApp.skills,
          jobTitle: latestApp.jobId?.title,
        };
      }
    }

    // Try Gemini first
    const geminiResult = await chatWithGemini({ message, role, context, userId });

    if (geminiResult) {
      return res.json(geminiResult);
    }

    // Fallback to rule-based engine
    const fallbackResult = processChat({ message, role, context });
    res.json(fallbackResult);
  } catch (error) {
    console.error('Chat error:', error.message);
    res.status(500).json({ message: 'Server error processing chat' });
  }
};

/**
 * @desc    Clear chat history for current user
 * @route   POST /api/ai/chat/clear
 * @access  Private
 */
const clearChat = async (req, res) => {
  try {
    clearHistory(req.user._id.toString());
    res.json({ message: 'Chat history cleared' });
  } catch (error) {
    res.status(500).json({ message: 'Server error clearing chat' });
  }
};

/**
 * @desc    Get HR AI insights for a candidate
 * @route   POST /api/ai/hr-insights
 * @access  Private (HR only)
 */
const getHRInsights = async (req, res) => {
  try {
    const { candidateId } = req.body;

    if (!candidateId) {
      return res.status(400).json({ message: 'Candidate ID is required' });
    }

    const candidate = await Candidate.findById(candidateId).populate(
      'jobId', 'title requiredSkills experienceRequired'
    );

    if (!candidate) {
      return res.status(404).json({ message: 'Candidate not found' });
    }

    const job = candidate.jobId;
    if (!job) {
      return res.status(404).json({ message: 'Associated job not found' });
    }

    const insights = generateHRInsights({ candidate, job });
    res.json(insights);
  } catch (error) {
    console.error('HR insights error:', error.message);
    res.status(500).json({ message: 'Server error generating insights' });
  }
};

module.exports = { getResumeFeedback, getJobMatchFeedback, chat, clearChat, getHRInsights };
