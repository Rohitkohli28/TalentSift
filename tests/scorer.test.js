const { scoreCandidate } = require('../server/utils/scorer');

describe('Scorer — scoreCandidate()', () => {
  const job = {
    requiredSkills: ['React', 'TypeScript', 'Node.js', 'MongoDB'],
    experienceRequired: 4,
  };

  test('should return 100% for perfect match', () => {
    const candidate = {
      skills: ['React', 'TypeScript', 'Node.js', 'MongoDB'],
      experienceYears: 4,
    };
    const result = scoreCandidate(job, candidate);
    expect(result.matchScore).toBe(100);
    expect(result.matchedSkills).toHaveLength(4);
    expect(result.missingSkills).toHaveLength(0);
  });

  test('should return 0% for no matching skills and no experience', () => {
    const candidate = { skills: ['Python', 'Django'], experienceYears: 0 };
    const result = scoreCandidate(job, candidate);
    expect(result.matchScore).toBe(0);
    expect(result.matchedSkills).toHaveLength(0);
    expect(result.missingSkills).toHaveLength(4);
  });

  test('should compute partial skill match correctly', () => {
    const candidate = {
      skills: ['React', 'TypeScript'],
      experienceYears: 4,
    };
    const result = scoreCandidate(job, candidate);
    // (2/4) * 70 = 35, min(4/4, 1) * 30 = 30 → 65
    expect(result.matchScore).toBe(65);
    expect(result.matchedSkills).toHaveLength(2);
    expect(result.missingSkills).toHaveLength(2);
  });

  test('should cap experience score at 30 for over-qualified', () => {
    const candidate = {
      skills: ['React', 'TypeScript', 'Node.js', 'MongoDB'],
      experienceYears: 10,
    };
    const result = scoreCandidate(job, candidate);
    expect(result.matchScore).toBe(100); // 70 + 30 capped
  });

  test('should handle case-insensitive skill matching', () => {
    const candidate = {
      skills: ['react', 'TYPESCRIPT', 'node.js'],
      experienceYears: 2,
    };
    const result = scoreCandidate(job, candidate);
    expect(result.matchedSkills).toHaveLength(3);
  });
});
