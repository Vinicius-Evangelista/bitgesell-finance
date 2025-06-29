/**
 * A Item
 * @typedef {object} Item
 * @property {number} id - Auto-generated unique identifier
 * @property {string} name.required - Name of the item
 * @property {string} category.required - Category of the item
 * @property {number} price.required - Price of the item
 */

/**
 * Statistics
 * @typedef {object} Stats
 * @property {number} total - Total number of items
 * @property {number} averagePrice - Average price of all items
 */

/**
 * Error Response
 * @typedef {object} Error
 * @property {boolean} success - Always false for errors
 * @property {string} error - Error message
 * @property {string} stack - Stack trace (only in development)
 */

/**
 * API Info Response
 * @typedef {object} ApiInfo
 * @property {string} name - API name
 * @property {string} version - API version
 * @property {string} description - API description
 * @property {object} documentation - Documentation links
 * @property {string} status - API status
 */

/**
 * Health Check Response
 * @typedef {object} HealthCheck
 * @property {string} status - Health status
 * @property {string} timestamp - Current timestamp
 * @property {number} uptime - Server uptime in seconds
 * @property {object} memory - Memory usage information
 * @property {string} version - Application version
 */

/**
 * Validation Error Details
 * @typedef {object} ValidationErrorDetail
 * @property {string} field - Field name that failed validation
 * @property {string} message - Validation error message
 * @property {*} value - Value that failed validation
 */

/**
 * Validation Error Response
 * @typedef {object} ValidationError
 * @property {boolean} success - Always false for validation errors
 * @property {string} error - Error message
 * @property {array<ValidationErrorDetail>} details - Detailed validation errors
 */

module.exports = {};
