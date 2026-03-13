const { asyncHandler, ApiError } = require('../middlewares/error.middleware');
const proxyService = require('../services/proxy.service');
const apiGatewayService = require('../services/apigateway.service');

class ProxyController {
  /**
   * Proxy request to Auth Service
   */
  proxyToAuth = asyncHandler(async (req, res) => {
    await this._proxyRequest('auth', req, res);
  });

  /**
   * Proxy request to User Service
   */
  proxyToUsers = asyncHandler(async (req, res) => {
    await this._proxyRequest('users', req, res);
  });

  /**
   * Proxy request to Product Service
   */
  proxyToProducts = asyncHandler(async (req, res) => {
    await this._proxyRequest('products', req, res);
  });

  /**
   * Proxy request to Order Service
   */
  proxyToOrders = asyncHandler(async (req, res) => {
    await this._proxyRequest('orders', req, res);
  });

  /**
   * Generic proxy handler
   * @param {string} serviceName - Target service name
   * @param {object} req - Express request
   * @param {object} res - Express response
   */
  async _proxyRequest(serviceName, req, res) {
    const startTime = Date.now();

    try {
      const response = await proxyService.forwardRequest(
        serviceName,
        req,
        req.path.replace(`/api/${serviceName}`, '')
      );

      const responseTime = Date.now() - startTime;

      // Log request
      await apiGatewayService.logRequest({
        requestId: req.requestId,
        userId: req.user?.id,
        method: req.method,
        path: req.path,
        query: req.query,
        statusCode: response.status,
        responseTime,
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
        service: serviceName,
        error: response.status >= 400 ? JSON.stringify(response.data) : null,
      });

      // Forward response
      if (response.headers) {
        Object.entries(response.headers).forEach(([key, value]) => {
          if (!['content-length', 'transfer-encoding'].includes(key.toLowerCase())) {
            res.setHeader(key, value);
          }
        });
      }

      res.status(response.status).json(response.data);
    } catch (error) {
      const responseTime = Date.now() - startTime;

      // Log error
      await apiGatewayService.logRequest({
        requestId: req.requestId,
        userId: req.user?.id,
        method: req.method,
        path: req.path,
        query: req.query,
        statusCode: 502,
        responseTime,
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
        service: serviceName,
        error: error.message,
      });

      throw new ApiError(502, `Service ${serviceName} unavailable`);
    }
  }
}

module.exports = new ProxyController();
