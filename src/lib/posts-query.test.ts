import { isWallClockTime } from './posts-query';

test.each(['2026-12-20T18:30', '2026-12-20T18:30:15', '2028-02-29T00:00'])(
  'accepts %s',
  (value) => {
    expect(isWallClockTime(value)).toBe(true);
  }
);

test.each(['2026-02-31T10:00', '2026-13-01T10:00', '2026-12-20', '', null])(
  'rejects %s',
  (value) => {
    expect(isWallClockTime(value)).toBe(false);
  }
);
