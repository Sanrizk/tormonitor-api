const { validationResult, body, param, query } = require('express-validator');
const logger = require('../utils/logger.util');

/**
 * Middleware untuk menangani hasil validation
 */
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const extractedErrors = errors.array().map(err => ({
      field: err.path,
      message: err.msg,
      value: err.value,
    }));

    logger.warn('Validation failed:', {
      path: req.path,
      errors: extractedErrors,
    });

    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: extractedErrors,
    });
  }

  next();
};

/**
 * Validators untuk common fields
 */
const validators = {
  // User validators
  user: {
    register: [
      body('email')
        .isEmail()
        .normalizeEmail()
        .withMessage('Valid email is required'),
      body('password')
        .isLength({ min: 8 })
        .withMessage('Password must be at least 8 characters')
        .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
        .withMessage('Password must contain uppercase, lowercase, and number'),
      body('name')
        .trim()
        .isLength({ min: 2, max: 100 })
        .withMessage('Name must be between 2 and 100 characters'),
      handleValidationErrors,
    ],
    login: [
      body('email')
        .isEmail()
        .normalizeEmail()
        .withMessage('Valid email is required'),
      body('password')
        .notEmpty()
        .withMessage('Password is required'),
      handleValidationErrors,
    ],
  },

  // Generic ID param validator
  idParam: [
    param('id')
      .isInt({ min: 1 })
      .withMessage('ID must be a positive integer'),
    handleValidationErrors,
  ],

  // Pagination validators
  pagination: [
    query('page')
      .optional()
      .isInt({ min: 1 })
      .withMessage('Page must be a positive integer'),
    query('limit')
      .optional()
      .isInt({ min: 1, max: 100 })
      .withMessage('Limit must be between 1 and 100'),
    query('sort')
      .optional()
      .isIn(['asc', 'desc'])
      .withMessage('Sort must be asc or desc'),
    handleValidationErrors,
  ],

  // Search validator
  search: [
    query('q')
      .optional()
      .trim()
      .isLength({ min: 2 })
      .withMessage('Search query must be at least 2 characters'),
    handleValidationErrors,
  ],

  // API Key validator
  apiKey: [
    body('apiKey')
      .notEmpty()
      .withMessage('API key is required'),
    handleValidationErrors,
  ],
};

/**
 * Custom validator factory
 * @param {Array} rules - Array of validation rules
 */
const createValidator = (...rules) => {
  return [...rules, handleValidationErrors];
};

module.exports = {
  handleValidationErrors,
  validators,
  createValidator,
  body,
  param,
  query,
};
