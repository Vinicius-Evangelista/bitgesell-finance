const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Items API',
      version: '2.0.0',
      description: 'A simple Express API for managing items with statistics',
      contact: {
        name: 'API Support',
      },
    },
    tags: [
      {
        name: 'Items',
        description: 'Operations related to items management',
      },
      {
        name: 'Statistics',
        description: 'Operations related to items statistics',
      },
    ],
    servers: [
      {
        url: 'http://localhost:3001',
        description: 'Development server',
      },
      {
        url: 'http://localhost/api',
        description: 'Production server (via Nginx proxy)',
      },
    ],
    components: {
      schemas: {
        Item: {
          type: 'object',
          required: ['name', 'category', 'price'],
          properties: {
            id: {
              type: 'integer',
              description: 'Auto-generated unique identifier',
              example: 1,
            },
            name: {
              type: 'string',
              description: 'Name of the item',
              example: 'Laptop Pro',
            },
            category: {
              type: 'string',
              description: 'Category of the item',
              example: 'Electronics',
            },
            price: {
              type: 'number',
              description: 'Price of the item',
              example: 2499,
            },
          },
        },
        Stats: {
          type: 'object',
          properties: {
            total: {
              type: 'integer',
              description: 'Total number of items',
              example: 5,
            },
            averagePrice: {
              type: 'number',
              description: 'Average price of all items',
              example: 1179,
            },
          },
        },
        Error: {
          type: 'object',
          properties: {
            message: {
              type: 'string',
              description: 'Error message',
              example: 'Item not found',
            },
            status: {
              type: 'integer',
              description: 'HTTP status code',
              example: 404,
            },
          },
        },
      },
    },
  },
  apis: ['./src/routes/*.js'],
};

const specs = swaggerJsdoc(options);

module.exports = specs;
