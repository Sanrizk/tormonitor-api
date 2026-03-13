const { asyncHandler } = require('../middlewares/error.middleware');
const apiGatewayService = require('../services/apigateway.service');
const proxyService = require('../services/proxy.service');
const config = require('../config/env.config');

class GatewayController {
  /**
   * Get API Gateway status
   * GET /api/gateway/status
   */
  getStatus = asyncHandler(async (req, res) => {
    const healthChecks = await proxyService.healthCheck();

    const allHealthy = Object.values(healthChecks).every(
      (check) => check.status === 'healthy'
    );

    res.status(200).json({
      success: true,
      data: {
        gateway: {
          status: 'healthy',
          version: '1.0.0',
          environment: config.nodeEnv,
          uptime: process.uptime(),
          memory: process.memoryUsage(),
        },
        services: healthChecks,
        overall: allHealthy ? 'healthy' : 'degraded',
      },
    });
  });

  /**
   * Get request logs
   * GET /api/gateway/logs
   */
  getLogs = asyncHandler(async (req, res) => {
    const {
      page = 1,
      limit = 20,
      service,
      statusCode,
      method,
      startDate,
      endDate,
    } = req.query;

    const filters = { service, statusCode, method, startDate, endDate };
    const pagination = { page, limit };

    const result = await apiGatewayService.getLogs(filters, pagination);

    res.status(200).json({
      success: true,
      data: result.logs,
      meta: result.pagination,
    });
  });

  /**
   * Get gateway statistics
   * GET /api/gateway/stats
   */
  getStats = asyncHandler(async (req, res) => {
    const stats = await apiGatewayService.getStats();

    res.status(200).json({
      success: true,
      data: stats,
    });
  });

  /**
   * Clean old logs
   * DELETE /api/gateway/logs
   */
  cleanLogs = asyncHandler(async (req, res) => {
    const { days = 30 } = req.body;

    const deleted = await apiGatewayService.cleanOldLogs(days);

    res.status(200).json({
      success: true,
      message: `Cleaned ${deleted} old logs`,
      data: { deletedCount: deleted },
    });
  });

  /**
   * Get gateway configuration (admin only)
   * GET /api/gateway/config
   */
  getConfig = asyncHandler(async (req, res) => {
    res.status(200).json({
      success: true,
      data: {
        nodeEnv: config.nodeEnv,
        port: config.port,
        rateLimit: config.rateLimit,
        services: config.services,
      },
    });
  });
}

module.exports = new GatewayController();
