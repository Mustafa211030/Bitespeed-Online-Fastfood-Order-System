const Joi = require('joi');
const AppError = require('../utils/AppError');

const validate = (schema) => (req, res, next) => {
  const { error } = schema.validate(req.body, { abortEarly: false, stripUnknown: true });
  if (error) {
    const messages = error.details.map(d => d.message).join('; ');
    return next(new AppError(messages, 400));
  }
  next();
};

// XSS & NoSQL injection sanitization
const sanitizeInput = (req, res, next) => {
  const sanitize = (obj) => {
    if (typeof obj !== 'object' || obj === null) return;
    for (const key of Object.keys(obj)) {
      if (key.startsWith('$') || key.includes('.')) {
        delete obj[key];
        continue;
      }
      if (typeof obj[key] === 'string') {
        obj[key] = obj[key]
          .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
          .replace(/javascript:/gi, '')
          .replace(/on\w+\s*=/gi, '');
      } else if (typeof obj[key] === 'object') {
        sanitize(obj[key]);
      }
    }
  };
  sanitize(req.body);
  sanitize(req.query);
  next();
};

// Schemas
const schemas = {
  register: Joi.object({
    name: Joi.string().min(2).max(50).required(),
    email: Joi.string().email().required(),
    password: Joi.string().min(8).max(72).required(),
    phone: Joi.string().pattern(/^\+?[\d\s\-()]{7,15}$/).optional(),
  }),

  login: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required(),
  }),

  menuItem: Joi.object({
    name: Joi.string().min(2).max(100).required(),
    description: Joi.string().min(10).max(500).required(),
    price: Joi.number().positive().required(),
    category: Joi.string().required(),
    subCategory: Joi.string().optional(),
    imageURL: Joi.string().uri().optional(),
    customizationOptions: Joi.array().optional(),
    isAvailable: Joi.boolean().optional(),
    isFeatured: Joi.boolean().optional(),
    isTrending: Joi.boolean().optional(),
    tags: Joi.array().items(Joi.string()).optional(),
    calories: Joi.number().optional(),
    prepTime: Joi.number().optional(),
  }),

  order: Joi.object({
    items: Joi.array().items(
      Joi.object({
        menuItem: Joi.string().required(),
        quantity: Joi.number().integer().min(1).max(20).required(),
        customizations: Joi.array().optional(),
      })
    ).min(1).required(),
    deliveryAddress: Joi.object({
      street: Joi.string().required(),
      city: Joi.string().required(),
      state: Joi.string().required(),
      zipCode: Joi.string().required(),
      country: Joi.string().default('US'),
    }).required(),
    couponCode: Joi.string().uppercase().optional(),
    paymentMethod: Joi.string().valid('stripe', 'paypal', 'cash_on_delivery').default('stripe'),
    specialInstructions: Joi.string().max(300).optional(),
  }),

  review: Joi.object({
    menuItem: Joi.string().optional(),
    order: Joi.string().optional(),
    rating: Joi.number().integer().min(1).max(5).required(),
    title: Joi.string().max(100).optional(),
    comment: Joi.string().max(1000).optional(),
  }),

  updateProfile: Joi.object({
    name: Joi.string().min(2).max(50).optional(),
    phone: Joi.string().pattern(/^\+?[\d\s\-()]{7,15}$/).optional(),
    avatar: Joi.string().uri().optional(),
  }),
};

module.exports = { validate, sanitizeInput, schemas };
