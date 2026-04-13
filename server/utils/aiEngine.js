/**
 * AI Engine — Rule-based intelligence layer for TalentSift.
 *
 * Provides smart, contextual suggestions without external API dependencies.
 * Analyzes resumes, job matches, and generates HR insights using pattern
 * matching, keyword analysis, and scoring heuristics.
 *
 * @module aiEngine
 */

// ============================================================
// Skill taxonomy — grouped by domain for intelligent analysis
// ============================================================
const SKILL_DOMAINS = {
  frontend: ['React', 'Angular', 'Vue', 'Svelte', 'Next.js', 'TypeScript', 'JavaScript', 'HTML', 'CSS', 'Tailwind', 'Redux', 'jQuery', 'Bootstrap', 'SASS', 'Webpack', 'Vite'],
  backend: ['Node.js', 'Express', 'Django', 'Flask', 'Spring Boot', 'FastAPI', 'Ruby on Rails', 'ASP.NET', 'Laravel', 'NestJS', 'GraphQL', 'REST API'],
  database: ['MongoDB', 'PostgreSQL', 'MySQL', 'Redis', 'Firebase', 'DynamoDB', 'Cassandra', 'Neo4j', 'Elasticsearch', 'SQLite'],
  devops: ['Docker', 'Kubernetes', 'AWS', 'Azure', 'GCP', 'CI/CD', 'Jenkins', 'GitHub Actions', 'Terraform', 'Ansible', 'Nginx', 'Linux'],
  data: ['Python', 'Pandas', 'NumPy', 'TensorFlow', 'PyTorch', 'Scikit-Learn', 'Data Analysis', 'Data Visualization', 'Machine Learning', 'Deep Learning', 'NLP', 'Tableau', 'Power BI', 'R'],
  mobile: ['React Native', 'Flutter', 'Swift', 'Kotlin', 'iOS', 'Android', 'Dart'],
  tools: ['Git', 'Jira', 'Figma', 'Postman', 'VS Code', 'Agile', 'Scrum', 'Testing', 'Jest', 'Cypress'],
};

// Flatten for quick lookup
const ALL_SKILLS = Object.values(SKILL_DOMAINS).flat();

/**
 * Detect which domain(s) a set of skills belong to.
 */
const detectDomains = (skills) => {
  const domains = {};
  const normalized = skills.map((s) => s.toLowerCase());
  for (const [domain, domainSkills] of Object.entries(SKILL_DOMAINS)) {
    const matches = domainSkills.filter((ds) => normalized.includes(ds.toLowerCase()));
    if (matches.length > 0) {
      domains[domain] = { count: matches.length, skills: matches };
    }
  }
  return domains;
};

/**
 * Analyze resume quality and provide comprehensive feedback.
 * @param {Object} params
 * @param {String} params.resumeText - Raw text of the resume
 * @param {String[]} params.skills - Parsed skills
 * @param {Number} params.experienceYears - Years of experience
 * @param {String} params.education - Education info
 * @param {String[]} params.certifications - List of certifications
 * @param {String} params.email - Candidate email
 * @param {String} params.phone - Candidate phone
 * @param {String} params.linkedIn - LinkedIn URL
 * @returns {Object} Feedback with strengths, weaknesses, improvements, score
 */
