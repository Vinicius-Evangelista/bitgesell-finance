const expressJSDocSwagger = require('express-jsdoc-swagger');

const options = {
  info: {
    version: '2.0.0',
    title: 'Items API',
    description: 'A simple Express API for managing items with statistics',
  },
  security: {
    BasicAuth: {
      type: 'http',
      scheme: 'basic',
    },
  },
  baseDir: __dirname,
  filesPattern: ['../routes/*.js', '../schemas/*.js'],
  swaggerUIPath: '/api-docs',
  exposeSwaggerUI: true,
  exposeApiDocs: false,
  apiDocsPath: '/v3/api-docs',
  notRequiredAsNullable: false,
  swaggerUiOptions: {
    explorer: true,
    customCss: '.swagger-ui .topbar { display: none }',
    customSiteTitle: 'Items API Documentation'
  }
};

module.exports = (app) => {
  expressJSDocSwagger(app)(options);
};
