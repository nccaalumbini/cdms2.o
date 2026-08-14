import rateLimit from 'express-rate-limit';

// The automated test suite drives the in-process app through supertest at a rate no
// real client could sustain — rate limiting is an operational concern, not something
// under test here, so it's disabled only under NODE_ENV=test.
const skipInTests = () => process.env.NODE_ENV === 'test';

export const apiRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: true,
  legacyHeaders: false,
  skip: skipInTests,
  message: {
    success: false,
    error: { code: 'RATE_LIMITED', message: 'Too many requests. Please try again later.' },
  },
});

// File uploads are far more expensive (disk I/O, workbook parsing, ~2000 DB writes) than
// a typical API call, so they get a much tighter independent budget.
export const importUploadRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  skip: skipInTests,
  message: {
    success: false,
    error: { code: 'RATE_LIMITED', message: 'Too many uploads. Please try again later.' },
  },
});
