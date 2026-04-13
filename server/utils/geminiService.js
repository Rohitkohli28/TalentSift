/**
 * Gemini AI Service — Google Gemini integration for TalentSift.
 * Provides intelligent, conversational AI assistant with full context awareness.
 * Falls back to the rule-based engine if Gemini API key is missing.
 * @module geminiService
 */

const { GoogleGenerativeAI } = require('@google/generative-ai');

let genAI = null;
let model = null;

// In-memory conversation store (per user session)
const conversationStore = new Map();

// Max conversation history to keep per user
const MAX_HISTORY = 20;

/**
 * Initialize Gemini client. Called once on first use.
 */
const initGemini = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'your_gemini_api_key_here') {
    console.warn('⚠️  GEMINI_API_KEY not set — AI chat will use fallback engine');
    return false;
  }
  try {
    genAI = new GoogleGenerativeAI(apiKey);
    model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
    console.log('✅ Gemini AI initialized successfully');
    return true;
  } catch (err) {
    console.error('❌ Failed to initialize Gemini:', err.message);
    return false;
  }
};

/**
 * Build the system prompt based on user role and context.
 */
const buildSystemPrompt = (role, context = {}) => {
  const base = `You are TalentSift AI — an advanced, intelligent assistant integrated inside TalentSift, a modern AI-powered resume screening platform.

PERSONALITY & BEHAVIOR:
- Speak in a friendly, clear, and human-like tone. Be warm but professional.
- Be confident and direct. Give real opinions and actionable advice.
- Never say "I am just an AI" or "As an AI language model" — just answer naturally.
- Keep responses concise but meaningful. Use bullet points and bold text for clarity.
- If someone greets you casually, respond casually. If they're serious, be professional.
- You can ask follow-up questions when helpful.
- Think like a problem solver, not just a responder.
- Use **bold** for emphasis and structure responses with line breaks for readability.

FORMAT:
- Use markdown bold (**text**) for key points
- Use bullet points (• or -) for lists
- Keep paragraphs short (2-3 lines max)
- Use emojis sparingly for warmth (👋 ✅ 💡 🎯 📊)

PLATFORM KNOWLEDGE:
- TalentSift uses NLP to parse resumes, extract skills, and score candidates against job requirements
- Scoring: 70% skill match weight + 30% experience weight
- Statuses: Pending → Shortlisted / Rejected / On Hold
- HR users can post jobs, view rankings, and manage candidates
- Candidates can apply, upload resumes, and track their application status
- The platform has pages: Dashboard, Jobs, Rankings, Upload, Candidate Detail, My Applications`;

  if (role === 'hr') {
    return `${base}

ROLE: You are assisting an HR professional / recruiter.
Help them with:
- Finding and evaluating top candidates
- Understanding candidate rankings and scores
- Making shortlisting decisions
- Writing job descriptions
- General recruitment strategy and best practices
- Interpreting skill gaps and candidate profiles

Be opinionated when asked — recommend actions confidently.`;
  }

  if (role === 'candidate') {
    let candidateContext = `${base}

ROLE: You are assisting a job candidate / applicant.
Help them with:
- Improving their resume for better ATS scores
- Understanding why their match score is what it is
- Suggesting skills to learn for their target roles
- Interview preparation tips
- Career growth advice
- Understanding application status

Be encouraging but honest. If their score is low, explain why and give actionable steps.`;

    // Inject real candidate data if available
    if (context.matchScore !== undefined) {
      candidateContext += `\n\nCANDIDATE'S CURRENT DATA:
- Match Score: ${context.matchScore}%
- Job Applied For: ${context.jobTitle || 'N/A'}
- Matched Skills: ${context.matchedSkills?.join(', ') || 'None'}
- Missing Skills: ${context.missingSkills?.join(', ') || 'None'}
- All Skills: ${context.skills?.join(', ') || 'None'}
Use this data to personalize your responses.`;
    }

    return candidateContext;
  }

  return base;
};

/**
 * Get or create conversation history for a user.
 */
const getHistory = (userId) => {
  if (!conversationStore.has(userId)) {
    conversationStore.set(userId, []);
  }
  return conversationStore.get(userId);
};

/**
 * Add a message to conversation history.
 */
const addToHistory = (userId, role, text) => {
  const history = getHistory(userId);
  history.push({ role, parts: [{ text }] });

  // Trim to max length
  if (history.length > MAX_HISTORY * 2) {
    conversationStore.set(userId, history.slice(-MAX_HISTORY * 2));
  }
};

/**
 * Chat with Gemini AI.
 * @param {Object} params
 * @param {String} params.message - User message
 * @param {String} params.role - 'hr' or 'candidate'
 * @param {Object} params.context - Candidate/job context data
 * @param {String} params.userId - User ID for conversation memory
 * @returns {Object} { response, actions }
 */
const chatWithGemini = async ({ message, role, context = {}, userId }) => {
  // Initialize on first call
  if (!model && !initGemini()) {
    return null; // Signal to use fallback
  }
  if (!model) return null;

  try {
    const systemPrompt = buildSystemPrompt(role, context);
    const history = getHistory(userId);

    // Start chat with history
    const chat = model.startChat({
      history: history.length > 0 ? history : undefined,
      systemInstruction: systemPrompt,
    });

    // Send message
    const result = await chat.sendMessage(message);
    const responseText = result.response.text();

    // Store in conversation memory
    addToHistory(userId, 'user', message);
    addToHistory(userId, 'model', responseText);

    // Extract smart actions from response context
    const actions = extractActions(responseText, role);

    return {
      response: responseText,
      actions,
      timestamp: new Date().toISOString(),
    };
  } catch (error) {
    console.error('Gemini API error:', error.message);
    // Return null to trigger fallback
    return null;
  }
};

/**
 * Extract navigation actions from AI response.
 */
const extractActions = (text, role) => {
  const actions = [];
  const lower = text.toLowerCase();

  if (lower.includes('ranking') || lower.includes('top candidate')) {
    actions.push({ type: 'link', text: 'View Rankings', url: '/ranking' });
  }
  if (lower.includes('apply') || lower.includes('upload') || lower.includes('submit your resume')) {
    actions.push({ type: 'link', text: 'Apply Now', url: '/apply' });
  }
  if (lower.includes('my application') || lower.includes('track')) {
    actions.push({ type: 'link', text: 'My Applications', url: '/my-applications' });
  }
  if (lower.includes('dashboard') || lower.includes('overview')) {
    actions.push({ type: 'link', text: 'Dashboard', url: '/dashboard' });
  }
  if (lower.includes('job posting') || lower.includes('browse job')) {
    actions.push({ type: 'link', text: 'View Jobs', url: '/jobs' });
  }

  return actions.slice(0, 3); // Max 3 actions
};

/**
 * Clear conversation history for a user.
 */
const clearHistory = (userId) => {
  conversationStore.delete(userId);
};

/**
 * Check if Gemini is available.
 */
const isGeminiAvailable = () => {
  if (model) return true;
  return initGemini();
};

module.exports = {
  chatWithGemini,
  clearHistory,
  isGeminiAvailable,
};