const generateResumeFeedback = ({
  resumeText = '',
  skills = [],
  experienceYears = 0,
  education = '',
  certifications = [],
  email = '',
  phone = '',
  linkedIn = '',
}) => {
  const strengths = [];
  const weaknesses = [];
  const improvements = [];
  let qualityScore = 50; // Start at neutral

  // ---- Contact Info ----
  if (email) {
    strengths.push('✓ Email address detected');
    qualityScore += 5;
  } else {
    weaknesses.push('Missing email address');
    improvements.push({ priority: 'high', text: 'Add a professional email address to your resume' });
  }

  if (phone) {
    strengths.push('✓ Phone number included');
    qualityScore += 3;
  } else {
    improvements.push({ priority: 'medium', text: 'Include a phone number for easy recruiter contact' });
  }

  if (linkedIn) {
    strengths.push('✓ LinkedIn profile linked');
    qualityScore += 5;
  } else {
    weaknesses.push('No LinkedIn profile URL');
    improvements.push({ priority: 'high', text: 'Add your LinkedIn profile URL — 87% of recruiters check LinkedIn' });
  }

  // ---- Skills Analysis ----
  const domains = detectDomains(skills);
  const domainCount = Object.keys(domains).length;

  if (skills.length >= 8) {
    strengths.push(`✓ Strong skills section (${skills.length} skills detected)`);
    qualityScore += 10;
  } else if (skills.length >= 4) {
    strengths.push(`✓ Good skills coverage (${skills.length} skills)`);
    qualityScore += 5;
  } else {
    weaknesses.push(`Only ${skills.length} skills detected — most competitive resumes list 8-15`);
    improvements.push({ priority: 'high', text: 'Add more relevant technical skills to your resume. Aim for 8-15 skills.' });
  }

  if (domainCount >= 2) {
    const domainNames = Object.keys(domains).join(', ');
    strengths.push(`✓ Multi-domain expertise: ${domainNames}`);
    qualityScore += 5;
  }

  // ---- Experience ----
  if (experienceYears >= 5) {
    strengths.push(`✓ Senior-level experience (${experienceYears} years)`);
    qualityScore += 8;
  } else if (experienceYears >= 2) {
    strengths.push(`✓ Solid experience (${experienceYears} years)`);
    qualityScore += 5;
  } else if (experienceYears === 0) {
    weaknesses.push('No work experience detected — consider adding internships or projects');
    improvements.push({ priority: 'medium', text: 'Add internships, freelance work, or personal projects to demonstrate experience' });
  }

  // ---- Resume Content Quality ----
  const text = resumeText.toLowerCase();
  const wordCount = text.split(/\s+/).length;

  // Check for quantifiable achievements
  const hasNumbers = /\d+%|\d+\+|increased|decreased|improved|reduced|generated|saved|managed \d+/i.test(resumeText);
  if (hasNumbers) {
    strengths.push('✓ Contains measurable achievements (numbers/metrics)');
    qualityScore += 8;
  } else {
    weaknesses.push('Resume lacks quantifiable achievements');
    improvements.push({ priority: 'high', text: 'Add measurable achievements: "Improved load time by 40%" or "Managed a team of 5 engineers"' });
  }

  // Check for action verbs
  const actionVerbs = ['developed', 'built', 'designed', 'implemented', 'led', 'managed', 'created', 'optimized', 'deployed', 'architected', 'mentored', 'launched'];
  const usedVerbs = actionVerbs.filter((v) => text.includes(v));
  if (usedVerbs.length >= 3) {
    strengths.push(`✓ Good use of action verbs: ${usedVerbs.slice(0, 4).join(', ')}`);
    qualityScore += 5;
  } else {
    improvements.push({ priority: 'medium', text: `Use strong action verbs like: ${actionVerbs.slice(0, 6).join(', ')}` });
  }

  // Resume length
  if (wordCount < 100) {
    weaknesses.push('Resume appears too short');
    improvements.push({ priority: 'high', text: 'Your resume is very brief. Expand job descriptions with specific accomplishments.' });
  } else if (wordCount > 1000) {
    improvements.push({ priority: 'low', text: 'Consider trimming to 1-2 pages for maximum impact' });
  } else {
    strengths.push('✓ Good resume length');
    qualityScore += 3;
  }

  // Education
  if (education) {
    strengths.push('✓ Education section detected');
    qualityScore += 3;
  } else {
    improvements.push({ priority: 'medium', text: 'Add education details (degree, university, year)' });
  }

  // Certifications
  if (certifications.length > 0) {
    strengths.push(`✓ ${certifications.length} certification(s) listed`);
    qualityScore += 5;
  } else {
    improvements.push({ priority: 'low', text: 'Consider adding relevant certifications (e.g., AWS Certified, Google Analytics)' });
  }

  // ATS formatting checks
  const hasSpecialChars = /[│║▪▸◆►●]/.test(resumeText);
  if (hasSpecialChars) {
    weaknesses.push('Resume contains special characters that may confuse ATS parsers');
    improvements.push({ priority: 'medium', text: 'Remove fancy symbols/characters — use simple bullet points (• or -)' });
  }

  // Cap score
  qualityScore = Math.min(100, Math.max(0, qualityScore));

  return {
    qualityScore,
    strengths,
    weaknesses,
    improvements: improvements.sort((a, b) => {
      const priority = { high: 0, medium: 1, low: 2 };
      return (priority[a.priority] || 2) - (priority[b.priority] || 2);
    }),
    summary: qualityScore >= 80
      ? 'Your resume is well-structured and competitive. Minor tweaks can make it even stronger.'
      : qualityScore >= 60
        ? 'Your resume has a solid foundation but needs improvements in key areas.'
        : 'Your resume needs significant improvements to be competitive. Focus on the high-priority suggestions.',
  };
};

