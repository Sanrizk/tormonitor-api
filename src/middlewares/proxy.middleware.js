const { createProxyMiddleware } = require('http-proxy-middleware');
const config = require('../config/env.config');
const logger = require('../utils/logger.util');

/**
 * Proxy error handler
 */
const handleProxyError = (err, req, res) => {
  logger.error('Proxy Error:', {
    error: err.message,
    target: req.serviceUrl,
    path: req.path,
  });

  if (!res.headersSent) {
    res.status(502).json({
      success: false,
      message: 'Service temporarily unavailable',
      service: req.serviceName,
    });
  }
};

/**
 * Create proxy middleware untuk microservice
 * @param {string} serviceName - Nama service
 * @param {string} targetUrl - Target URL service
 */
const createServiceProxy = (serviceName, targetUrl) => {
  return createProxyMiddleware({
    target: targetUrl,
    changeOrigin: true,
    pathRewrite: {
      [`^/api/${serviceName}`]: '', // Remove /api/serviceName dari path
    },
    timeout: config.gateway.timeout,
    proxyTimeout: config.gateway.timeout,
    onError: handleProxyError,
    onProxyReq: (proxyReq, req, res) => {
      // Tambahkan header untuk identifikasi
      proxyReq.setHeader('X-Gateway-Source', 'api-gateway');
      proxyReq.setHeader('X-Request-ID', req.requestId || Date.now().toString());

      // Forward user info jika ada
      if (req.user) {
        proxyReq.setHeader('X-User-ID', req.user.id || req.user.sub || '');
        proxyReq.setHeader('X-User-Role', JSON.stringify(req.user.role || req.user.roles || []));
      }

      logger.debug(`Proxying ${req.method} ${req.path} to ${targetUrl}`);
    },
    onProxyRes: (proxyRes, req, res) => {
      // Log response
      logger.debug(`Response from ${serviceName}: ${proxyRes.statusCode}`);
    },
  });
};

// Proxy untuk masing-masing service
const authProxy = createServiceProxy('auth', config.services.auth);
const userProxy = createServiceProxy('users', config.services.user);
const productProxy = createServiceProxy('products', config.services.product);
const orderProxy = createServiceProxy('orders', config.services.order);

module.exports = {
  authProxy,
  userProxy,
  productProxy,
  orderProxy,
  createServiceProxy,
  handleProxyError,
};
