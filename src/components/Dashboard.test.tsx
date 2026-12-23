import { screen, within } from '@testing-library/react';
import { makePost, mockApi, renderWithStore, sentBody } from '@/test/utils';
import Dashboard from './Dashboard';

test('shows an empty state when nothing is logged', async () => {
  mockApi({ 'GET /api/posts': { body: [] } });
  renderWithStore(<Dashboard />);

  expect(await screen.findByText(/No posts logged yet/)).toBeInTheDocument();
});

test('lists posts newest first and counts the ones waiting on results', async () => {
  mockApi({
    'GET /api/posts': {
      body: [
        makePost({ id: 1, caption_text: 'Older', posted_at: '2026-12-01T09:00:00' }),
        makePost({
          id: 2,
          caption_text: 'Newer',
          posted_at: '2026-12-20T18:30:00',
          results_logged: true,
          likes: 120,
          comments: 14,
          reach: 2000,
        }),
      ],
    },
  });
  renderWithStore(<Dashboard />);

  expect(await screen.findByText('2 posts logged · 1 waiting on results')).toBeInTheDocument();
  const [first, second] = screen.getAllByRole('listitem');
  expect(first).toHaveTextContent('Newer');
  expect(first).toHaveTextContent('120 likes');
  expect(second).toHaveTextContent('Older');
  expect(within(second).getByRole('button', { name: 'Save results' })).toBeInTheDocument();
});

test('shows the posting time exactly as it was entered', async () => {
  mockApi({ 'GET /api/posts': { body: [makePost({ posted_at: '2026-12-20T18:30:00' })] } });
  renderWithStore(<Dashboard />);

  expect(await screen.findByText(/20 Dec 2026.*6:30\s*pm/i)).toBeInTheDocument();
});

test('saving results swaps the form for the numbers', async () => {
  const post = makePost({ id: 5 });
  const fetchMock = mockApi({
    'GET /api/posts': { body: [post] },
    'PUT /api/posts/5/results': {
      body: { ...post, likes: 50, comments: 3, reach: 900, results_logged: true },
    },
  });
  const { user } = renderWithStore(<Dashboard />);

  await user.type(await screen.findByLabelText('Likes'), '50');
  await user.type(screen.getByLabelText('Comments'), '3');
  await user.type(screen.getByLabelText('Reach'), '900');
  await user.click(screen.getByRole('button', { name: 'Save results' }));

  expect(await screen.findByText('50')).toBeInTheDocument();
  expect(screen.queryByLabelText('Likes')).not.toBeInTheDocument();
  expect(sentBody(fetchMock, 1)).toEqual({ likes: 50, comments: 3, reach: 900 });
});

test('offers a retry when posts fail to load', async () => {
  mockApi({ 'GET /api/posts': { status: 500, body: { error: 'Could not fetch posts' } } });
  const { user } = renderWithStore(<Dashboard />);

  expect(await screen.findByRole('alert')).toHaveTextContent('Could not fetch posts');

  mockApi({ 'GET /api/posts': { body: [makePost()] } });
  await user.click(screen.getByRole('button', { name: 'Try again' }));

  expect(await screen.findByText('My first reel')).toBeInTheDocument();
});