/**
 * Generate detailed job match feedback.
 * @param {Object} params
 * @param {Object} params.candidate - Candidate data
 * @param {Object} params.job - Job data
 * @returns {Object} Match analysis with explanation
 */
const generateJobMatchFeedback = ({ candidate, job }) => {
  const matchScore = candidate.matchScore || 0;
  const matchedSkills = candidate.matchedSkills || [];
  const missingSkills = candidate.missingSkills || [];
  const requiredSkills = job.requiredSkills || [];
  const expRequired = job.experienceRequired || 0;
  const candidateExp = candidate.experienceYears || 0;

  // Skill percentage
  const skillMatchPct = requiredSkills.length > 0
    ? Math.round((matchedSkills.length / requiredSkills.length) * 100)
    : 0;

  // Experience analysis
  const expRatio = expRequired > 0 ? Math.min(candidateExp / expRequired, 1.5) : 1;
  let expVerdict;
  if (expRatio >= 1.2) expVerdict = 'Exceeds requirements';
  else if (expRatio >= 1.0) expVerdict = 'Meets requirements';
  else if (expRatio >= 0.7) expVerdict = 'Slightly below requirements';
  else expVerdict = 'Below requirements';

  // Generate explanation
  const explanations = [];
  explanations.push(`**Skill Match:** ${skillMatchPct}% (${matchedSkills.length}/${requiredSkills.length} required skills)`);
  explanations.push(`**Experience:** ${candidateExp} years (${expRequired} required) — ${expVerdict}`);
  explanations.push(`**Overall Score:** ${matchScore}% (70% skill weight + 30% experience weight)`);

  // Skill gap analysis — recommend related skills
  const candidateDomains = detectDomains(candidate.skills || []);
  const missingDomains = detectDomains(missingSkills);
  const skillGapInsights = [];

  for (const [domain, info] of Object.entries(missingDomains)) {
    const domainSkills = SKILL_DOMAINS[domain] || [];
    const related = domainSkills.filter(
      (s) => !missingSkills.map((m) => m.toLowerCase()).includes(s.toLowerCase()) &&
             !(candidate.skills || []).map((c) => c.toLowerCase()).includes(s.toLowerCase())
    ).slice(0, 3);

    skillGapInsights.push({
      domain,
      missing: info.skills,
      relatedToLearn: related,
      tip: `Strengthen your ${domain} skills: focus on ${info.skills.join(', ')}`,
    });
  }

  // Overall recommendation
  let recommendation;
  if (matchScore >= 85) {
    recommendation = { level: 'excellent', text: 'Excellent match! You are highly aligned with this role. Apply with confidence.' };
  } else if (matchScore >= 70) {
    recommendation = { level: 'good', text: 'Good match. You meet most requirements. Highlight your matched skills in the interview.' };
  } else if (matchScore >= 50) {
    recommendation = { level: 'moderate', text: 'Moderate match. Consider upskilling in missing areas before applying or highlight transferable skills.' };
  } else {
    recommendation = { level: 'low', text: 'Low match for this role. Focus on building the missing skills or consider roles better aligned with your profile.' };
  }

  return {
    matchScore,
    skillMatchPct,
    experienceAnalysis: { candidateExp, requiredExp: expRequired, ratio: expRatio, verdict: expVerdict },
    matchedSkills,
    missingSkills,
    explanations,
    skillGapInsights,
    recommendation,
  };
};

/**
 * Generate HR-specific insights for a candidate.
 * @param {Object} params
 * @param {Object} params.candidate - Candidate data
 * @param {Object} params.job - Job data
 * @returns {Object} HR insights with summary, strengths, flags, recommendation
 */
