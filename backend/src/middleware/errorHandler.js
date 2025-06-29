const { logger } = require('../config/logger');

const errorHandlers = {
  'NETWORK_ERROR': (error) => {
    logger.error('Network error occurred:', error);
    return { message: 'Network connection failed', status: 500 };
  },
  'VALIDATION_ERROR': (error) => {
    logger.error('Validation failed:', error);
    return { message: error.message || 'Validation failed', status: 400 };
  },
  'AUTHENTICATION_ERROR': (error) => {
    logger.error('Authentication failed:', error);
    return { message: 'Authentication failed', status: 401 };
  },
  'AUTHORIZATION_ERROR': (error) => {
    logger.error('Authorization denied:', error);
    return { message: 'Access denied', status: 403 };
  },
  'TIMEOUT_ERROR': (error) => {
    logger.error('Request timeout:', error);
    return { message: 'Request timeout', status: 408 };
  },
  'NOT_FOUND_ERROR': (error) => {
    logger.error('Resource not found:', error);
    return { message: error.message || 'Resource not found', status: 404 };
  },
  'DEFAULT': (error) => {
    logger.error('Unhandled error:', error);
    return { message: error.message || 'Server Error', status: error.status || 500 };
  }
};

const notFound = (req, res, next) => {
  const err = new Error(`Route Not Found - ${req.originalUrl}`);
  err.status = 404;
  next(err);
}
const errorHandler = (err, req, res, next) => {

  
  let errorType = 'DEFAULT';
  
  if (err.name === 'NOT_FOUND_ERROR') {
    errorType = 'NOT_FOUND_ERROR';
  } else if (err.name === 'ValidationError') {
    errorType = 'VALIDATION_ERROR';
  } else if (err.code === 'ECONNREFUSED' || err.code === 'ENOTFOUND') {
    errorType = 'NETWORK_ERROR';
  }
  
  const handler = errorHandlers[errorType] || errorHandlers['DEFAULT'];
  const errorResponse = handler(err);

  res.status(errorResponse.status).json({
    success: false,
    error: errorResponse.message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
};

module.exports = { 
  errorHandler,
  notFound
};