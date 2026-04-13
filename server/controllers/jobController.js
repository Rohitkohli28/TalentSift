const { validationResult } = require('express-validator');
const Job = require('../models/Job');
const Candidate = require('../models/Candidate');

/**
 * @desc    Create a new job posting
 * @route   POST /api/jobs
 * @access  Private (HR)
 */
const createJob = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { title, description, requiredSkills, experienceRequired, deadline } = req.body;

    const job = await Job.create({
      title,
      description,
      requiredSkills,
      experienceRequired,
      deadline,
      postedBy: req.user._id,
    });

    res.status(201).json(job);
  } catch (error) {
    console.error('Create job error:', error.message);
    res.status(500).json({ message: 'Server error creating job' });
  }
};

/**
 * @desc    Get all job postings
 * @route   GET /api/jobs
 * @access  Private
 */
const getJobs = async (req, res) => {
  try {
    const { status, search } = req.query;

    // Build filter query
    const filter = {};
    if (status) filter.status = status;
    if (search) {
      filter.title = { $regex: search, $options: 'i' };
    }

    const jobs = await Job.find(filter)
      .populate('postedBy', 'name email')
      .sort({ createdAt: -1 });

    // Attach candidate count for each job
    const jobsWithCounts = await Promise.all(
      jobs.map(async (job) => {
        const count = await Candidate.countDocuments({ jobId: job._id });
        return { ...job.toObject(), applicantCount: count };
      })
    );

    res.json(jobsWithCounts);
  } catch (error) {
    console.error('Get jobs error:', error.message);
    res.status(500).json({ message: 'Server error fetching jobs' });
  }
};

/**
 * @desc    Get single job by ID with its applicants
 * @route   GET /api/jobs/:id
 * @access  Private
 */
const getJobById = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id).populate('postedBy', 'name email');

    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    // Fetch all candidates for this job
    const candidates = await Candidate.find({ jobId: job._id }).sort({
      matchScore: -1,
    });

    res.json({ ...job.toObject(), candidates });
  } catch (error) {
    console.error('Get job error:', error.message);
    res.status(500).json({ message: 'Server error fetching job' });
  }
};

/**
 * @desc    Update a job posting
 * @route   PUT /api/jobs/:id
 * @access  Private (HR)
 */
const updateJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    // Update fields
    const { title, description, requiredSkills, experienceRequired, deadline, status } = req.body;

    if (title) job.title = title;
    if (description) job.description = description;
    if (requiredSkills) job.requiredSkills = requiredSkills;
    if (experienceRequired !== undefined) job.experienceRequired = experienceRequired;
    if (deadline) job.deadline = deadline;
    if (status) job.status = status;

    const updated = await job.save();
    res.json(updated);
  } catch (error) {
    console.error('Update job error:', error.message);
    res.status(500).json({ message: 'Server error updating job' });
  }
};

/**
 * @desc    Delete a job posting and all associated candidates
 * @route   DELETE /api/jobs/:id
 * @access  Private (HR)
 */
const deleteJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    // Delete all candidates associated with this job
    await Candidate.deleteMany({ jobId: job._id });

    // Delete the job itself
    await Job.findByIdAndDelete(req.params.id);

    res.json({ message: 'Job and associated candidates deleted successfully' });
  } catch (error) {
    console.error('Delete job error:', error.message);
    res.status(500).json({ message: 'Server error deleting job' });
  }
};

module.exports = { createJob, getJobs, getJobById, updateJob, deleteJob };
