const { RequestLog } = require('../models');
const logger = require('../utils/logger.util');

class ApiGatewayService {
  /**
   * Log request ke database
   * @param {object} logData - Data request/response
   * @returns {Promise<void>}
   */
  async logRequest(logData) {
    try {
      await RequestLog.create({
        requestId: logData.requestId,
        userId: logData.userId,
        method: logData.method,
        path: logData.path,
        query: logData.query,
        statusCode: logData.statusCode,
        responseTime: logData.responseTime,
        ipAddress: logData.ipAddress,
        userAgent: logData.userAgent,
        service: logData.service,
        error: logData.error,
      });
    } catch (error) {
      logger.error('Failed to log request:', error.message);
    }
  }

  /**
   * Get request logs dengan pagination
   * @param {object} filters - Filter options
   * @param {object} pagination - Pagination options
   * @returns {Promise<object>} Logs dan metadata
   */
  async getLogs(filters = {}, pagination = {}) {
    const { page = 1, limit = 20 } = pagination;
    const offset = (page - 1) * limit;

    const where = {};
    if (filters.service) where.service = filters.service;
    if (filters.statusCode) where.statusCode = filters.statusCode;
    if (filters.userId) where.userId = filters.userId;
    if (filters.method) where.method = filters.method;
    if (filters.startDate && filters.endDate) {
      where.createdAt = {
        between: [new Date(filters.startDate), new Date(filters.endDate)],
      };
    }

    const { count, rows: logs } = await RequestLog.findAndCountAll({
      where,
      limit: parseInt(limit, 10),
      offset: parseInt(offset, 10),
      order: [['createdAt', 'DESC']],
    });

    return {
      logs,
      pagination: {
        page: parseInt(page, 10),
        limit: parseInt(limit, 10),
        total: count,
        totalPages: Math.ceil(count / limit),
      },
    };
  }

  /**
   * Get statistics untuk dashboard
   * @returns {Promise<object>} Statistics data
   */
  async getStats() {
    const { sequelize } = require('../models');

    const [
      totalRequests,
      errorRequests,
      avgResponseTime,
      requestsByService,
      requestsByStatus,
    ] = await Promise.all([
      RequestLog.count(),
      RequestLog.count({ where: { statusCode: { gte: 400 } } }),
      RequestLog.findOne({
        attributes: [[sequelize.fn('AVG', sequelize.col('response_time')), 'avg']],
        raw: true,
      }),
      RequestLog.findAll({
        attributes: ['service', [sequelize.fn('COUNT', sequelize.col('id')), 'count']],
        group: ['service'],
        raw: true,
      }),
      RequestLog.findAll({
        attributes: ['statusCode', [sequelize.fn('COUNT', sequelize.col('id')), 'count']],
        group: ['statusCode'],
        raw: true,
      }),
    ]);

    return {
      totalRequests,
      errorRequests,
      errorRate: totalRequests > 0 ? ((errorRequests / totalRequests) * 100).toFixed(2) : 0,
      avgResponseTime: Math.round(avgResponseTime?.avg || 0),
      requestsByService,
      requestsByStatus,
    };
  }

  /**
   * Clean old logs
   * @param {number} days - Delete logs older than X days
   * @returns {Promise<number>} Number of deleted logs
   */
  async cleanOldLogs(days = 30) {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);

    const deleted = await RequestLog.destroy({
      where: {
        createdAt: {
          lt: cutoffDate,
        },
      },
    });

    logger.info(`Cleaned ${deleted} old request logs`);
    return deleted;
  }
}

module.exports = new ApiGatewayService();
