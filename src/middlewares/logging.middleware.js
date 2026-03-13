const { v4: uuidv4 } = require('uuid');
const logger = require('../utils/logger.util');

/**
 * Middleware untuk menambahkan request ID
 */
const requestIdMiddleware = (req, res, next) => {
  const requestId = req.headers['x-request-id'] || uuidv4();
  req.requestId = requestId;
  res.setHeader('X-Request-ID', requestId);
  next();
};

/**
 * Middleware untuk logging request/response
 */
const requestLogger = (req, res, next) => {
  const startTime = Date.now();
  const requestId = req.requestId || 'unknown';

  // Log request
  logger.info('Incoming Request', {
    requestId,
    method: req.method,
    path: req.path,
    query: req.query,
    ip: req.ip,
    userAgent: req.get('user-agent'),
    userId: req.user?.id,
  });

  // Capture response
  const originalSend = res.send.bind(res);
  res.send = (body) => {
    const duration = Date.now() - startTime;

    logger.info('Outgoing Response', {
      requestId,
      method: req.method,
      path: req.path,
      statusCode: res.statusCode,
      duration: `${duration}ms`,
      contentLength: res.get('content-length'),
    });

    return originalSend(body);
  };

  next();
};

/**
 * Middleware untuk logging error requests
 */
const errorLogger = (err, req, res, next) => {
  logger.error('Request Error', {
    requestId: req.requestId,
    method: req.method,
    path: req.path,
    error: err.message,
    stack: err.stack,
    body: req.body,
    query: req.query,
    params: req.params,
    headers: {
      ...req.headers,
      authorization: req.headers.authorization ? '[REDACTED]' : undefined,
    },
  });

  next(err);
};

module.exports = {
  requestIdMiddleware,
  requestLogger,
  errorLogger,
};
