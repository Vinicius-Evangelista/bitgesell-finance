const express = require('express');
const cors = require('cors');
const { requestLogger } = require('./logger');
const { rateLimiters, securityMiddleware } = require('../middleware/security');
const { errorHandler } = require('../middleware/errorHandler');


require('../schemas');
const setupSwagger = require('./swagger-simple');

/**
 * Setup all middleware in the correct order
 * @param {Express} app - Express application instance
 */
const setupMiddleware = (app) => {
  app.use(securityMiddleware);

  app.use(rateLimiters.general);

  app.use(cors({ 
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true
  }));


  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  app.use(requestLogger);


  setupSwagger(app);
};

module.exports = {
  setupMiddleware
};
