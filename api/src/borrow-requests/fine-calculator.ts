// api/src/borrow-requests/fine-calculator.ts

/**
 * Pure overdue fine calculator.
 * Never trusts client-provided fine amounts — always computed server-side
 * from the stored dueDate and actual returnDate.
 */
export function calculateFine(
  dueDate: Date,
  returnDate: Date,
  ratePerDay = 10,
): number {
  const msPerDay = 1000 * 60 * 60 * 24;
  const diffMs = returnDate.getTime() - dueDate.getTime();
  const daysLate = Math.max(0, Math.ceil(diffMs / msPerDay));
  return daysLate * ratePerDay;
}
