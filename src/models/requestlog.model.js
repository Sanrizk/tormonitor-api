const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database.config');

const RequestLog = sequelize.define('RequestLog', {
  id: {
    type: DataTypes.INTEGER.UNSIGNED,
    autoIncrement: true,
    primaryKey: true,
  },
  requestId: {
    type: DataTypes.STRING(36),
    allowNull: false,
    field: 'request_id',
  },
  userId: {
    type: DataTypes.INTEGER.UNSIGNED,
    allowNull: true,
    field: 'user_id',
  },
  method: {
    type: DataTypes.STRING(10),
    allowNull: false,
  },
  path: {
    type: DataTypes.STRING(500),
    allowNull: false,
  },
  query: {
    type: DataTypes.JSON,
    allowNull: true,
  },
  statusCode: {
    type: DataTypes.INTEGER,
    field: 'status_code',
  },
  responseTime: {
    type: DataTypes.INTEGER,
    field: 'response_time',
  },
  ipAddress: {
    type: DataTypes.STRING(45),
    field: 'ip_address',
  },
  userAgent: {
    type: DataTypes.TEXT,
    field: 'user_agent',
  },
  service: {
    type: DataTypes.STRING(50),
    allowNull: true,
  },
  error: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
}, {
  tableName: 'request_logs',
  indexes: [
    { fields: ['request_id'] },
    { fields: ['user_id'] },
    { fields: ['created_at'] },
    { fields: ['service'] },
    { fields: ['status_code'] },
  ],
});

module.exports = RequestLog;
