import logger from '../utils/logger.js';
import { ApiError } from '../utils/apiError.js';

export const errorMiddleware = (err, req, res, next) => {
  let error = err;

  // Handle Prisma errors
  if (err.code === 'P2002') {
    error = new ApiError(409, 'Resource already exists');
  } else if (err.code === 'P2025') {
    error = new ApiError(404, 'Resource not found');
  } else if (err.code?.startsWith('P')) {
    error = new ApiError(400, 'Database operation failed');
  }

  const statusCode = error.statusCode || 500;
  const message = error.message || 'Internal Server Error';

  logger.error({
    statusCode,
    message,
    stack: error.stack,
    path: req.path,
    method: req.method,
    body: req.body,
    user: req.user?.id
  });

  res.status(statusCode).json({
    success: false,
    message,
    ...(error.errors && { errors: error.errors }),
    ...(process.env.NODE_ENV === 'development' && { stack: error.stack })
  });
};

export const notFoundMiddleware = (req, res, next) => {
  const error = new ApiError(404, `Route ${req.originalUrl} not found`);
  next(error);
};
