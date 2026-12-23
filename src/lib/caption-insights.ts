import type { Average, CaptionInsights } from './types';

export interface CaptionRow {
  caption_text: string | null;
  likes: number | null;
  comments: number | null;
}

interface Total {
  engagement: number;
  count: number;
}

const EMOJI = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
const BUCKETS = ['short (<60 chars)', 'medium (60-150 chars)', 'long (150+ chars)'];

function lengthBucket(text: string): string {
  if (text.length < 60) return BUCKETS[0];
  if (text.length < 150) return BUCKETS[1];
  return BUCKETS[2];
}

const emptyTotal = (): Total => ({ engagement: 0, count: 0 });

function add(total: Total, engagement: number) {
  total.engagement += engagement;
  total.count += 1;
}

function average({ engagement, count }: Total): Average {
  return {
    avg_engagement: count > 0 ? Math.round((engagement / count) * 10) / 10 : null,
    post_count: count,
  };
}

/** Caption patterns need string and regex work, so they run here rather than in SQL. */
export function analyseCaptions(rows: CaptionRow[]): CaptionInsights {
  const byLength = new Map(BUCKETS.map((bucket) => [bucket, emptyTotal()]));
  const question = emptyTotal();
  const statement = emptyTotal();
  const emoji = emptyTotal();
  const noEmoji = emptyTotal();

  for (const row of rows) {
    const text = row.caption_text ?? '';
    const engagement = (row.likes ?? 0) + (row.comments ?? 0);

    add(byLength.get(lengthBucket(text))!, engagement);
    add(text.includes('?') ? question : statement, engagement);
    add(EMOJI.test(text) ? emoji : noEmoji, engagement);
  }

  return {
    captionLength: [...byLength]
      .filter(([, total]) => total.count > 0)
      .map(([bucket, total]) => ({ bucket, ...average(total) })),
    captionTone: { withQuestion: average(question), withoutQuestion: average(statement) },
    emojiUsage: { withEmoji: average(emoji), withoutEmoji: average(noEmoji) },
  };
}
