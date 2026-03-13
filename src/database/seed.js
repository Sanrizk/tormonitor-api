require('dotenv').config();
const bcrypt = require('bcryptjs');
const { User, ApiKey } = require('../models');
const logger = require('../utils/logger.util');

const seedDatabase = async () => {
  try {
    logger.info('🌱 Starting database seeding...');

    // Create admin user
    const adminPassword = await bcrypt.hash('Admin123!', 12);
    const admin = await User.findOrCreate({
      where: { email: 'admin@example.com' },
      defaults: {
        email: 'admin@example.com',
        password: adminPassword,
        name: 'Administrator',
        role: 'admin',
        isActive: true,
      },
    });
    logger.info(`👤 Admin user ${admin[1] ? 'created' : 'already exists'}`);

    // Create test user
    const userPassword = await bcrypt.hash('User123!', 12);
    const user = await User.findOrCreate({
      where: { email: 'user@example.com' },
      defaults: {
        email: 'user@example.com',
        password: userPassword,
        name: 'Test User',
        role: 'user',
        isActive: true,
      },
    });
    logger.info(`👤 Test user ${user[1] ? 'created' : 'already exists'}`);

    // Create API key untuk internal service
    const crypto = require('crypto');
    const internalApiKey = await ApiKey.findOrCreate({
      where: { name: 'Internal Service Key' },
      defaults: {
        key: `internal_${crypto.randomBytes(32).toString('hex')}`,
        name: 'Internal Service Key',
        description: 'API key untuk komunikasi antar service',
        permissions: ['*'],
        isActive: true,
        expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 tahun
      },
    });
    logger.info(`🔑 Internal API key ${internalApiKey[1] ? 'created' : 'already exists'}`);

    logger.info('✅ Seeding completed successfully');
    process.exit(0);
  } catch (error) {
    logger.error('❌ Seeding failed:', error);
    process.exit(1);
  }
};

seedDatabase();
