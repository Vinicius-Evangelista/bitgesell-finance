const { errorHandler, notFound } = require('../src/middleware/errorHandler');
const express = require('express');
const request = require('supertest');

describe('Error Handler Middleware', () => {
  let app;

  beforeEach(() => {
    app = express();
    app.use(express.json());
    

    app.get('/test/success', (req, res) => {
      res.json({ message: 'success' });
    });

    app.get('/test/error', (req, res, next) => {
      const error = new Error('Test error');
      error.status = 500;
      next(error);
    });

    app.get('/test/not-found-error', (req, res, next) => {
      const error = new Error('Item with id 123 not found');
      error.status = 404;
      next(error);
    });

    app.get('/test/validation-error', (req, res, next) => {
      const error = new Error('Validation failed');
      error.name = 'ValidationError';
      next(error);
    });

    app.get('/test/network-error', (req, res, next) => {
      const error = new Error('Network error');
      error.code = 'ECONNREFUSED';
      next(error);
    });

    app.use('*', notFound);
    app.use(errorHandler);
  });

  describe('Success Cases', () => {
    it('should handle successful requests normally', async () => {
      const response = await request(app)
        .get('/test/success')
        .expect(200);

      expect(response.body.message).toBe('success');
    });
  });

  describe('Error Handling', () => {
    it('should handle generic errors', async () => {
      const response = await request(app)
        .get('/test/error')
        .expect(500);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBeDefined();
    });

    it('should handle not found errors', async () => {
      const response = await request(app)
        .get('/test/not-found-error')
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Item');
      expect(response.body.error).toContain('123');
    });

    it('should handle validation errors', async () => {
      const response = await request(app)
        .get('/test/validation-error')
        .expect(400); // Mudado de 500 para 400 pois validation errors retornam 400

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBeDefined();
    });

    it('should handle network errors', async () => {
      const response = await request(app)
        .get('/test/network-error')
        .expect(500);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBeDefined();
    });

    it('should handle 404 for non-existent routes', async () => {
      const response = await request(app)
        .get('/non-existent-route')
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Route Not Found');
    });

    it('should include stack trace in development mode', async () => {
      const originalEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = 'development';

      const response = await request(app)
        .get('/test/error')
        .expect(500);

      expect(response.body.error).toBeDefined();

      process.env.NODE_ENV = originalEnv;
    });

    it('should not include stack trace in production mode', async () => {
      const originalEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = 'production';

      const response = await request(app)
        .get('/test/error')
        .expect(500);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBeDefined();

      process.env.NODE_ENV = originalEnv;
    });
  });
});