const generateHRInsights = ({ candidate, job }) => {
  const score = candidate.matchScore || 0;
  const matched = candidate.matchedSkills || [];
  const missing = candidate.missingSkills || [];
  const skills = candidate.skills || [];
  const exp = candidate.experienceYears || 0;
  const reqExp = job?.experienceRequired || 0;
  const reqSkills = job?.requiredSkills || [];

  // Detect candidate's domain strengths
  const domains = detectDomains(skills);
  const topDomain = Object.entries(domains).sort((a, b) => b[1].count - a[1].count)[0];

  // Generate natural language summary
  const summaryParts = [];
  if (topDomain) {
    summaryParts.push(`Strong ${topDomain[0]} background with ${topDomain[1].count} relevant skills`);
  }
  if (exp >= reqExp) {
    summaryParts.push(`meets experience requirement (${exp}/${reqExp} years)`);
  } else {
    summaryParts.push(`${reqExp - exp} year(s) under experience requirement`);
  }
  if (matched.length >= reqSkills.length * 0.8) {
    summaryParts.push('high skill alignment');
  } else if (missing.length > matched.length) {
    summaryParts.push('significant skill gaps');
  }

  const summary = summaryParts.join(', ');

  // Strengths and red flags
  const strengths = [];
  const flags = [];

  if (score >= 80) strengths.push('High overall match score');
  if (matched.length >= 5) strengths.push(`${matched.length} core skills matched`);
  if (exp >= reqExp + 2) strengths.push('Over-qualified experience level');
  if (exp >= reqExp) strengths.push('Meets experience threshold');
  if (candidate.certifications?.length > 0) strengths.push(`${candidate.certifications.length} relevant certifications`);
  if (candidate.linkedIn) strengths.push('Has a LinkedIn profile');

  if (missing.length > reqSkills.length * 0.5) flags.push(`Missing ${missing.length}/${reqSkills.length} required skills`);
  if (exp < reqExp * 0.5) flags.push('Significantly under-experienced');
  if (skills.length < 3) flags.push('Very limited skill profile');
  if (!candidate.email) flags.push('No email on resume');

  // Recommendation
  let action, confidence;
  if (score >= 85 && exp >= reqExp) {
    action = 'Strongly recommend shortlisting';
    confidence = 'high';
  } else if (score >= 70) {
    action = 'Consider shortlisting — schedule screening call';
    confidence = 'medium';
  } else if (score >= 50) {
    action = 'Place on hold — may be suitable with upskilling';
    confidence = 'low';
  } else {
    action = 'Recommend passing — significant skill gaps';
    confidence = 'low';
  }

  // Ranking explanation
  const rankingExplanation = [
    `Skill match contributes ${Math.round((matched.length / (reqSkills.length || 1)) * 70)}% out of 70% weight`,
    `Experience contributes ${Math.round(Math.min(exp / (reqExp || 1), 1) * 30)}% out of 30% weight`,
    `Final composite score: ${score}%`,
  ];

  return {
    summary,
    strengths,
    flags,
    recommendation: { action, confidence },
    rankingExplanation,
    domainProfile: domains,
  };
};

/**
 * Process a chat message from user and return AI response.
 * @param {Object} params
 * @param {String} params.message - User's chat message
 * @param {String} params.role - 'hr' or 'candidate'
 * @param {Object} params.context - Optional context (candidate/job data)
 * @returns {Object} AI response with text and optional actions
 */
