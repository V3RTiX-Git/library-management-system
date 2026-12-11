
export function calculateFine(
  dueDate: Date,
  returnDate: Date,
  ratePerDay: number,
): number {
  if (ratePerDay < 0) {
    throw new Error("Fine rate cannot be negative");
  }

  const due = new Date(dueDate);
  const returned = new Date(returnDate);

  due.setHours(0, 0, 0, 0);
  returned.setHours(0, 0, 0, 0);

  const millisecondsPerDay = 24 * 60 * 60 * 1000;

  const daysLate = Math.max(
    0,
    Math.ceil(
      (returned.getTime() - due.getTime()) /
        millisecondsPerDay,
    ),
  );

  return Number((daysLate * ratePerDay).toFixed(2));
}
