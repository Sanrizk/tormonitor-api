require('dotenv').config();
const { sequelize, syncModels } = require('../models');
const logger = require('../utils/logger.util');

const runMigration = async () => {
  try {
    logger.info('🔄 Starting database migration...');

    // Test connection
    await sequelize.authenticate();
    logger.info('✅ Database connection established');

    // Sync models (alter: true untuk development)
    const force = process.argv.includes('--force');
    await syncModels(force);

    logger.info('✅ Migration completed successfully');
    process.exit(0);
  } catch (error) {
    logger.error('❌ Migration failed:', error);
    process.exit(1);
  }
};

runMigration();
