const axios = require('axios');
const config = require('../config/env.config');
const logger = require('../utils/logger.util');

class ProxyService {
  constructor() {
    this.services = {
      auth: config.services.auth,
      users: config.services.user,
      products: config.services.product,
      orders: config.services.order,
    };
  }

  /**
   * Forward request to microservice
   * @param {string} serviceName - Name of the service
   * @param {object} req - Express request object
   * @param {string} path - Path untuk service
   * @returns {Promise<object>} Response from service
   */
  async forwardRequest(serviceName, req, path = '') {
    const serviceUrl = this.services[serviceName];

    if (!serviceUrl) {
      throw new Error(`Service ${serviceName} not configured`);
    }

    const targetUrl = `${serviceUrl}${path || req.path}`;

    const requestConfig = {
      method: req.method.toLowerCase(),
      url: targetUrl,
      headers: {
        'Content-Type': req.headers['content-type'] || 'application/json',
        'X-Request-ID': req.requestId || Date.now().toString(),
        'X-Gateway-Source': 'api-gateway',
      },
      timeout: config.gateway.timeout,
    };

    // Forward user info if available
    if (req.user) {
      requestConfig.headers['X-User-ID'] = String(req.user.id || req.user.sub || '');
      requestConfig.headers['X-User-Role'] = JSON.stringify(req.user.role || req.user.roles || []);
    }

    // Include body for non-GET requests
    if (req.method !== 'GET' && req.body) {
      requestConfig.data = req.body;
    }

    // Include query params
    if (Object.keys(req.query).length > 0) {
      requestConfig.params = req.query;
    }

    logger.debug(`Proxying ${req.method} ${req.path} to ${targetUrl}`);

    try {
      const response = await axios(requestConfig);
      return {
        status: response.status,
        data: response.data,
        headers: response.headers,
      };
    } catch (error) {
      logger.error(`Proxy error for ${serviceName}:`, error.message);

      if (error.response) {
        return {
          status: error.response.status,
          data: error.response.data,
          headers: error.response.headers,
        };
      }

      throw new Error(`Service ${serviceName} unavailable`);
    }
  }

  /**
   * Health check untuk semua services
   * @returns {Promise<object>} Status semua services
   */
  async healthCheck() {
    const checks = {};

    for (const [name, url] of Object.entries(this.services)) {
      try {
        const response = await axios.get(`${url}/health`, {
          timeout: 5000,
        });
        checks[name] = {
          status: 'healthy',
          responseTime: response.headers['x-response-time'] || 'unknown',
        };
      } catch (error) {
        checks[name] = {
          status: 'unhealthy',
          error: error.message,
        };
      }
    }

    return checks;
  }
}

module.exports = new ProxyService();
