const mongoose = require('mongoose');

/**
 * Candidate Schema — represents a job applicant with parsed resume data
 * @property {String} name - Candidate full name
 * @property {String} email - Contact email
 * @property {String} phone - Contact phone number
 * @property {String} linkedIn - LinkedIn profile URL
 * @property {[String]} skills - Extracted skills from resume
 * @property {Number} experienceYears - Parsed years of experience
 * @property {String} education - Education details
 * @property {[String]} certifications - List of certifications
 * @property {String} resumeURL - Path to uploaded resume file
 * @property {Number} matchScore - AI-computed match score (0-100)
 * @property {[String]} matchedSkills - Skills matching job requirements (green)
 * @property {[String]} missingSkills - Missing required skills (red)
 * @property {String} status - Application status
 * @property {ObjectId} jobId - Reference to the applied job
 */
const candidateSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Candidate name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      lowercase: true,
      trim: true,
    },
    phone: {
      type: String,
      default: '',
    },
    linkedIn: {
      type: String,
      default: '',
    },
    skills: {
      type: [String],
      default: [],
    },
    experienceYears: {
      type: Number,
      default: 0,
    },
    education: {
      type: String,
      default: '',
    },
    certifications: {
      type: [String],
      default: [],
    },
    resumeURL: {
      type: String,
      default: '',
    },
    matchScore: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    matchedSkills: {
      type: [String],
      default: [],
    },
    missingSkills: {
      type: [String],
      default: [],
    },
    status: {
      type: String,
      enum: ['Pending', 'Shortlisted', 'Rejected', 'On Hold'],
      default: 'Pending',
    },
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Candidate', candidateSchema);
