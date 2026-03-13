const User = require('./user.model');
const Token = require('./token.model');
const ApiKey = require('./apikey.model');
const RequestLog = require('./requestlog.model');
const { sequelize } = require('../config/database.config');

// Define associations
User.hasMany(Token, { foreignKey: 'user_id', as: 'tokens' });
Token.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

User.hasMany(ApiKey, { foreignKey: 'created_by', as: 'apiKeys' });
ApiKey.belongsTo(User, { foreignKey: 'created_by', as: 'creator' });

// Sync all models dengan database (gunakan di development saja)
const syncModels = async (force = false) => {
  try {
    await sequelize.sync({ force, alter: !force });
    console.log('✅ Database models synchronized successfully');
  } catch (error) {
    console.error('❌ Error syncing models:', error);
    throw error;
  }
};

module.exports = {
  User,
  Token,
  ApiKey,
  RequestLog,
  sequelize,
  syncModels,
};
