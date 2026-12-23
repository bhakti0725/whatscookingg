export const POST_COLUMNS =
  'id, format, caption_text, hashtags, posted_at, likes, comments, reach, results_logged';

const MAX_INT = 2147483647; // Postgres INTEGER

export function parseId(value: string): number | null {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 && id <= MAX_INT ? id : null;
}

export function isCount(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= MAX_INT;
}

/** Accepts what <input type="datetime-local"> sends: "2026-12-20T18:30", seconds optional. */
export function isWallClockTime(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/.test(value)) {
    return false;
  }
  // Date rolls 31 Feb over to 3 March, so check that it comes back unchanged.
  const date = new Date(`${value}Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}
