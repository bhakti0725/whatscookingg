import { screen, waitFor } from '@testing-library/react';
import { goTo } from '@/lib/navigate';
import { initialAuthState } from '@/store/auth-slice';
import { mockApi, renderWithStore } from '@/test/utils';
import Navbar from './Navbar';

jest.mock('next/navigation', () => ({ usePathname: () => '/insights' }));

const signedIn = {
  auth: { ...initialAuthState, user: { id: 1, username: 'bhakti', email: 'b@example.com' } },
};

test('shows who is signed in and marks the current page', () => {
  renderWithStore(<Navbar />, signedIn);

  expect(screen.getByText('bhakti')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Insights' })).toHaveAttribute('aria-current', 'page');
  expect(screen.getByRole('link', { name: 'Dashboard' })).not.toHaveAttribute('aria-current');
});

test('logs out and goes to the login page', async () => {
  mockApi({ 'POST /api/auth/logout': { body: { ok: true } } });
  const { user } = renderWithStore(<Navbar />, signedIn);

  await user.click(screen.getByRole('button', { name: 'Log out' }));

  await waitFor(() => expect(goTo).toHaveBeenCalledWith('/login'));
});
