const errorHandler = (err, req, res, next) => {
  console.error('Server Error:', err);

  const statusCode = err.statusCode || (res.statusCode === 200 ? 500 : res.statusCode);
  
  res.status(statusCode).json({
    success: false,
    error: err.name || 'ServerError',
    message: err.message || 'Something went wrong on the server. Please try again.',
    stack: process.env.NODE_ENV === 'production' ? undefined : err.stack
  });
};

module.exports = errorHandler;
