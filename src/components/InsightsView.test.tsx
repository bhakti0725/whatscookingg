import { screen } from '@testing-library/react';
import type { Insights } from '@/lib/types';
import { saveResults } from '@/store/posts-slice';
import { makePost, mockApi, renderWithStore } from '@/test-utils';
import InsightsView from './InsightsView';

// jsdom has no layout, so Recharts can't draw. Check the data it is given instead.
jest.mock('./EngagementChart', () => ({
  __esModule: true,
  default: ({ rows }: { rows: { label: string; value: number }[] }) => (
    <div>{rows.map((row) => `${row.label}: ${row.value}`).join(', ')}</div>
  ),
}));

const none = { avg_engagement: null, post_count: 0 };

const insights: Insights = {
  byFormat: [
    { format: 'reel', avg_engagement: 134, avg_reach: 2000, post_count: 2 },
    { format: 'single', avg_engagement: 40, avg_reach: 500, post_count: 1 },
  ],
  byTimeWindow: [{ time_window: 'evening (5pm-10pm)', avg_engagement: 102.7, post_count: 3 }],
  topHashtags: [{ hashtag: 'bts', avg_engagement: 134, post_count: 2 }],
  captionLength: [{ bucket: 'short (<60 chars)', avg_engagement: 102.7, post_count: 3 }],
  captionTone: { withQuestion: { avg_engagement: 150, post_count: 1 }, withoutQuestion: none },
  emojiUsage: { withEmoji: none, withoutEmoji: none },
  totalLoggedPosts: 3,
};

test('sums up what works best', async () => {
  mockApi({ 'GET /api/insights': { body: insights } });
  renderWithStore(<InsightsView />);

  expect(await screen.findByText('Based on 3 posts with results logged.')).toBeInTheDocument();
  expect(screen.getByText('Best format').parentElement).toHaveTextContent('reel');
  expect(screen.getByText('Best time to post').parentElement).toHaveTextContent('evening');
  expect(screen.getByText('Top hashtag').parentElement).toHaveTextContent('#bts');
  expect(screen.getByText('No question').parentElement).toHaveTextContent('—');
  expect(await screen.findByText('reel: 134, single: 40')).toBeInTheDocument();
});

test('says so when there is not enough data', async () => {
  mockApi({ 'GET /api/insights': { body: { ...insights, totalLoggedPosts: 0 } } });
  renderWithStore(<InsightsView />);

  expect(await screen.findByRole('heading', { name: 'Not enough data yet' })).toBeInTheDocument();
});

test('refetches after new results are saved', async () => {
  const post = makePost({ id: 5, results_logged: true });
  mockApi({
    'GET /api/insights': { body: insights },
    'PUT /api/posts/5/results': { body: post },
  });
  const { store } = renderWithStore(<InsightsView />);
  await screen.findByText('Based on 3 posts with results logged.');

  mockApi({
    'GET /api/insights': { body: { ...insights, totalLoggedPosts: 4 } },
    'PUT /api/posts/5/results': { body: post },
  });
  store.dispatch(saveResults({ id: 5, results: { likes: 1, comments: 1, reach: 1 } }));

  expect(await screen.findByText('Based on 4 posts with results logged.')).toBeInTheDocument();
});
