const fs = require('fs');
const path = require('path');
const pdfParse = require('pdf-parse');
const nlp = require('compromise');

/**
 * NLP Resume Parser — extracts structured data from resume text.
 * Uses pdf-parse to read PDF files and compromise for NLP extraction.
 *
 * @module nlpParser
 */

// Common technical skills dictionary for keyword matching
const SKILLS_DICTIONARY = [
  // Programming languages
  'javascript', 'typescript', 'python', 'java', 'c++', 'c#', 'ruby', 'go',
  'rust', 'php', 'swift', 'kotlin', 'scala', 'r', 'matlab', 'perl', 'dart',
  // Frontend
  'react', 'angular', 'vue', 'svelte', 'next.js', 'nuxt.js', 'html', 'css',
  'sass', 'less', 'tailwind', 'bootstrap', 'jquery', 'redux', 'webpack',
  'vite', 'gatsby', 'framer motion',
  // Backend
  'node.js', 'express', 'django', 'flask', 'spring boot', 'fastapi',
  'rails', 'laravel', 'asp.net', 'graphql', 'rest api', 'microservices',
  // Databases
  'mongodb', 'postgresql', 'mysql', 'redis', 'elasticsearch', 'dynamodb',
  'firebase', 'supabase', 'oracle', 'sql server', 'cassandra', 'neo4j',
  // DevOps & Cloud
  'aws', 'azure', 'gcp', 'docker', 'kubernetes', 'terraform', 'jenkins',
  'ci/cd', 'github actions', 'linux', 'nginx', 'apache',
  // Data Science & AI
  'machine learning', 'deep learning', 'tensorflow', 'pytorch', 'pandas',
  'numpy', 'scikit-learn', 'nlp', 'computer vision', 'data analysis',
  'data visualization', 'tableau', 'power bi', 'spark', 'hadoop',
  // Tools & Others
  'git', 'github', 'jira', 'figma', 'photoshop', 'agile', 'scrum',
  'devops', 'testing', 'jest', 'cypress', 'selenium', 'api development',
  'socket.io', 'websocket', 'oauth', 'jwt', 'blockchain', 'solidity',
];

/**
 * Extract text from a PDF file.
 * @param {String} filePath - Absolute path to the PDF file
 * @returns {Promise<String>} Extracted text content
 */
async function extractTextFromPDF(filePath) {
  try {
    const dataBuffer = fs.readFileSync(filePath);
    const data = await pdfParse(dataBuffer);
    return data.text || '';
  } catch (error) {
    console.error('PDF extraction error:', error.message);
    return '';
  }
}

/**
 * Extract email addresses from text using regex.
 * @param {String} text - Resume text content
 * @returns {String} First email found or empty string
 */
function extractEmail(text) {
  const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
  const matches = text.match(emailRegex);
  return matches ? matches[0] : '';
}

/**
 * Extract phone numbers from text using regex.
 * Supports various formats: (xxx) xxx-xxxx, xxx-xxx-xxxx, +1xxxxxxxxxx, etc.
 * @param {String} text - Resume text content
 * @returns {String} First phone number found or empty string
 */
