/**
 * AI Scoring Utility — computes match score between a candidate and a job.
 *
 * Formula:
 *   skillMatchScore = (matchedSkills / totalRequiredSkills) * 70
 *   experienceScore = min(candidateExp / requiredExp, 1) * 30
 *   finalScore = skillMatchScore + experienceScore
 *
 * @module scorer
 */

/**
 * Score a candidate against a job posting.
 * @param {Object} job - The job posting document
 * @param {[String]} job.requiredSkills - Skills required for the job
 * @param {Number} job.experienceRequired - Required years of experience
 * @param {Object} candidate - The parsed candidate data
 * @param {[String]} candidate.skills - Skills extracted from resume
 * @param {Number} candidate.experienceYears - Years of experience extracted
 * @returns {Object} { matchScore, matchedSkills, missingSkills }
 */
function scoreCandidate(job, candidate) {
  // Normalize all skills to lowercase for fair comparison
  const jobSkills = job.requiredSkills.map((s) => s.toLowerCase().trim());
  const candSkills = candidate.skills.map((s) => s.toLowerCase().trim());

  // Find matched and missing skills
  const matched = jobSkills.filter((s) => candSkills.includes(s));
  const missing = jobSkills.filter((s) => !candSkills.includes(s));

  // Calculate skill match component (70% weight)
  const skillScore =
    jobSkills.length > 0 ? (matched.length / jobSkills.length) * 70 : 0;

  // Calculate experience component (30% weight)
  const requiredExp = job.experienceRequired || 1; // Avoid division by zero
  const expScore =
    Math.min(candidate.experienceYears / requiredExp, 1) * 30;

  // Combine scores and round to nearest integer
  const finalScore = Math.round(skillScore + expScore);

  return {
    matchScore: finalScore,
    matchedSkills: matched,
    missingSkills: missing,
  };
}

module.exports = { scoreCandidate };
