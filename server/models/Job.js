const mongoose = require('mongoose');

/**
 * Job Schema — represents a job posting created by HR
 * @property {String} title - Job title (e.g., "Frontend Developer")
 * @property {String} description - Full job description
 * @property {[String]} requiredSkills - Array of required skill tags
 * @property {Number} experienceRequired - Minimum years of experience
 * @property {Date} deadline - Application deadline
 * @property {String} status - Active or Closed
 * @property {ObjectId} postedBy - Reference to the HR user who posted
 */
const jobSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Job description is required'],
    },
    requiredSkills: {
      type: [String],
      required: [true, 'At least one skill is required'],
      validate: {
        validator: (v) => v.length > 0,
        message: 'At least one required skill must be specified',
      },
    },
    experienceRequired: {
      type: Number,
      required: [true, 'Experience requirement is required'],
      min: 0,
    },
    deadline: {
      type: Date,
      required: [true, 'Deadline is required'],
    },
    status: {
      type: String,
      enum: ['Active', 'Closed'],
      default: 'Active',
    },
    postedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Job', jobSchema);
