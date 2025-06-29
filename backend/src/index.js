const express = require('express');
const { logger } = require('./config/logger');
const { gracefulShutdown } = require('./utils/shutdown');
const { setupMiddleware } = require('./config/middleware');
const { setupRoutes } = require('./config/routes');

const app = express();
const port = process.env.PORT || 3001;

setupMiddleware(app);
setupRoutes(app);

// Start server with graceful shutdown
const server = app.listen(port, () => {
  logger.info(`Server running on http://localhost:${port}`, {
    port,
    environment: process.env.NODE_ENV || 'development',
    nodeVersion: process.version,
    timestamp: new Date().toISOString()
  });
});

// Setup graceful shutdown
gracefulShutdown(server, logger);