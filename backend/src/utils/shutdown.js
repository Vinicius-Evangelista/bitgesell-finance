/**
 * Graceful shutdown handler
 * @param {Server} server - Express server instance
 * @param {Logger} logger - Winston logger instance
 */
const gracefulShutdown = (server, logger) => {
  const shutdown = (signal) => {
    logger.info(`Received ${signal}. Starting graceful shutdown...`, {
      signal,
      timestamp: new Date().toISOString()
    });
    
    server.close((err) => {
      if (err) {
        logger.error('Error during server shutdown:', err);
        process.exit(1);
      }
      
      logger.info('Server closed successfully');
      
      logger.end();
      
      process.exit(0);
    });
    
    setTimeout(() => {
      logger.error('⚠️ Forced shutdown after 30 second timeout');
      process.exit(1);
    }, 30000);
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));

  // Handle uncaught exceptions
  process.on('uncaughtException', (err) => {
    logger.error('Uncaught Exception:', {
      error: err.message,
      stack: err.stack,
      timestamp: new Date().toISOString()
    });
    shutdown('uncaughtException');
  });

  // Handle unhandled promise rejections
  process.on('unhandledRejection', (reason, promise) => {
    logger.error('Unhandled Rejection:', {
      reason: reason instanceof Error ? reason.message : reason,
      stack: reason instanceof Error ? reason.stack : undefined,
      promise: promise.toString(),
      timestamp: new Date().toISOString()
    });
    shutdown('unhandledRejection');
  });

  logger.info('Graceful shutdown handlers registered');
};

module.exports = {
  gracefulShutdown
};
