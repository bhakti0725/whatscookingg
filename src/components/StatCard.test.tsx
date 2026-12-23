import { render, screen } from '@testing-library/react';
import StatCard from './StatCard';

test('shows its label and value', () => {
  render(<StatCard label="Best format" value="reel" />);

  expect(screen.getByText('Best format')).toBeInTheDocument();
  expect(screen.getByText('reel')).toBeInTheDocument();
});
