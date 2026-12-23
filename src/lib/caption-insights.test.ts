import { analyseCaptions } from './caption-insights';

const row = (caption_text: string, likes: number, comments = 0) => ({
  caption_text,
  likes,
  comments,
});

test('averages engagement by length, question and emoji', () => {
  const result = analyseCaptions([
    row('Which one? 🔥', 100, 10),
    row('Plain and short', 50),
    row('x'.repeat(150), 25),
  ]);

  expect(result.captionLength).toEqual([
    { bucket: 'short (<60 chars)', avg_engagement: 80, post_count: 2 },
    { bucket: 'long (150+ chars)', avg_engagement: 25, post_count: 1 },
  ]);
  expect(result.captionTone.withQuestion).toEqual({ avg_engagement: 110, post_count: 1 });
  expect(result.captionTone.withoutQuestion).toEqual({ avg_engagement: 37.5, post_count: 2 });
  expect(result.emojiUsage.withEmoji).toEqual({ avg_engagement: 110, post_count: 1 });
});

test('gives null averages, not NaN, when there are no posts', () => {
  const result = analyseCaptions([]);

  expect(result.captionLength).toEqual([]);
  expect(result.captionTone.withQuestion).toEqual({ avg_engagement: null, post_count: 0 });
});
