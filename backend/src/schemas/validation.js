const Joi = require('joi');

const itemSchema = Joi.object({
  name: Joi.string()
    .min(1)
    .max(100)
    .required()
    .messages({
      'string.empty': 'Name is required',
      'string.min': 'Name must be at least 1 character long',
      'string.max': 'Name must not exceed 100 characters',
      'any.required': 'Name is required'
    }),
  
  category: Joi.string()
    .min(1)
    .max(50)
    .required()
    .messages({
      'string.empty': 'Category is required',
      'string.min': 'Category must be at least 1 character long',
      'string.max': 'Category must not exceed 50 characters',
      'any.required': 'Category is required'
    }),
  
  price: Joi.number()
    .positive()
    .precision(2)
    .required()
    .messages({
      'number.base': 'Price must be a number',
      'number.positive': 'Price must be a positive number',
      'any.required': 'Price is required'
    })
});


const querySchema = Joi.object({
  q: Joi.string().max(100).allow('').optional(),
  limit: Joi.number().integer().min(1).max(100).optional(),
  page: Joi.number().integer().min(1).optional()
});

const idSchema = Joi.object({
  id: Joi.number().integer().positive().required()
});

module.exports = {
  itemSchema,
  querySchema,
  idSchema
};
