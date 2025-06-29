const request = require('supertest');
const express = require('express');
const fs = require('fs');
const itemsRouter = require('../src/routes/items');
const { notFound, errorHandler } = require('../src/middleware/errorHandler');

describe('Items Routes - Integration Tests', () => {
  let app;

  beforeAll(() => {
    app = express();
    app.use(express.json());
    app.use('/api/items', itemsRouter);
    app.use('*', notFound);
    app.use(errorHandler);
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Performance and Load Testing', () => {
    it('should handle multiple concurrent requests', async () => {
      const mockData = Array.from({ length: 100 }, (_, i) => ({
        id: i + 1,
        name: `Item ${i + 1}`,
        category: 'Test',
        price: (i + 1) * 10
      }));

      jest.spyOn(fs.promises, 'readFile').mockResolvedValue(JSON.stringify(mockData));

      const requests = Array.from({ length: 10 }, () =>
        request(app).get('/api/items?limit=100')
      );

      const responses = await Promise.all(requests);

      responses.forEach(response => {
        expect(response.status).toBe(200);
        expect(response.body.items).toHaveLength(100);
      });

      fs.promises.readFile.mockRestore();
    });

    it('should handle large datasets efficiently', async () => {
      const largeDataset = Array.from({ length: 1000 }, (_, i) => ({
        id: i + 1,
        name: `Item ${i + 1}`,
        category: `Category ${Math.floor(i / 100) + 1}`,
        price: Math.random() * 1000
      }));

      jest.spyOn(fs.promises, 'readFile').mockResolvedValue(JSON.stringify(largeDataset));

      const start = Date.now();
      const response = await request(app)
        .get('/api/items?limit=50')
        .expect(200);
      const duration = Date.now() - start;

      expect(response.body.items).toHaveLength(50);
      expect(duration).toBeLessThan(1000);

      fs.promises.readFile.mockRestore();
    });
  });

  describe('Data Validation and Edge Cases', () => {
    beforeEach(() => {
      jest.spyOn(fs.promises, 'readFile').mockResolvedValue(JSON.stringify([
        { id: 1, name: 'Item 1', category: 'Cat1', price: 100 }
      ]));
      jest.spyOn(fs.promises, 'writeFile').mockResolvedValue();
    });

    afterEach(() => {
      fs.promises.readFile.mockRestore();
      fs.promises.writeFile.mockRestore();
    });

    it('should handle special characters in item names', async () => {
      const specialItem = {
        name: 'Café Münü & Co. (™)',
        category: 'Special Characters',
        price: 99.99
      };

      const response = await request(app)
        .post('/api/items')
        .send(specialItem)
        .expect(201);

      expect(response.body.name).toBe(specialItem.name);
    });

    it('should handle very long item names', async () => {
      const longName = 'A'.repeat(1000); // Mais longo que o limite de 100 caracteres
      const longItem = {
        name: longName,
        category: 'Long Names',
        price: 100
      };

      const response = await request(app)
        .post('/api/items')
        .send(longItem)
        .expect(400); // Mudado para 400 pois falha na validação

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Validation failed');
    });

    it('should handle numeric strings as prices', async () => {
      const item = {
        name: 'Test Item',
        category: 'Test',
        price: '123.45'
      };

      const response = await request(app)
        .post('/api/items')
        .send(item)
        .expect(201);

      expect(response.body.price).toBe(123.45); // Joi converte string para número
    });

    it('should handle negative prices', async () => {
      const item = {
        name: 'Discount Item',
        category: 'Sale',
        price: -50
      };

      const response = await request(app)
        .post('/api/items')
        .send(item)
        .expect(400); // Mudado para 400 pois nossa validação só aceita valores positivos

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Validation failed');
    });

    it('should handle zero price', async () => {
      const item = {
        name: 'Free Item',
        category: 'Free',
        price: 0
      };

      const response = await request(app)
        .post('/api/items')
        .send(item)
        .expect(400); // Mudado para 400 pois nossa validação só aceita valores positivos

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Validation failed');
    });
  });

  describe('Query Parameter Edge Cases', () => {
    beforeEach(() => {
      jest.spyOn(fs.promises, 'readFile').mockResolvedValue(JSON.stringify([
        { id: 1, name: 'Item One', category: 'Category A', price: 100 },
        { id: 2, name: 'Item Two', category: 'Category B', price: 200 },
        { id: 3, name: 'Item Three', category: 'Category A', price: 300 }
      ]));
    });

    afterEach(() => {
      fs.promises.readFile.mockRestore();
    });

    it('should handle limit parameter as string', async () => {
      const response = await request(app)
        .get('/api/items?limit=2')
        .expect(200);

      expect(response.body.items).toHaveLength(2);
    });

    it('should handle invalid limit parameter', async () => {
      const response = await request(app)
        .get('/api/items?limit=invalid')
        .expect(400); // Mudado para 400 pois nossa validação rejeita parâmetros inválidos

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Validation failed');
    });

    it('should handle negative limit parameter', async () => {
      const response = await request(app)
        .get('/api/items?limit=-1')
        .expect(400); // Mudado para 400 pois nossa validação só aceita valores positivos

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Validation failed');
    });

    it('should handle limit larger than dataset', async () => {
      const response = await request(app)
        .get('/api/items?limit=100')
        .expect(200);

      expect(response.body.items).toHaveLength(3); 
    });

    it('should handle empty query parameter', async () => {
      const response = await request(app)
        .get('/api/items?q=')
        .expect(200); // Voltando para 200 pois nossa validação permite strings vazias para q

      expect(response.body.items).toHaveLength(3); 
    });

    it('should handle special characters in query', async () => {
      jest.spyOn(fs.promises, 'readFile').mockResolvedValue(JSON.stringify([
        { id: 1, name: 'Café & Restaurant', category: 'Food', price: 100 }
      ]));

      const response = await request(app)
        .get('/api/items?q=Café')
        .expect(200);

      expect(response.body.items).toHaveLength(1);
      expect(response.body.items[0].name).toBe('Café & Restaurant');
    });

    it('should handle multiple query parameters', async () => {
      const response = await request(app)
        .get('/api/items?q=Item&limit=1&extra=ignored')
        .expect(200);

      expect(response.body.items).toHaveLength(1);
      expect(response.body.items[0].name).toContain('Item');
    });
  });

  describe('Error Recovery and Resilience', () => {
    it('should recover from temporary file system errors', async () => {
      
      jest.spyOn(fs.promises, 'readFile')
        .mockRejectedValueOnce(new Error('Temporary error'))
        .mockResolvedValueOnce(JSON.stringify([
          { id: 1, name: 'Recovery Item', category: 'Test', price: 100 }
        ]));


      await request(app)
        .get('/api/items')
        .expect(500);

      const response = await request(app)
        .get('/api/items')
        .expect(200);

      expect(response.body.items).toHaveLength(1);
      expect(response.body.items[0].name).toBe('Recovery Item');

      fs.promises.readFile.mockRestore();
    });

    it('should handle corrupted JSON gracefully', async () => {
      jest.spyOn(fs.promises, 'readFile').mockResolvedValue('{"invalid": json}');

      const response = await request(app)
        .get('/api/items')
        .expect(500);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBeDefined();

      fs.promises.readFile.mockRestore();
    });
  });
});
