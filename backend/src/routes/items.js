const express = require('express');
const fs = require('fs');
const path = require('path');
const router = express.Router();
const DATA_PATH = path.join(__dirname, '../../../data/items.json');

const validate = require('../middleware/validation');
const { itemSchema, querySchema, idSchema } = require('../schemas/validation');
const { logger } = require('../config/logger');

async function readData() {
  const raw = await fs.promises.readFile(DATA_PATH, 'utf-8');
  return JSON.parse(raw);
}

/**
 * GET /api/items
 * @summary Get paginated items with search
 * @tags Items
 * @param {string} q.query - Search query to filter items by name
 * @param {number} page.query - Page number (default: 1)
 * @param {number} limit.query - Items per page (default: 20, max: 100)
 * @return {object} 200 - Paginated list of items with metadata
 * @return {Error} 500 - Internal server error
 */
router.get('/', validate(querySchema, 'query'), async (req, res, next) => {
  try {
    const data = await readData();

    const { limit = 20, q = '', page = 1 } = req.query;
    
    // Parse and validate pagination params
    const pageNum = Math.max(1, parseInt(page) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit) || 20));

    let results = data;

    // Apply search filter
    if (q && q.trim()) {
      results = results.filter(item => 
        item.name.toLowerCase().includes(q.toLowerCase()) ||
        item.category.toLowerCase().includes(q.toLowerCase())
      );
    }

    // Calculate pagination
    const total = results.length;
    const totalPages = Math.ceil(total / limitNum);
    const offset = (pageNum - 1) * limitNum;
    const paginatedResults = results.slice(offset, offset + limitNum);

    const response = {
      items: paginatedResults,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages,
        hasNext: pageNum < totalPages,
        hasPrev: pageNum > 1
      }
    };

    logger.info('Items retrieved successfully', {
      count: paginatedResults.length,
      total,
      page: pageNum,
      query: q
    });

    res.json(response);

  } catch (err) {
    logger.error('Error retrieving items:', err);
    next(err);
  }
});

/**
 * GET /api/items/{id}
 * @summary Get an item by ID
 * @tags Items
 * @param {number} id.path.required - The item ID
 * @return {Item} 200 - The item data
 * @return {Error} 404 - Item not found
 */
router.get('/:id', validate(idSchema, 'params'), async (req, res, next) => {
  try {
    const data = await readData();

    const item = data.find(i => i.id === parseInt(req.params.id));

    if (!item) {
      const error = new Error(`Item with id ${req.params.id} not found`);
      error.status = 404;
      logger.warn('Item not found', { id: req.params.id });
      throw error;
    }

    logger.info('Item retrieved successfully', { id: req.params.id });
    res.json(item);

  } catch (err) {
    logger.error('Error retrieving item:', err);
    next(err);
  }
});

/**
 * POST /api/items
 * @summary Create a new item
 * @tags Items
 * @param {object} request.body.required - Item data
 * @param {string} request.body.name.required - Name of the item
 * @param {string} request.body.category.required - Category of the item
 * @param {number} request.body.price.required - Price of the item
 * @return {Item} 201 - Item created successfully
 * @return {Error} 400 - Bad request
 */
router.post('/', validate(itemSchema), async (req, res, next) => {
  try {
    const item = req.body;
    const data = await readData();
    item.id = Date.now();
    
    data.push(item);
    
    await fs.promises.writeFile(DATA_PATH, JSON.stringify(data, null, 2));

    logger.info('Item created successfully', { 
      id: item.id, 
      name: item.name, 
      category: item.category 
    });

    res.status(201).json(item);
  } catch (err) {
    logger.error('Error creating item:', err);
    next(err);
  }
});

module.exports = router;