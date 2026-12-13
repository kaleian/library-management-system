import { calculateFine } from './fine-calculator.js';

describe('calculateFine', () => {
  it('returns 0 when returned on time', () => {
    const due = new Date('2026-01-10');
    const returned = new Date('2026-01-10');
    expect(calculateFine(due, returned)).toBe(0);
  });

  it('returns 0 when returned early', () => {
    const due = new Date('2026-01-10');
    const returned = new Date('2026-01-08');
    expect(calculateFine(due, returned)).toBe(0);
  });

  it('charges for each day late', () => {
    const due = new Date('2026-01-10');
    const returned = new Date('2026-01-13');
    expect(calculateFine(due, returned)).toBe(30);
  });

  it('rounds partial overdue days up and supports custom ratePerDay', () => {
    const due = new Date('2026-01-10T10:00:00Z');
    const returned = new Date('2026-01-11T11:00:00Z'); // 1 day + 1 hour late -> 2 days
    expect(calculateFine(due, returned, 15)).toBe(30);
  });
});
