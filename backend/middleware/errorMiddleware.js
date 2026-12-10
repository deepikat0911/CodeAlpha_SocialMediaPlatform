const notFound = (req, res, next) => {
  const error = new Error(`Route not found - ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
};

const errorHandler = (err, _req, res, _next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';

  // Multer file size error
  if (err.code === 'LIMIT_FILE_SIZE') {
    statusCode = 400;
    message = 'Uploaded file exceeds the 5MB limit.';
  }

  // PostgreSQL unique violation
  if (err.code === '23505') {
    statusCode = 409;
    if (err.constraint && err.constraint.includes('email')) {
      message = 'An account with this email already exists.';
    } else if (err.constraint && err.constraint.includes('username')) {
      message = 'This username is already taken.';
    } else {
      message = 'Duplicate record violates a unique constraint.';
    }
  }

  // PostgreSQL foreign key / invalid syntax
  if (err.code === '22P02') {
    statusCode = 400;
    message = 'Invalid ID parameter format.';
  }

  if (process.env.NODE_ENV !== 'production' && statusCode >= 500) {
    console.error('Server Error:', err);
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV !== 'production' && statusCode >= 500 ? { stack: err.stack } : {}),
  });
};

module.exports = {
  notFound,
  errorHandler,
};
