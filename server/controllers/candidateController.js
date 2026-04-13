const Candidate = require('../models/Candidate');
const Job = require('../models/Job');
const { parseResume } = require('../utils/nlpParser');
const { scoreCandidate } = require('../utils/scorer');
const { createObjectCsvWriter } = require('csv-writer');
const path = require('path');
const fs = require('fs');

/**
 * @desc    Upload resume, parse it, score candidate against job, save to DB
 * @route   POST /api/upload-resume/:jobId
 * @access  Protected (candidates upload their own; HR can upload for others)
 */
const uploadResume = async (req, res) => {
  try {
    const { jobId } = req.params;
    const { name, email, phone, linkedIn } = req.body;

    // Validate job exists
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    // Validate file was uploaded
    if (!req.file) {
      return res.status(400).json({ message: 'Resume file is required' });
    }

    // Parse the uploaded resume using NLP
    const filePath = req.file.path;
    const parsed = await parseResume(filePath);

    // Use form data for name/email/phone if provided, else use parsed values
    const candidateData = {
      name: name || parsed.name || 'Unknown',
      email: email || parsed.email || '',
      phone: phone || parsed.phone || '',
      linkedIn: linkedIn || parsed.linkedIn || '',
      skills: parsed.skills,
      experienceYears: parsed.experienceYears,
      education: parsed.education,
      certifications: parsed.certifications,
      resumeURL: filePath,
      jobId: job._id,
    };

    // Score the candidate against the job requirements
    const scoring = scoreCandidate(job, candidateData);
    candidateData.matchScore = scoring.matchScore;
    candidateData.matchedSkills = scoring.matchedSkills;
    candidateData.missingSkills = scoring.missingSkills;

    // If user is authenticated and is a candidate, auto-link their userId
    if (req.user && req.user.role === 'candidate') {
      candidateData.userId = req.user._id;
      // Use user's name/email if not provided in form
      if (!candidateData.name || candidateData.name === 'Unknown') {
        candidateData.name = req.user.name;
      }
      if (!candidateData.email) {
        candidateData.email = req.user.email;
      }
    }

    // Save candidate to database
    const candidate = await Candidate.create(candidateData);

    res.status(201).json({
      message: 'Resume uploaded and analyzed successfully',
      candidate,
    });
  } catch (error) {
    console.error('Upload resume error:', error.message);
    res.status(500).json({ message: 'Server error processing resume' });
  }
};

/**
 * @desc    Get all candidates with filtering & search
 * @route   GET /api/candidates
 * @access  Private
 */
const getCandidates = async (req, res) => {
  try {
    const {
      jobId,
      status,
      minScore,
      maxScore,
      minExp,
      maxExp,
      search,
      skill,
      sortBy = 'matchScore',
      order = 'desc',
      page = 1,
      limit = 20,
    } = req.query;

    // Build filter query
    const filter = {};
    if (jobId) filter.jobId = jobId;
    if (status) filter.status = status;

    // Score range filter
    if (minScore || maxScore) {
      filter.matchScore = {};
      if (minScore) filter.matchScore.$gte = parseInt(minScore);
      if (maxScore) filter.matchScore.$lte = parseInt(maxScore);
    }

    // Experience range filter
    if (minExp || maxExp) {
      filter.experienceYears = {};
      if (minExp) filter.experienceYears.$gte = parseInt(minExp);
      if (maxExp) filter.experienceYears.$lte = parseInt(maxExp);
    }

    // Search by name, email, or skill
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { skills: { $regex: search, $options: 'i' } },
      ];
    }

    // Filter by specific skill
    if (skill) {
      filter.skills = { $regex: skill, $options: 'i' };
    }

    // Sort configuration
    const sortConfig = {};
    sortConfig[sortBy] = order === 'asc' ? 1 : -1;

    // Pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [candidates, total] = await Promise.all([
      Candidate.find(filter)
        .populate('jobId', 'title')
        .sort(sortConfig)
        .skip(skip)
        .limit(parseInt(limit)),
      Candidate.countDocuments(filter),
    ]);

    res.json({
      candidates,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
    });
  } catch (error) {
    console.error('Get candidates error:', error.message);
    res.status(500).json({ message: 'Server error fetching candidates' });
  }
};

