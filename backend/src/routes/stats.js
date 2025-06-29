const express = require('express');
const fs = require('fs');
const path = require('path');
const router = express.Router();
const DATA_PATH = path.join(__dirname, '../../../data/items.json');
const NodeCache = require("node-cache");
const { logger } = require('../config/logger');

const cache = new NodeCache({ stdTTL: 300 });

/**
 * GET /api/stats
 * @summary Get statistics
 * @tags Statistics
 * @return {Stats} 200 - Statistics data
 * @return {Error} 500 - Internal server error
 */
router.get('/', async (req, res, next) => {
  try {
    const cachedStats = cache.get('stats');
    if (cachedStats) {
      logger.info('Stats retrieved from cache');
      return res.json(cachedStats);
    }

    const raw = await fs.promises.readFile(DATA_PATH, 'utf-8');
    const items = JSON.parse(raw);
    
    const stats = {
      total: items.length,
      averagePrice: items.reduce((acc, cur) => acc + cur.price, 0) / items.length
    };

    cache.set('stats', stats);
    logger.info('Stats calculated and cached', { total: stats.total, averagePrice: stats.averagePrice });
    res.json(stats);
    
  } catch (err) {
    logger.error('Error calculating stats:', err);
    next(err);
  }
});

module.exports = router;