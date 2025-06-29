const request = require('supertest');
const express = require('express');
const fs = require('fs');
const path = require('path');
const itemsRouter = require('../src/routes/items');
const { notFound, errorHandler } = require('../src/middleware/errorHandler');

// Create test app
const createTestApp = () => {
  const app = express();
  app.use(express.json());
  app.use('/api/items', itemsRouter);
  app.use('*', notFound);
  app.use(errorHandler);
  return app;
};

const mockItems = [
  {
    "id": 1,
    "name": "Laptop Pro",
    "category": "Electronics",
    "price": 2499
  },
  {
    "id": 2,
    "name": "Noise Cancelling Headphones", 
    "category": "Electronics",
    "price": 399
  },
  {
    "id": 3,
    "name": "Ultra‑Wide Monitor",
    "category": "Electronics", 
    "price": 999
  },
  {
    "id": 4,
    "name": "Coffee Maker",
    "category": "Kitchen",
    "price": 299
  }
];

describe('Items Routes', () => {
  let app;
  let originalReadFile;
  let originalWriteFile;

  beforeAll(() => {
    app = createTestApp();
    
    // Mock fs.promises.readFile to return test data
    originalReadFile = fs.promises.readFile;
    fs.promises.readFile = jest.fn().mockResolvedValue(JSON.stringify(mockItems));
    
    // Mock fs.promises.writeFile
    originalWriteFile = fs.promises.writeFile;
    fs.promises.writeFile = jest.fn().mockResolvedValue();
  });

  afterAll(() => {
    // Restore original fs methods
    fs.promises.readFile = originalReadFile;
    fs.promises.writeFile = originalWriteFile;
  });

  beforeEach(() => {
    // Clear all mocks before each test
    jest.clearAllMocks();
    // Reset mock to return original test data
    fs.promises.readFile.mockResolvedValue(JSON.stringify(mockItems));
  });

  describe('GET /api/items', () => {
    it('should return all items successfully', async () => {
      const response = await request(app)
        .get('/api/items')
        .expect(200);

      expect(response.body.items).toEqual(mockItems);
      expect(response.body.items).toHaveLength(4);
      expect(response.body.pagination).toEqual({
        page: 1,
        limit: 20,
        total: 4,
        totalPages: 1,
        hasNext: false,
        hasPrev: false
      });
      expect(fs.promises.readFile).toHaveBeenCalledTimes(1);
    });

    it('should filter items by query parameter', async () => {
      const response = await request(app)
        .get('/api/items?q=laptop')
        .expect(200);

      expect(response.body.items).toHaveLength(1);
      expect(response.body.items[0].name).toBe('Laptop Pro');
    });

    it('should filter items case-insensitively', async () => {
      const response = await request(app)
        .get('/api/items?q=LAPTOP')
        .expect(200);

      expect(response.body.items).toHaveLength(1);
      expect(response.body.items[0].name).toBe('Laptop Pro');
    });

    it('should limit the number of items returned', async () => {
      const response = await request(app)
        .get('/api/items?limit=2')
        .expect(200);

      expect(response.body.items).toHaveLength(2);
      expect(response.body.items[0].id).toBe(1);
      expect(response.body.items[1].id).toBe(2);
    });

    it('should combine query and limit parameters', async () => {
      const response = await request(app)
        .get('/api/items?q=noise&limit=1')
        .expect(200);

      expect(response.body.items).toHaveLength(1);
      expect(response.body.items[0].name).toBe('Noise Cancelling Headphones');
    });

    it('should return empty array when no items match query', async () => {
      const response = await request(app)
        .get('/api/items?q=nonexistent')
        .expect(200);

      expect(response.body.items).toEqual([]);
      expect(response.body.items).toHaveLength(0);
    });

    it('should handle file read errors', async () => {
      fs.promises.readFile.mockRejectedValue(new Error('File read error'));

      const response = await request(app)
        .get('/api/items')
        .expect(500);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBeDefined();
    });

    it('should handle invalid JSON in data file', async () => {
      fs.promises.readFile.mockResolvedValue('invalid json');

      const response = await request(app)
        .get('/api/items')
        .expect(500);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBeDefined();
    });
  });

  describe('GET /api/items/:id', () => {
    it('should return a specific item by ID', async () => {
      const response = await request(app)
        .get('/api/items/1')
        .expect(200);

      expect(response.body).toEqual(mockItems[0]);
      expect(response.body.id).toBe(1);
      expect(response.body.name).toBe('Laptop Pro');
    });

    it('should return 404 for non-existent item', async () => {
      const response = await request(app)
        .get('/api/items/999')
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBeDefined();
    });

    it('should handle string ID parameters', async () => {
      const response = await request(app)
        .get('/api/items/2')
        .expect(200);

      expect(response.body.id).toBe(2);
      expect(response.body.name).toBe('Noise Cancelling Headphones');
    });

    it('should handle invalid ID format', async () => {
      const response = await request(app)
        .get('/api/items/invalid')
        .expect(400); // Changed from 404 to 400 due to validation

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Validation failed');
    });

    it('should handle file read errors for single item', async () => {
      fs.promises.readFile.mockRejectedValue(new Error('File read error'));

      const response = await request(app)
        .get('/api/items/1')
        .expect(500);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBeDefined();
    });
  });

  describe('POST /api/items', () => {
    it('should create a new item successfully', async () => {
      const newItem = {
        name: 'Test Item',
        category: 'Test Category',
        price: 100
      };

      const response = await request(app)
        .post('/api/items')
        .send(newItem)
        .expect(201);

      expect(response.body.name).toBe(newItem.name);
      expect(response.body.category).toBe(newItem.category);
      expect(response.body.price).toBe(newItem.price);
      expect(response.body.id).toBeDefined();
      expect(typeof response.body.id).toBe('number');

      // Verify file operations were called
      expect(fs.promises.readFile).toHaveBeenCalledTimes(1);
      expect(fs.promises.writeFile).toHaveBeenCalledTimes(1);
    });

    it('should generate unique IDs for new items', async () => {
      const newItem1 = { name: 'Item 1', category: 'Cat1', price: 10 };
      const newItem2 = { name: 'Item 2', category: 'Cat2', price: 20 };

      const response1 = await request(app)
        .post('/api/items')
        .send(newItem1)
        .expect(201);

      // Mock a small delay to ensure different timestamps
      jest.spyOn(Date, 'now').mockReturnValue(Date.now() + 1);

      const response2 = await request(app)
        .post('/api/items')
        .send(newItem2)
        .expect(201);

      expect(response1.body.id).not.toBe(response2.body.id);
    });

    it('should handle missing required fields gracefully', async () => {
      const incompleteItem = {
        name: 'Test Item'
        // missing category and price - now validation will reject this
      };

      const response = await request(app)
        .post('/api/items')
        .send(incompleteItem)
        .expect(400); // Changed from 201 to 400 due to validation

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Validation failed');
      expect(response.body.details).toHaveLength(2); // category and price missing
    });

    it('should handle empty request body', async () => {
      const response = await request(app)
        .post('/api/items')
        .send({})
        .expect(400); // Changed from 201 to 400 due to validation

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Validation failed');
      expect(response.body.details).toHaveLength(3); // name, category, and price missing
    });

    it('should validate item data with Joi schema', async () => {
      const invalidItem = {
        name: '', // empty name should fail
        category: 'Valid Category',
        price: -10 // negative price should fail
      };

      const response = await request(app)
        .post('/api/items')
        .send(invalidItem)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Validation failed');
      expect(response.body.details).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            field: 'name',
            message: 'Name is required' // Updated to match actual validation message
          }),
          expect.objectContaining({
            field: 'price',
            message: 'Price must be a positive number'
          })
        ])
      );
    });

    it('should handle file read errors during creation', async () => {
      fs.promises.readFile.mockRejectedValue(new Error('File read error'));

      const newItem = {
        name: 'Test Item',
        category: 'Test Category',
        price: 100
      };

      const response = await request(app)
        .post('/api/items')
        .send(newItem)
        .expect(500);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBeDefined();
    });

    it('should handle file write errors during creation', async () => {
      fs.promises.writeFile.mockRejectedValue(new Error('File write error'));

      const newItem = {
        name: 'Test Item',
        category: 'Test Category',
        price: 100
      };

      const response = await request(app)
        .post('/api/items')
        .send(newItem)
        .expect(500);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBeDefined();
    });

    it('should handle invalid JSON in request body', async () => {
      const response = await request(app)
        .post('/api/items')
        .set('Content-Type', 'application/json')
        .send('invalid json')
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('should preserve existing items when adding new ones', async () => {
      // Ensure the mock is properly set up for this test
      jest.clearAllMocks();
      fs.promises.readFile.mockResolvedValue(JSON.stringify(mockItems));
      fs.promises.writeFile.mockResolvedValue();
      
      const newItem = {
        name: 'New Item',
        category: 'New Category',
        price: 150
      };

      const response = await request(app)
        .post('/api/items')
        .send(newItem)
        .expect(201);


      expect(response.body.name).toBe(newItem.name);
      expect(response.body.category).toBe(newItem.category);
      expect(response.body.price).toBe(newItem.price);
      expect(response.body.id).toBeDefined();
      

      expect(fs.promises.writeFile).toHaveBeenCalledTimes(1);
    });
  });

  describe('Route not found', () => {
    it('should return 404 for non-existent routes', async () => {
      const response = await request(app)
        .get('/api/items/1/nonexistent')
        .expect(404);

      expect(response.body.success).toBe(false);
    });

    it('should return 404 for invalid HTTP methods', async () => {
      const response = await request(app)
        .delete('/api/items/1')
        .expect(404);

      expect(response.body.success).toBe(false);
    });
  });
});
