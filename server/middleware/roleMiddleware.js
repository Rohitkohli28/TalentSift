/**
 * Role-based access middleware.
 * Must be used AFTER the protect middleware from authMiddleware.js.
 * @module roleMiddleware
 */

/**
 * Restrict access to HR users only.
 * @param {Object} req - Express request (must have req.user from protect)
 * @param {Object} res - Express response
 * @param {Function} next - Next middleware
 */
const requireHR = (req, res, next) => {
  if (req.user.role !== 'hr') {
    return res.status(403).json({ message: 'HR access only' });
  }
  next();
};

/**
 * Restrict access to Candidate users only.
 * @param {Object} req - Express request (must have req.user from protect)
 * @param {Object} res - Express response
 * @param {Function} next - Next middleware
 */
const requireCandidate = (req, res, next) => {
  if (req.user.role !== 'candidate') {
    return res.status(403).json({ message: 'Candidate access only' });
  }
  next();
};

module.exports = { requireHR, requireCandidate };
