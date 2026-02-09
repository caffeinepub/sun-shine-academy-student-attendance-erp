export function dateToTime(date: Date): bigint {
  // Convert to start of day in local timezone
  const startOfDay = new Date(date);
  startOfDay.setHours(0, 0, 0, 0);
  return BigInt(startOfDay.getTime()) * BigInt(1_000_000); // Convert to nanoseconds
}

export function timeToDate(time: bigint): Date {
  // Convert from nanoseconds to milliseconds
  const milliseconds = Number(time / BigInt(1_000_000));
  return new Date(milliseconds);
}

export function formatDate(date: Date): string {
  return date.toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function formatDay(date: Date): string {
  return date.toLocaleDateString('en-IN', {
    weekday: 'long',
  });
}
