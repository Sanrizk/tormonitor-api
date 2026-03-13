const jwt = require('jsonwebtoken');
const config = require('../config/env.config');
const logger = require('../utils/logger.util');

/**
 * Middleware to verify JWT token
 */
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    logger.warn('Access attempt without token');
    return res.status(401).json({
      success: false,
      message: 'Access token is required',
    });
  }

  try {
    const decoded = jwt.verify(token, config.jwt.secret);
    req.user = decoded;
    logger.debug(`Authenticated user: ${decoded.id || decoded.sub}`);
    next();
  } catch (error) {
    logger.warn('Invalid token attempt:', error.message);
    return res.status(403).json({
      success: false,
      message: 'Invalid or expired token',
      error: error.name === 'TokenExpiredError' ? 'Token expired' : 'Invalid token',
    });
  }
};

/**
 * Middleware to check specific roles
 * @param {...string} allowedRoles - Roles yang diizinkan
 */
const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required',
      });
    }

    const userRole = req.user.role || req.user.roles;
    const hasRole = Array.isArray(userRole)
      ? userRole.some(role => allowedRoles.includes(role))
      : allowedRoles.includes(userRole);

    if (!hasRole) {
      logger.warn(`User ${req.user.id} attempted unauthorized access`);
      return res.status(403).json({
        success: false,
        message: 'Insufficient permissions',
      });
    }

    next();
  };
};

/**
 * Optional authentication - attaches user if token valid, but doesn't reject
 */
const optionalAuth = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (token) {
    try {
      const decoded = jwt.verify(token, config.jwt.secret);
      req.user = decoded;
    } catch (error) {
      // Invalid token, but proceed without user
      logger.debug('Optional auth: invalid token provided');
    }
  }

  next();
};

/**
 * API Key authentication for service-to-service communication
 */
const authenticateApiKey = (req, res, next) => {
  const apiKey = req.headers['x-api-key'] || req.query.apiKey;
  const validApiKey = process.env.INTERNAL_API_KEY;

  if (!validApiKey || apiKey !== validApiKey) {
    logger.warn('Invalid API key attempt');
    return res.status(401).json({
      success: false,
      message: 'Valid API key is required',
    });
  }

  next();
};

module.exports = {
  authenticateToken,
  authorizeRoles,
  optionalAuth,
  authenticateApiKey,
};
