import { fireEvent, screen, waitFor } from '@testing-library/react';
import { selectPosts } from '@/store/posts-slice';
import { makePost, mockApi, renderWithStore, sentBody } from '@/test/utils';
import PostForm from './PostForm';

test('needs a posting time before it saves', async () => {
  const { user } = renderWithStore(<PostForm />);

  await user.click(screen.getByRole('button', { name: 'Log post' }));

  expect(screen.getByRole('alert')).toHaveTextContent('Pick when this post went live');
  expect(fetch).not.toHaveBeenCalled();
});

test('cleans up hashtags, adds the post to the store and clears the form', async () => {
  const saved = makePost({ id: 7, format: 'carousel' });
  const fetchMock = mockApi({ 'POST /api/posts': { status: 201, body: saved } });
  const { user, store } = renderWithStore(<PostForm />);

  await user.selectOptions(screen.getByLabelText('Format'), 'carousel');
  await user.type(screen.getByLabelText('Caption'), 'Behind the scenes');
  await user.type(screen.getByLabelText(/Hashtags/), '#reels, bts , ,reels');
  fireEvent.change(screen.getByLabelText('Posted at'), { target: { value: '2026-12-20T18:30' } });
  await user.click(screen.getByRole('button', { name: 'Log post' }));

  await waitFor(() => expect(screen.getByLabelText('Caption')).toHaveValue(''));
  expect(sentBody(fetchMock)).toEqual({
    format: 'carousel',
    caption_text: 'Behind the scenes',
    hashtags: ['reels', 'bts'],
    posted_at: '2026-12-20T18:30',
  });
  expect(selectPosts(store.getState())).toEqual([saved]);
});

test('keeps what was typed when saving fails', async () => {
  mockApi({ 'POST /api/posts': { status: 500, body: { error: 'Could not create post' } } });
  const { user } = renderWithStore(<PostForm />);

  await user.type(screen.getByLabelText('Caption'), 'Do not lose me');
  fireEvent.change(screen.getByLabelText('Posted at'), { target: { value: '2026-12-20T18:30' } });
  await user.click(screen.getByRole('button', { name: 'Log post' }));

  expect(await screen.findByRole('alert')).toHaveTextContent('Could not create post');
  expect(screen.getByLabelText('Caption')).toHaveValue('Do not lose me');
});