/**
 * @desc    Get single candidate by ID
 * @route   GET /api/candidates/:id
 * @access  Private
 */
const getCandidateById = async (req, res) => {
  try {
    const candidate = await Candidate.findById(req.params.id).populate(
      'jobId',
      'title requiredSkills experienceRequired'
    );

    if (!candidate) {
      return res.status(404).json({ message: 'Candidate not found' });
    }

    res.json(candidate);
  } catch (error) {
    console.error('Get candidate error:', error.message);
    res.status(500).json({ message: 'Server error fetching candidate' });
  }
};

/**
 * @desc    Update candidate status (Shortlisted/Rejected/On Hold)
 * @route   PATCH /api/candidates/:id/status
 * @access  Private (HR)
 */
const updateCandidateStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['Pending', 'Shortlisted', 'Rejected', 'On Hold'];

    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({
        message: `Invalid status. Must be one of: ${validStatuses.join(', ')}`,
      });
    }

    const candidate = await Candidate.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!candidate) {
      return res.status(404).json({ message: 'Candidate not found' });
    }

    res.json(candidate);
  } catch (error) {
    console.error('Update status error:', error.message);
    res.status(500).json({ message: 'Server error updating status' });
  }
};

/**
 * @desc    Export candidates for a job as CSV
 * @route   GET /api/candidates/export/:jobId
 * @access  Private (HR)
 */
const exportCandidatesCSV = async (req, res) => {
  try {
    const { jobId } = req.params;

    const candidates = await Candidate.find({ jobId }).sort({
      matchScore: -1,
    });

    if (candidates.length === 0) {
      return res.status(404).json({ message: 'No candidates found for this job' });
    }

    // Create CSV file
    const csvPath = path.join(__dirname, '..', 'exports', `candidates_${jobId}.csv`);

    // Ensure exports directory exists
    const exportsDir = path.join(__dirname, '..', 'exports');
    if (!fs.existsSync(exportsDir)) {
      fs.mkdirSync(exportsDir, { recursive: true });
    }

    const csvWriter = createObjectCsvWriter({
      path: csvPath,
      header: [
        { id: 'rank', title: 'Rank' },
        { id: 'name', title: 'Name' },
        { id: 'email', title: 'Email' },
        { id: 'phone', title: 'Phone' },
        { id: 'matchScore', title: 'Match Score (%)' },
        { id: 'skills', title: 'Skills' },
        { id: 'experienceYears', title: 'Experience (Years)' },
        { id: 'education', title: 'Education' },
        { id: 'matchedSkills', title: 'Matched Skills' },
        { id: 'missingSkills', title: 'Missing Skills' },
        { id: 'status', title: 'Status' },
      ],
    });

    const records = candidates.map((c, i) => ({
      rank: i + 1,
      name: c.name,
      email: c.email,
      phone: c.phone,
      matchScore: c.matchScore,
      skills: c.skills.join(', '),
      experienceYears: c.experienceYears,
      education: c.education,
      matchedSkills: c.matchedSkills.join(', '),
      missingSkills: c.missingSkills.join(', '),
      status: c.status,
    }));

    await csvWriter.writeRecords(records);

    // Send file as download
    res.download(csvPath, `candidates_export.csv`, (err) => {
      // Clean up temp file after download
      if (fs.existsSync(csvPath)) {
        fs.unlinkSync(csvPath);
      }
    });
  } catch (error) {
    console.error('Export CSV error:', error.message);
    res.status(500).json({ message: 'Server error exporting candidates' });
  }
};

/**
 * @desc    Get logged-in candidate's own applications
 * @route   GET /api/my-applications
 * @access  Private (Candidate only)
 */
const getMyApplications = async (req, res) => {
  try {
    const applications = await Candidate.find({ userId: req.user._id })
      .populate('jobId', 'title requiredSkills experienceRequired deadline')
      .sort({ createdAt: -1 });

    res.json(applications);
  } catch (error) {
    console.error('My applications error:', error.message);
    res.status(500).json({ message: 'Server error fetching applications' });
  }
};

module.exports = {
  uploadResume,
  getCandidates,
  getCandidateById,
  updateCandidateStatus,
  exportCandidatesCSV,
  getMyApplications,
};
