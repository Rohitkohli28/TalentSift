const express = require('express');
const { body } = require('express-validator');
const {
  createJob,
  getJobs,
  getJobById,
  updateJob,
  deleteJob,
} = require('../controllers/jobController');
const { protect } = require('../middleware/authMiddleware');
const { requireHR } = require('../middleware/roleMiddleware');

const router = express.Router();

// All job routes require authentication
router.use(protect);

// GET /api/jobs — List all jobs (both HR and candidates can view)
router.get('/', getJobs);

// GET /api/jobs/:id — Get single job with applicants
router.get('/:id', getJobById);

// POST /api/jobs — Create a new job posting (HR only)
router.post(
  '/',
  requireHR,
  [
    body('title').notEmpty().withMessage('Job title is required'),
    body('description').notEmpty().withMessage('Job description is required'),
    body('requiredSkills')
      .isArray({ min: 1 })
      .withMessage('At least one skill is required'),
    body('experienceRequired')
      .isNumeric()
      .withMessage('Experience must be a number'),
    body('deadline').isISO8601().withMessage('Valid deadline date is required'),
  ],
  createJob
);

// PUT /api/jobs/:id — Update a job (HR only)
router.put('/:id', requireHR, updateJob);

// DELETE /api/jobs/:id — Delete a job (HR only)
router.delete('/:id', requireHR, deleteJob);

module.exports = router;
