const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database.config');

const ApiKey = sequelize.define('ApiKey', {
  id: {
    type: DataTypes.INTEGER.UNSIGNED,
    autoIncrement: true,
    primaryKey: true,
  },
  key: {
    type: DataTypes.STRING(255),
    allowNull: false,
    unique: true,
  },
  name: {
    type: DataTypes.STRING(100),
    allowNull: false,
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  permissions: {
    type: DataTypes.JSON,
    allowNull: false,
    defaultValue: [],
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
    field: 'is_active',
  },
  expiresAt: {
    type: DataTypes.DATE,
    field: 'expires_at',
  },
  lastUsedAt: {
    type: DataTypes.DATE,
    field: 'last_used_at',
  },
  createdBy: {
    type: DataTypes.INTEGER.UNSIGNED,
    field: 'created_by',
  },
  requestCount: {
    type: DataTypes.INTEGER.UNSIGNED,
    defaultValue: 0,
    field: 'request_count',
  },
}, {
  tableName: 'api_keys',
  indexes: [
    { fields: ['key'] },
    { fields: ['is_active'] },
    { fields: ['expires_at'] },
  ],
});

module.exports = ApiKey;