const processChat = ({ message, role, context = {} }) => {
  const msg = message.toLowerCase().trim();
  const responses = [];
  let actions = [];

  // ===== CANDIDATE QUERIES =====
  if (role === 'candidate') {
    if (msg.includes('improve') && (msg.includes('resume') || msg.includes('cv'))) {
      responses.push(
        'Here are my top tips to improve your resume:',
        '',
        '1. **Add measurable achievements** — Use numbers like "Improved performance by 40%"',
        '2. **Match keywords** — Mirror the exact skill names from the job description',
        '3. **Use action verbs** — Start bullets with: Developed, Built, Led, Optimized',
        '4. **Include a LinkedIn profile** — 87% of recruiters check it',
        '5. **Keep it concise** — 1-2 pages max for most roles',
        '6. **Add certifications** — AWS, Google, or industry-specific certs stand out'
      );
      actions = [{ type: 'link', text: 'Apply for a Job', url: '/apply' }];
    } else if (msg.includes('ats') && (msg.includes('score') || msg.includes('low') || msg.includes('why'))) {
      responses.push(
        'Your ATS (Applicant Tracking System) score depends on:',
        '',
        '• **Skill Keywords (70% weight)** — How many required skills from the job description appear in your resume',
        '• **Experience Match (30% weight)** — How your years of experience compare to the requirement',
        '',
        'To improve your ATS score:',
        '- Use exact skill names from the job posting',
        '- Avoid abbreviations the parser might miss',
        '- List all relevant technologies even if briefly used'
      );
    } else if (msg.includes('skill') && (msg.includes('add') || msg.includes('suggest') || msg.includes('learn') || msg.includes('missing'))) {
      if (context.missingSkills?.length > 0) {
        responses.push(
          `Based on your application, you're missing these skills: **${context.missingSkills.join(', ')}**`,
          '',
          'I recommend learning them in this order (most impactful first):',
        );
        context.missingSkills.forEach((s, i) => {
          responses.push(`${i + 1}. **${s}** — commonly required for this role`);
        });
      } else {
        responses.push(
          'Here are the most in-demand skills for 2026:',
          '',
          '**Frontend:** React, TypeScript, Next.js, Tailwind CSS',
          '**Backend:** Node.js, Python, Go, GraphQL',
          '**DevOps:** Docker, Kubernetes, AWS, CI/CD',
          '**Data:** Python, TensorFlow, SQL, Tableau'
        );
      }
    } else if (msg.includes('status') || msg.includes('application') || msg.includes('track')) {
      responses.push(
        'You can track all your applications on the **My Applications** page.',
        '',
        'Each application shows:',
        '- Match score (%) with animated ring',
        '- Matched skills (green) and missing skills (red)',
        '- Current status: Pending → Shortlisted / Rejected / On Hold'
      );
      actions = [{ type: 'link', text: 'View My Applications', url: '/my-applications' }];
    } else if (msg.includes('hello') || msg.includes('hi') || msg.includes('hey')) {
      responses.push(
        'Hello! 👋 I\'m your TalentSift AI Assistant.',
        '',
        'I can help you with:',
        '• Improving your resume',
        '• Understanding your ATS score',
        '• Suggesting skills to learn',
        '• Tracking your applications',
        '',
        'Just ask me anything!'
      );
    } else {
      responses.push(
        'I can help you with:',
        '',
        '• **"How can I improve my resume?"** — Get personalized tips',
        '• **"Why is my ATS score low?"** — Understand scoring',
        '• **"What skills should I add?"** — Get skill recommendations',
        '• **"Track my applications"** — View your status',
        '',
        'Try one of these to get started!'
      );
    }
  }

  // ===== HR QUERIES =====
  if (role === 'hr') {
    if (msg.includes('top') && (msg.includes('candidate') || msg.includes('5') || msg.includes('best'))) {
      responses.push(
        'To find top candidates:',
        '',
        '1. Go to **Rankings** page',
        '2. Select the job position',
        '3. Sort by **Match Score** (descending)',
        '4. Use filters: set **Min Score** to 80%',
        '',
        'This gives you the strongest applicants instantly.'
      );
      actions = [{ type: 'link', text: 'View Rankings', url: '/ranking' }];
    } else if (msg.includes('shortlist') || msg.includes('recommend')) {
      responses.push(
        'My shortlisting recommendations:',
        '',
        '• **Score ≥ 85%** → Strongly recommend shortlisting',
        '• **Score 70-84%** → Schedule a screening call',
        '• **Score 50-69%** → Place on hold, may have potential',
        '• **Score < 50%** → Consider passing',
        '',
        'You can also see AI recommendations on each candidate\'s detail page.'
      );
    } else if (msg.includes('explain') && (msg.includes('rank') || msg.includes('score'))) {
      responses.push(
        'The ranking algorithm works as follows:',
        '',
        '**Skill Match (70% weight):**',
        'Compares extracted resume skills against the job\'s required skills (case-insensitive).',
        '',
        '**Experience Match (30% weight):**',
        'Compares years of experience (capped at 1x requirement).',
        '',
        '`finalScore = (matchedSkills / totalRequired) × 70 + min(candidateExp / requiredExp, 1) × 30`'
      );
    } else if (msg.includes('export') || msg.includes('csv') || msg.includes('download')) {
      responses.push(
        'To export candidate data:',
        '',
        '1. Go to **Rankings** page',
        '2. Select the job',
        '3. Click **Export CSV** button',
        '',
        'The CSV includes: Rank, Name, Email, Score, Skills, Experience, Status'
      );
      actions = [{ type: 'link', text: 'Go to Rankings', url: '/ranking' }];
    } else if (msg.includes('hello') || msg.includes('hi') || msg.includes('hey')) {
      responses.push(
        'Hello! 👋 I\'m your TalentSift HR Assistant.',
        '',
        'I can help you with:',
        '• Finding top candidates',
        '• Shortlisting recommendations',
        '• Explaining ranking scores',
        '• Exporting candidate data',
        '',
        'What would you like to know?'
      );
    } else {
      responses.push(
        'I can help you with:',
        '',
        '• **"Top candidates"** — Find the best matches',
        '• **"Shortlist recommendations"** — Hiring guidance',
        '• **"Explain ranking"** — Understand the scoring',
        '• **"Export data"** — Download candidate CSV',
        '',
        'Try one of these to get started!'
      );
    }
  }

  return {
    response: responses.join('\n'),
    actions,
    timestamp: new Date().toISOString(),
  };
};

module.exports = {
  generateResumeFeedback,
  generateJobMatchFeedback,
  generateHRInsights,
  processChat,
  detectDomains,
  SKILL_DOMAINS,
};
