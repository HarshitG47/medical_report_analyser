const errorHandler = (err, req, res, next) => {
  // If status was explicitly set before calling next(error), use it.
  // Otherwise fall back to 500. Never use 200 as an error status.
  const statusCode = res.statusCode && res.statusCode !== 200 ? res.statusCode : 500;

  res.status(statusCode).json({
    message: err.message,
    stack: process.env.NODE_ENV === 'production' ? null : err.stack,
  });
};

module.exports = { errorHandler };
