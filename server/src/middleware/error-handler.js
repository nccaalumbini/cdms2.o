import { AppError } from '../shared/errors/AppError.js';
import { ERROR_CODES } from '../config/constants.js';
import { env } from '../config/env.js';

export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    error: {
      code: ERROR_CODES.NOT_FOUND,
      message: `Route not found: ${req.method} ${req.originalUrl}`,
      requestId: req.requestId,
    },
  });
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      error: {
        code: err.code,
        message: err.message,
        details: err.details,
        requestId: req.requestId,
      },
    });
    return;
  }

  // multer (file uploads) throws MulterError for size/count/field violations — never a
  // 500, and never leak the raw multer message (it can echo the field name back).
  if (err.name === 'MulterError') {
    res.status(400).json({
      success: false,
      error: {
        code: ERROR_CODES.VALIDATION_ERROR,
        message: 'File upload was rejected.',
        details: { multerCode: err.code },
        requestId: req.requestId,
      },
    });
    return;
  }

  // Body-parser (express.json/urlencoded) throws plain errors, not AppError, for
  // malformed JSON and oversized payloads — map their status back to a proper
  // 4xx response instead of letting them fall through to a generic 500.
  const status = err.status ?? err.statusCode;
  if (typeof status === 'number' && status >= 400 && status < 500) {
    res.status(status).json({
      success: false,
      error: {
        code: status === 413 ? ERROR_CODES.BAD_REQUEST : ERROR_CODES.VALIDATION_ERROR,
        message: status === 413 ? 'Request body is too large.' : 'Malformed request.',
        requestId: req.requestId,
      },
    });
    return;
  }

  console.error(`[${req.requestId}]`, err);

  res.status(500).json({
    success: false,
    error: {
      code: ERROR_CODES.INTERNAL_SERVER_ERROR,
      message: 'An unexpected error occurred.',
      requestId: req.requestId,
      ...(env.isProduction ? {} : { debug: err.message }),
    },
  });
}

export function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}
