import { errorResponse } from '../utils/helpers.js';

/**
 * Global error handler middleware
 */
export const errorHandler = (err, req, res, next) => {
  console.error('Error:', err);

  // Sequelize validation error
  if (err.name === 'SequelizeValidationError') {
    const errors = err.errors.map(e => ({
      field: e.path,
      message: e.message
    }));

    return res.status(400).json(
      errorResponse('VALIDATION_ERROR', 'Validation failed', errors)
    );
  }

  // Sequelize unique constraint error
  if (err.name === 'SequelizeUniqueConstraintError') {
    return res.status(409).json(
      errorResponse('DUPLICATE_ERROR', 'Resource already exists', {
        field: err.errors[0]?.path
      })
    );
  }

  // Sequelize database error
  if (err.name === 'SequelizeDatabaseError') {
    return res.status(500).json(
      errorResponse('DATABASE_ERROR', 'Database operation failed')
    );
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json(
      errorResponse('INVALID_TOKEN', 'Invalid authentication token')
    );
  }

  if (err.name === 'TokenExpiredError') {
    return res.status(401).json(
      errorResponse('TOKEN_EXPIRED', 'Authentication token has expired')
    );
  }

  // Custom app errors
  if (err.statusCode) {
    return res.status(err.statusCode).json(
      errorResponse(err.code || 'ERROR', err.message, err.details)
    );
  }

  // Default server error
  res.status(500).json(
    errorResponse(
      'INTERNAL_ERROR',
      process.env.NODE_ENV === 'production'
        ? 'An unexpected error occurred'
        : err.message
    )
  );
};

/**
 * 404 Not Found handler
 */
export const notFoundHandler = (req, res) => {
  res.status(404).json(
    errorResponse('NOT_FOUND', `Route ${req.method} ${req.path} not found`)
  );
};

/**
 * Custom error class
 */
export class AppError extends Error {
  constructor(message, statusCode = 500, code = 'ERROR', details = {}) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    Error.captureStackTrace(this, this.constructor);
  }
}
