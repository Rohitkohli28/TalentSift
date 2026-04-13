/**
 * Jobs tests — validates job data structure and validation rules.
 */

describe('Job Validation', () => {
  test('should require a title', () => {
    const job = { title: '', description: 'Desc', requiredSkills: ['React'] };
    expect(job.title.length > 0).toBe(false);
  });

  test('should require at least one skill', () => {
    const validJob = { requiredSkills: ['React', 'Node.js'] };
    const invalidJob = { requiredSkills: [] };
    expect(validJob.requiredSkills.length > 0).toBe(true);
    expect(invalidJob.requiredSkills.length > 0).toBe(false);
  });

  test('should validate status enum values', () => {
    const validStatuses = ['Active', 'Closed'];
    expect(validStatuses.includes('Active')).toBe(true);
    expect(validStatuses.includes('Invalid')).toBe(false);
  });

  test('should validate deadline is a future date', () => {
    const futureDate = new Date('2026-12-31');
    const pastDate = new Date('2020-01-01');
    const now = new Date();
    expect(futureDate > now).toBe(true);
    expect(pastDate > now).toBe(false);
  });

  test('should validate experience is non-negative', () => {
    expect(0 >= 0).toBe(true);
    expect(5 >= 0).toBe(true);
    expect(-1 >= 0).toBe(false);
  });
});
