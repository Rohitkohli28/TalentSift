/**
 * Seed Script — Populates MongoDB with sample job postings.
 * No hardcoded users — all users must self-register.
 *
 * Creates:
 * - 3 Job postings (Frontend Dev, Backend Dev, Data Analyst)
 *   (using a system ObjectId as postedBy placeholder)
 *
 * Usage: node seed.js
 */

const mongoose = require('mongoose');
require('dotenv').config();

const Job = require('./models/Job');
const Candidate = require('./models/Candidate');
const User = require('./models/User');

const seedData = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Job.deleteMany({});
    await Candidate.deleteMany({});
    console.log('🗑️  Cleared existing data');

    // Create a placeholder ObjectId for postedBy (no real user)
    const systemId = new mongoose.Types.ObjectId();

    // ==================
    // Seed Jobs
    // ==================
    const jobs = await Job.create([
      {
        title: 'Senior Frontend Developer',
        description:
          'We are looking for an experienced Frontend Developer proficient in React, TypeScript, and modern CSS frameworks. You will build premium SaaS interfaces with smooth animations and responsive layouts.',
        requiredSkills: ['React', 'TypeScript', 'Tailwind', 'JavaScript', 'HTML', 'CSS', 'Redux', 'Git'],
        experienceRequired: 4,
        deadline: new Date('2026-06-30'),
        status: 'Active',
        postedBy: systemId,
      },
      {
        title: 'Backend Developer (Node.js)',
        description:
          'Seeking a Backend Developer skilled in Node.js, Express, and MongoDB. Experience with REST APIs, authentication, and microservices architecture is essential.',
        requiredSkills: ['Node.js', 'Express', 'MongoDB', 'JavaScript', 'REST API', 'Git', 'Docker', 'JWT'],
        experienceRequired: 3,
        deadline: new Date('2026-07-15'),
        status: 'Active',
        postedBy: systemId,
      },
      {
        title: 'Data Analyst',
        description:
          'Looking for a Data Analyst with strong skills in Python, SQL, and data visualization tools. Experience with machine learning fundamentals is a plus.',
        requiredSkills: ['Python', 'Data Analysis', 'Data Visualization', 'Tableau', 'Machine Learning', 'Pandas'],
        experienceRequired: 2,
        deadline: new Date('2026-05-31'),
        status: 'Active',
        postedBy: systemId,
      },
    ]);
    console.log(`📋 ${jobs.length} jobs created`);

    console.log('\n🎉 Seed completed successfully!');
    console.log('   Register a new account at http://localhost:5173/login');
    console.log('   Select "HR" or "Candidate" role during registration');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seed error:', error.message);
    process.exit(1);
  }
};

seedData();
