const express = require('express');
const {
  uploadResume,
  getCandidates,
  getCandidateById,
  updateCandidateStatus,
  exportCandidatesCSV,
  getMyApplications,
} = require('../controllers/candidateController');
const { protect } = require('../middleware/authMiddleware');
const { requireHR, requireCandidate } = require('../middleware/roleMiddleware');
const upload = require('../middleware/uploadMiddleware');

const router = express.Router();

// All candidate routes require authentication
router.use(protect);

// POST /api/upload-resume/:jobId — Upload resume (both roles, but candidate auto-links userId)
router.post('/upload-resume/:jobId', upload.single('resume'), uploadResume);

// GET /api/my-applications — Candidate's own applications (Candidate only)
router.get('/my-applications', requireCandidate, getMyApplications);

// GET /api/candidates — List all candidates with filters (HR only)
router.get('/', requireHR, getCandidates);

// GET /api/candidates/export/:jobId — Export candidates as CSV (HR only)
router.get('/export/:jobId', requireHR, exportCandidatesCSV);

// GET /api/candidates/:id — Get single candidate details (HR only)
router.get('/:id', requireHR, getCandidateById);

// PATCH /api/candidates/:id/status — Update candidate status (HR only)
router.patch('/:id/status', requireHR, updateCandidateStatus);

module.exports = router;
