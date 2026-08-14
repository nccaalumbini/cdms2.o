import { ERROR_CODES } from '../../config/constants.js';

export class AppError extends Error {
  constructor(message, { statusCode = 500, code = ERROR_CODES.INTERNAL_SERVER_ERROR, details } = {}) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

export class ValidationError extends AppError {
  constructor(message = 'Invalid request.', details) {
    super(message, { statusCode: 400, code: ERROR_CODES.VALIDATION_ERROR, details });
    this.name = 'ValidationError';
  }
}

export class NotFoundError extends AppError {
  constructor(message = 'Resource not found.') {
    super(message, { statusCode: 404, code: ERROR_CODES.NOT_FOUND });
    this.name = 'NotFoundError';
  }
}

export class ConflictError extends AppError {
  constructor(message = 'Resource conflict.', details) {
    super(message, { statusCode: 409, code: ERROR_CODES.CONFLICT, details });
    this.name = 'ConflictError';
  }
}
