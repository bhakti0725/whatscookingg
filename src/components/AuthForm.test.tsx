import { screen, waitFor } from '@testing-library/react';
import { goTo } from '@/lib/navigate';
import { mockApi, renderWithStore, sentBody } from '@/test/utils';
import AuthForm from './AuthForm';

const bhakti = { id: 1, username: 'bhakti', email: 'b@example.com' };

test('logs in and opens the dashboard', async () => {
  const fetchMock = mockApi({ 'POST /api/auth/login': { body: { user: bhakti } } });
  const { user, store } = renderWithStore(<AuthForm mode="login" />);

  await user.type(screen.getByLabelText('Email'), 'b@example.com');
  await user.type(screen.getByLabelText('Password'), 'password123');
  await user.click(screen.getByRole('button', { name: 'Log in' }));

  await waitFor(() => expect(goTo).toHaveBeenCalledWith('/'));
  expect(sentBody(fetchMock)).toEqual({ email: 'b@example.com', password: 'password123' });
  expect(store.getState().auth.user).toEqual(bhakti);
});

test('shows the server error on a wrong password and stays on the page', async () => {
  mockApi({
    'POST /api/auth/login': { status: 401, body: { error: 'Invalid email or password' } },
  });
  const { user } = renderWithStore(<AuthForm mode="login" />);

  await user.type(screen.getByLabelText('Email'), 'b@example.com');
  await user.type(screen.getByLabelText('Password'), 'wrong');
  await user.click(screen.getByRole('button', { name: 'Log in' }));

  expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password');
  expect(goTo).not.toHaveBeenCalled();
  expect(screen.getByRole('button', { name: 'Log in' })).toBeEnabled();
});

test('asks for a username only when signing up', () => {
  const { unmount } = renderWithStore(<AuthForm mode="login" />);
  expect(screen.queryByLabelText('Username')).not.toBeInTheDocument();
  unmount();

  renderWithStore(<AuthForm mode="signup" />);
  expect(screen.getByLabelText('Username')).toBeRequired();
});
