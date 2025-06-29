const itemsRouter = require('../routes/items');
const statsRouter = require('../routes/stats');
const { rateLimiters } = require('../middleware/security');
const { errorHandler } = require('../middleware/errorHandler');

/**
 * GET /health
 * @summary Health check endpoint
 * @tags System
 * @return {HealthCheck} 200 - Health status information
 */
const healthCheckHandler = (req, res) => {
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    version: process.env.npm_package_version || '2.0.0',
    environment: process.env.NODE_ENV || 'development'
  });
};

/**
 * GET /api
 * @summary API information
 * @tags System
 * @return {ApiInfo} 200 - API information and available endpoints
 */
const apiInfoHandler = (req, res) => {
  res.json({
    name: 'Items API',
    version: '2.0.0',
    description: 'A modern Express API for managing items with advanced features',
    features: [
      'Data validation with Joi',
      'Rate limiting and security',
      'Structured logging with Winston',
      'Health check endpoint',
      'Graceful shutdown',
      'Comprehensive error handling'
    ],
    documentation: {
      swagger: '/api-docs',
      endpoints: {
        health: '/health',
        apiInfo: '/api',
        items: '/api/items',
        stats: '/api/stats'
      }
    },
    status: 'healthy'
  });
};

/**
 * Setup all application routes
 * @param {Express} app - Express application instance
 */
const setupRoutes = (app) => {
  // Root redirect to documentation
  app.get('/', (req, res) => {
    res.redirect('/api-docs');
  });

  // System endpoints
  app.get('/health', healthCheckHandler);
  app.get('/api', apiInfoHandler);

  // API routes with appropriate rate limiting
  app.use('/api/items', rateLimiters.mutations, itemsRouter);
  app.use('/api/stats', statsRouter);

  // 404 handler for undefined routes
  app.use('*', (req, res, next) => {
    const err = new Error(`Route not found: ${req.method} ${req.originalUrl}`);
    err.status = 404;
    next(err);
  });

  app.use(errorHandler);
};

module.exports = {
  setupRoutes
};
