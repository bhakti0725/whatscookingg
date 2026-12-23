// Loaded before every test file (see jest.config.ts), and imported for the helpers below.
import '@testing-library/jest-dom';
import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactElement } from 'react';
import { Provider } from 'react-redux';
import type { Post } from '@/lib/types';
import { makeStore, type RootState } from '@/store';

// Real page loads don't exist in jsdom, so record where the app tried to go instead.
jest.mock('@/lib/api-client', () => ({
  ...jest.requireActual('@/lib/api-client'),
  goTo: jest.fn(),
}));

// jsdom has no layout: treat everything as on screen.
global.IntersectionObserver = class {
  constructor(private callback: IntersectionObserverCallback) {}
  observe() {
    this.callback(
      [{ isIntersecting: true } as IntersectionObserverEntry],
      this as unknown as IntersectionObserver
    );
  }
  unobserve() {}
  disconnect() {}
} as unknown as typeof IntersectionObserver;

beforeEach(() => {
  jest.clearAllMocks();
  // Each test decides what the API answers with mockApi().
  global.fetch = jest.fn(() => Promise.reject(new Error('Unexpected API call')));
});

/** Renders with the real Redux store, so tests cover component + slice together. */
export function renderWithStore(ui: ReactElement, preloadedState?: Partial<RootState>) {
  const store = makeStore(preloadedState);
  return {
    store,
    user: userEvent.setup(),
    ...render(<Provider store={store}>{ui}</Provider>),
  };
}

type Reply = { status?: number; body: unknown };

/** Answers API calls by "METHOD /path". Anything not listed fails the test. */
export function mockApi(replies: Record<string, Reply>) {
  const mock = jest.mocked(global.fetch);
  mock.mockImplementation(async (url, init) => {
    const key = `${init?.method ?? 'GET'} ${url}`;
    const reply = replies[key];
    if (!reply) throw new Error(`Unexpected API call: ${key}`);
    const status = reply.status ?? 200;
    return { ok: status < 400, status, json: async () => reply.body } as Response;
  });
  return mock;
}

export function sentBody(mock: jest.MockedFunction<typeof fetch>, call = 0) {
  return JSON.parse(mock.mock.calls[call][1]!.body as string);
}

export function makePost(overrides: Partial<Post> = {}): Post {
  return {
    id: 1,
    format: 'reel',
    caption_text: 'My first reel',
    hashtags: ['reels', 'bts'],
    posted_at: '2026-12-20T18:30:00',
    likes: null,
    comments: null,
    reach: null,
    results_logged: false,
    ...overrides,
  };
}
