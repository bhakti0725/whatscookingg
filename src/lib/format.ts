// posted_at has no timezone, so read it and print it in the same one to leave it unchanged.
const formatter = new Intl.DateTimeFormat('en-IN', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'UTC',
});

export function formatPostedAt(postedAt: string): string {
  return formatter.format(new Date(`${postedAt}Z`));
}
