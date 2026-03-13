const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User, Token } = require('../models');
const config = require('../config/env.config');
const logger = require('../utils/logger.util');
const { ApiError } = require('../middlewares/error.middleware');

class AuthService {
  /**
   * Hash password
   * @param {string} password - Plain password
   * @returns {Promise<string>} Hashed password
   */
  async hashPassword(password) {
    const saltRounds = 12;
    return bcrypt.hash(password, saltRounds);
  }

  /**
   * Verify password
   * @param {string} password - Plain password
   * @param {string} hashedPassword - Stored hashed password
   * @returns {Promise<boolean>} Is valid
   */
  async verifyPassword(password, hashedPassword) {
    return bcrypt.compare(password, hashedPassword);
  }

  /**
   * Generate JWT access token
   * @param {object} payload - Token payload
   * @returns {string} JWT token
   */
  generateAccessToken(payload) {
    return jwt.sign(payload, config.jwt.secret, {
      expiresIn: config.jwt.expiresIn,
    });
  }

  /**
   * Generate JWT refresh token
   * @param {object} payload - Token payload
   * @returns {string} JWT refresh token
   */
  generateRefreshToken(payload) {
    return jwt.sign(payload, config.jwt.refreshSecret, {
      expiresIn: config.jwt.refreshExpiresIn,
    });
  }

  /**
   * Verify refresh token
   * @param {string} token - Refresh token
   * @returns {object} Decoded token
   */
  verifyRefreshToken(token) {
    return jwt.verify(token, config.jwt.refreshSecret);
  }

  /**
   * Register new user
   * @param {object} userData - User registration data
   * @returns {Promise<object>} Created user
   */
  async register(userData) {
    const { email, password, name } = userData;

    // Check if user exists
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      throw new ApiError(409, 'User with this email already exists');
    }

    // Hash password
    const hashedPassword = await this.hashPassword(password);

    // Create user
    const user = await User.create({
      email,
      password: hashedPassword,
      name,
      role: 'user',
    });

    logger.info(`User registered: ${email}`);

    return {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      createdAt: user.createdAt,
    };
  }

  /**
   * Login user
   * @param {string} email - User email
   * @param {string} password - User password
   * @param {object} deviceInfo - Device information
   * @returns {Promise<object>} Tokens dan user info
   */
  async login(email, password, deviceInfo = {}) {
    // Find user
    const user = await User.findOne({ where: { email } });
    if (!user) {
      throw new ApiError(401, 'Invalid credentials');
    }

    // Check if active
    if (!user.isActive) {
      throw new ApiError(403, 'Account is deactivated');
    }

    // Verify password
    const isValidPassword = await this.verifyPassword(password, user.password);
    if (!isValidPassword) {
      throw new ApiError(401, 'Invalid credentials');
    }

    // Update last login
    await user.update({ lastLoginAt: new Date() });

    // Generate tokens
    const payload = {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    };

    const accessToken = this.generateAccessToken(payload);
    const refreshToken = this.generateRefreshToken({ id: user.id });

    // Save refresh token
    await Token.create({
      userId: user.id,
      token: refreshToken,
      type: 'refresh',
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
      ipAddress: deviceInfo.ip,
      userAgent: deviceInfo.userAgent,
    });

    logger.info(`User logged in: ${email}`);

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
      tokens: {
        accessToken,
        refreshToken,
      },
    };
  }

  /**
   * Refresh access token
   * @param {string} refreshToken - Refresh token
   * @returns {Promise<object>} New tokens
   */
  async refreshToken(refreshToken) {
    // Check if token exists and not revoked
    const tokenRecord = await Token.findOne({
      where: {
        token: refreshToken,
        type: 'refresh',
        isRevoked: false,
      },
      include: [{ model: User, as: 'user' }],
    });

    if (!tokenRecord || tokenRecord.expiresAt < new Date()) {
      throw new ApiError(401, 'Invalid or expired refresh token');
    }

    // Verify token
    const decoded = this.verifyRefreshToken(refreshToken);

    // Generate new tokens
    const payload = {
      id: tokenRecord.user.id,
      email: tokenRecord.user.email,
      name: tokenRecord.user.name,
      role: tokenRecord.user.role,
    };

    const newAccessToken = this.generateAccessToken(payload);
    const newRefreshToken = this.generateRefreshToken({ id: tokenRecord.user.id });

    // Revoke old token
    await tokenRecord.update({ isRevoked: true, revokedAt: new Date() });

    // Save new refresh token
    await Token.create({
      userId: tokenRecord.user.id,
      token: newRefreshToken,
      type: 'refresh',
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });

    return {
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
    };
  }

  /**
   * Logout user
   * @param {string} refreshToken - Refresh token to revoke
   * @returns {Promise<void>}
   */
  async logout(refreshToken) {
    await Token.update(
      { isRevoked: true, revokedAt: new Date() },
      { where: { token: refreshToken } }
    );

    logger.info('User logged out');
  }

  /**
   * Logout from all devices
   * @param {number} userId - User ID
   * @returns {Promise<void>}
   */
  async logoutAll(userId) {
    await Token.update(
      { isRevoked: true, revokedAt: new Date() },
      { where: { userId, isRevoked: false } }
    );

    logger.info(`User ${userId} logged out from all devices`);
  }

  /**
   * Get user profile
   * @param {number} userId - User ID
   * @returns {Promise<object>} User profile
   */
  async getProfile(userId) {
    const user = await User.findByPk(userId, {
      attributes: ['id', 'email', 'name', 'role', 'avatar', 'isActive', 'lastLoginAt', 'createdAt'],
    });

    if (!user) {
      throw new ApiError(404, 'User not found');
    }

    return user;
  }
}

module.exports = new AuthService();