function extractPhone(text) {
  const phoneRegex = /(?:\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/g;
  const matches = text.match(phoneRegex);
  return matches ? matches[0].trim() : '';
}

/**
 * Extract candidate name from the beginning of the resume text.
 * Typically the name appears in the first few lines.
 * @param {String} text - Resume text content
 * @returns {String} Extracted name or 'Unknown'
 */
function extractName(text) {
  // Take first few lines and try to find a name
  const lines = text.split('\n').filter((l) => l.trim().length > 0);
  if (lines.length === 0) return 'Unknown';

  // Use compromise NLP to find person names in first 3 lines
  const header = lines.slice(0, 3).join(' ');
  const doc = nlp(header);
  const people = doc.people().out('array');

  if (people.length > 0) {
    return people[0];
  }

  // Fallback: Use first non-empty line as name (common in resumes)
  const firstLine = lines[0].trim();
  // Only use if it looks like a name (2-5 words, no special chars)
  if (firstLine.split(/\s+/).length <= 5 && /^[a-zA-Z\s.'-]+$/.test(firstLine)) {
    return firstLine;
  }

  return 'Unknown';
}

/**
 * Extract skills by matching resume text against the skills dictionary.
 * Uses case-insensitive matching.
 * @param {String} text - Resume text content
 * @returns {[String]} Array of matched skills
 */
function extractSkills(text) {
  const lowerText = text.toLowerCase();
  const foundSkills = [];

  for (const skill of SKILLS_DICTIONARY) {
    // Use word boundary matching to avoid partial matches
    const regex = new RegExp(`\\b${skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
    if (regex.test(lowerText)) {
      // Store in title case for display
      foundSkills.push(skill.charAt(0).toUpperCase() + skill.slice(1));
    }
  }

  return [...new Set(foundSkills)]; // Remove duplicates
}

/**
 * Extract years of experience from resume text.
 * Searches for patterns like "5 years", "5+ years of experience", etc.
 * @param {String} text - Resume text content
 * @returns {Number} Estimated years of experience
 */
function extractExperience(text) {
  const patterns = [
    /(\d+)\+?\s*(?:years?|yrs?)[\s]*(?:of)?\s*(?:experience|exp)/gi,
    /experience[:\s]*(\d+)\+?\s*(?:years?|yrs?)/gi,
    /(\d+)\+?\s*(?:years?|yrs?)\s*(?:in|of|working)/gi,
  ];

  let maxYears = 0;

  for (const pattern of patterns) {
    let match;
    while ((match = pattern.exec(text)) !== null) {
      const years = parseInt(match[1], 10);
      if (years > 0 && years < 50) {
        // Sanity check
        maxYears = Math.max(maxYears, years);
      }
    }
  }

  return maxYears;
}

/**
 * Extract education information from resume text.
 * Looks for degrees like B.S., M.S., Bachelor's, Master's, PhD, etc.
 * @param {String} text - Resume text content
 * @returns {String} Education summary
 */
function extractEducation(text) {
  const degreePatterns = [
    /(?:Ph\.?D|Doctorate)[\s]*(?:in\s+[\w\s]+)?/gi,
    /(?:Master'?s?|M\.?S\.?|M\.?A\.?|MBA|M\.?Tech)[\s]*(?:in\s+[\w\s]+)?/gi,
    /(?:Bachelor'?s?|B\.?S\.?|B\.?A\.?|B\.?Tech|B\.?E\.?)[\s]*(?:in\s+[\w\s]+)?/gi,
    /(?:Associate'?s?)[\s]*(?:in\s+[\w\s]+)?/gi,
  ];

  const educations = [];

  for (const pattern of degreePatterns) {
    const matches = text.match(pattern);
    if (matches) {
      educations.push(...matches.map((m) => m.trim()));
    }
  }

  return educations.length > 0 ? educations[0] : '';
}

/**
 * Extract certifications from resume text.
 * @param {String} text - Resume text content
 * @returns {[String]} Array of certifications found
 */
function extractCertifications(text) {
  const certPatterns = [
    /(?:AWS|Amazon)\s+(?:Certified|Solutions?\s+Architect|Developer)/gi,
    /(?:Google|GCP)\s+(?:Certified|Cloud)/gi,
    /(?:Azure|Microsoft)\s+(?:Certified|Developer)/gi,
    /PMP\s*(?:Certified)?/gi,
    /Scrum\s*Master/gi,
    /Certified\s+[\w\s]+/gi,
    /CISSP/gi,
    /CompTIA\s+\w+/gi,
  ];

  const certs = [];

  for (const pattern of certPatterns) {
    const matches = text.match(pattern);
    if (matches) {
      certs.push(...matches.map((m) => m.trim()));
    }
  }

  return [...new Set(certs)];
}

/**
 * Extract LinkedIn URL from text.
 * @param {String} text - Resume text content
 * @returns {String} LinkedIn URL or empty string
 */
function extractLinkedIn(text) {
  const linkedInRegex = /(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/[\w-]+\/?/gi;
  const matches = text.match(linkedInRegex);
  return matches ? matches[0] : '';
}

/**
 * Main parsing function — extracts all structured data from a resume file.
 * @param {String} filePath - Path to the resume file (PDF)
 * @returns {Promise<Object>} Parsed candidate data
 */
async function parseResume(filePath) {
  // Extract raw text from PDF
  const text = await extractTextFromPDF(filePath);

  if (!text || text.trim().length === 0) {
    return {
      name: 'Unknown',
      email: '',
      phone: '',
      linkedIn: '',
      skills: [],
      experienceYears: 0,
      education: '',
      certifications: [],
      rawText: '',
    };
  }

  // Run all extraction functions
  const parsed = {
    name: extractName(text),
    email: extractEmail(text),
    phone: extractPhone(text),
    linkedIn: extractLinkedIn(text),
    skills: extractSkills(text),
    experienceYears: extractExperience(text),
    education: extractEducation(text),
    certifications: extractCertifications(text),
    rawText: text.substring(0, 2000), // Store first 2000 chars for reference
  };

  return parsed;
}

module.exports = {
  parseResume,
  extractSkills,
  extractExperience,
  extractEducation,
  extractEmail,
  extractPhone,
  extractName,
  extractCertifications,
  extractLinkedIn,
  SKILLS_DICTIONARY,
};
