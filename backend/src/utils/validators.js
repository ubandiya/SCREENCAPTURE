import Joi from 'joi';

// Screenshot request validation schema
export const screenshotSchema = Joi.object({
  url: Joi.string().uri({ scheme: ['http', 'https'] }).required()
    .messages({
      'string.uri': 'URL must be a valid HTTP or HTTPS URL',
      'any.required': 'URL is required'
    }),
  format: Joi.string().valid('png', 'jpg', 'jpeg', 'pdf', 'webp').default('png')
    .messages({
      'any.only': 'Format must be one of: png, jpg, jpeg, pdf, webp'
    }),
  width: Joi.number().integer().min(100).max(3840).optional()
    .messages({
      'number.min': 'Width must be at least 100px',
      'number.max': 'Width cannot exceed 3840px'
    }),
  height: Joi.number().integer().min(100).max(2160).optional()
    .messages({
      'number.min': 'Height must be at least 100px',
      'number.max': 'Height cannot exceed 2160px'
    }),
  fullPage: Joi.boolean().default(false),
  device: Joi.string().valid('desktop', 'tablet', 'mobile').default('desktop')
    .messages({
      'any.only': 'Device must be one of: desktop, tablet, mobile'
    }),
  quality: Joi.number().integer().min(0).max(100).default(80)
    .messages({
      'number.min': 'Quality must be between 0 and 100',
      'number.max': 'Quality must be between 0 and 100'
    }),
  delay: Joi.number().integer().min(0).max(5000).default(0)
    .messages({
      'number.max': 'Delay cannot exceed 5000ms'
    })
});

// User registration validation
export const registerSchema = Joi.object({
  email: Joi.string().email().required()
    .messages({
      'string.email': 'Please provide a valid email address',
      'any.required': 'Email is required'
    }),
  password: Joi.string().min(8).required()
    .messages({
      'string.min': 'Password must be at least 8 characters long',
      'any.required': 'Password is required'
    }),
  name: Joi.string().min(2).max(100).optional()
    .messages({
      'string.min': 'Name must be at least 2 characters',
      'string.max': 'Name cannot exceed 100 characters'
    })
});

// User login validation
export const loginSchema = Joi.object({
  email: Joi.string().email().required()
    .messages({
      'string.email': 'Please provide a valid email address',
      'any.required': 'Email is required'
    }),
  password: Joi.string().required()
    .messages({
      'any.required': 'Password is required'
    })
});

// API key creation validation
export const apiKeySchema = Joi.object({
  name: Joi.string().min(3).max(50).required()
    .messages({
      'string.min': 'API key name must be at least 3 characters',
      'string.max': 'API key name cannot exceed 50 characters',
      'any.required': 'API key name is required'
    })
});

// Validation middleware factory
export const validate = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true
    });

    if (error) {
      const errors = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message
      }));

      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid request data',
          details: errors
        }
      });
    }

    // Replace req.body with validated value
    req.body = value;
    next();
  };
};

// Query parameter validation for screenshot GET endpoint
export const validateScreenshotQuery = (req, res, next) => {
  const schema = Joi.object({
    url: Joi.string().uri({ scheme: ['http', 'https'] }).required(),
    format: Joi.string().valid('png', 'jpg', 'jpeg', 'pdf', 'webp').default('png'),
    width: Joi.number().integer().min(100).max(3840).optional(),
    height: Joi.number().integer().min(100).max(2160).optional(),
    fullPage: Joi.boolean().default(false),
    device: Joi.string().valid('desktop', 'tablet', 'mobile').default('desktop'),
    quality: Joi.number().integer().min(0).max(100).default(80)
  });

  const { error, value } = schema.validate(req.query, {
    abortEarly: false,
    stripUnknown: true
  });

  if (error) {
    const errors = error.details.map(detail => ({
      field: detail.path.join('.'),
      message: detail.message
    }));

    return res.status(400).json({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Invalid query parameters',
        details: errors
      }
    });
  }

  req.query = value;
  next();
};
