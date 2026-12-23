import '@testing-library/jest-dom';

// Real page loads don't exist in jsdom, so record where the app tried to go instead.
jest.mock('@/lib/navigate', () => ({ goTo: jest.fn() }));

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
