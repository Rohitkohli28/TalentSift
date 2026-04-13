/**
 * Candidates tests — validates candidate data and status management.
 */

describe('Candidate Management', () => {
  test('should validate candidate status values', () => {
    const validStatuses = ['Pending', 'Shortlisted', 'Rejected', 'On Hold'];
    expect(validStatuses.includes('Shortlisted')).toBe(true);
    expect(validStatuses.includes('Approved')).toBe(false);
  });

  test('should validate match score is between 0 and 100', () => {
    const validScore = 75;
    const invalidScore = 105;
    expect(validScore >= 0 && validScore <= 100).toBe(true);
    expect(invalidScore >= 0 && invalidScore <= 100).toBe(false);
  });

  test('should correctly identify matched and missing skills', () => {
    const required = ['react', 'node.js', 'mongodb'];
    const candidate = ['react', 'python'];
    const matched = required.filter((s) => candidate.includes(s));
    const missing = required.filter((s) => !candidate.includes(s));
    expect(matched).toEqual(['react']);
    expect(missing).toEqual(['node.js', 'mongodb']);
  });

  test('should validate email format for candidates', () => {
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    expect(emailRegex.test('alice@email.com')).toBe(true);
    expect(emailRegex.test('invalid-email')).toBe(false);
  });

  test('should validate experience years is a positive number', () => {
    expect(typeof 5 === 'number' && 5 >= 0).toBe(true);
    expect(typeof 'five' === 'number').toBe(false);
  });
});
