const crypto = require('crypto');

/**
 * Generate random string
 * @param {number} length - Length of string
 * @returns {string} Random string
 */
const generateRandomString = (length = 32) => {
  return crypto.randomBytes(length).toString('hex').slice(0, length);
};

/**
 * Generate API Key
 * @returns {string} API Key
 */
const generateApiKey = () => {
  const prefix = 'pk_';
  const key = crypto.randomBytes(32).toString('hex');
  return `${prefix}${key}`;
};

/**
 * Hash string dengan SHA256
 * @param {string} data - Data to hash
 * @returns {string} Hashed string
 */
const hashSha256 = (data) => {
  return crypto.createHash('sha256').update(data).digest('hex');
};

/**
 * Format date ke ISO string
 * @param {Date|string} date - Date object or string
 * @returns {string} ISO date string
 */
const formatDate = (date) => {
  if (!date) return null;
  const d = new Date(date);
  return d.toISOString();
};

/**
 * Parse pagination params
 * @param {object} query - Query object
 * @returns {object} Pagination params
 */
const parsePagination = (query) => {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit, 10) || 20));
  const offset = (page - 1) * limit;

  return { page, limit, offset };
};

/**
 * Build sort order
 * @param {string} sort - Sort field
 * @param {string} order - Sort order (asc/desc)
 * @param {array} allowedFields - Allowed sort fields
 * @returns {array} Sequelize sort order
 */
const buildSortOrder = (sort, order = 'asc', allowedFields = []) => {
  if (!sort || !allowedFields.includes(sort)) {
    return [['createdAt', 'DESC']];
  }

  const direction = order.toLowerCase() === 'desc' ? 'DESC' : 'ASC';
  return [[sort, direction]];
};

/**
 * Sanitize object (remove undefined/null values)
 * @param {object} obj - Object to sanitize
 * @returns {object} Sanitized object
 */
const sanitizeObject = (obj) => {
  const sanitized = {};
  Object.keys(obj).forEach((key) => {
    if (obj[key] !== undefined && obj[key] !== null) {
      sanitized[key] = obj[key];
    }
  });
  return sanitized;
};

/**
 * Deep clone object
 * @param {object} obj - Object to clone
 * @returns {object} Cloned object
 */
const deepClone = (obj) => {
  return JSON.parse(JSON.stringify(obj));
};

/**
 * Delay promise
 * @param {number} ms - Milliseconds to delay
 * @returns {Promise} Promise that resolves after delay
 */
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Retry async function
 * @param {Function} fn - Function to retry
 * @param {number} retries - Number of retries
 * @param {number} delayMs - Delay between retries
 * @returns {Promise} Result of function
 */
const retry = async (fn, retries = 3, delayMs = 1000) => {
  try {
    return await fn();
  } catch (error) {
    if (retries <= 1) throw error;
    await delay(delayMs);
    return retry(fn, retries - 1, delayMs * 2);
  }
};

/**
 * Parse JSON safely
 * @param {string} json - JSON string
 * @param {*} defaultValue - Default value if parsing fails
 * @returns {*} Parsed JSON or default value
 */
const safeJsonParse = (json, defaultValue = null) => {
  try {
    return JSON.parse(json);
  } catch {
    return defaultValue;
  }
};

/**
 * Mask sensitive data
 * @param {string} str - String to mask
 * @param {number} visibleStart - Visible characters at start
 * @param {number} visibleEnd - Visible characters at end
 * @returns {string} Masked string
 */
const maskSensitive = (str, visibleStart = 4, visibleEnd = 4) => {
  if (!str || str.length <= visibleStart + visibleEnd) {
    return '*'.repeat(str?.length || 0);
  }
  const start = str.slice(0, visibleStart);
  const end = str.slice(-visibleEnd);
  const masked = '*'.repeat(str.length - visibleStart - visibleEnd);
  return `${start}${masked}${end}`;
};

/**
 * Check if string is valid email
 * @param {string} email - Email to validate
 * @returns {boolean} Is valid email
 */
const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Truncate string
 * @param {string} str - String to truncate
 * @param {number} length - Max length
 * @returns {string} Truncated string
 */
const truncate = (str, length = 100) => {
  if (!str || str.length <= length) return str;
  return `${str.slice(0, length)}...`;
};

/**
 * Convert object keys to camelCase
 * @param {object} obj - Object to convert
 * @returns {object} Object with camelCase keys
 */
const keysToCamelCase = (obj) => {
  if (Array.isArray(obj)) {
    return obj.map(v => keysToCamelCase(v));
  }
  if (obj !== null && obj.constructor === Object) {
    return Object.keys(obj).reduce((result, key) => {
      const camelKey = key.replace(/_([a-z])/g, (match, letter) => letter.toUpperCase());
      result[camelKey] = keysToCamelCase(obj[key]);
      return result;
    }, {});
  }
  return obj;
};

module.exports = {
  generateRandomString,
  generateApiKey,
  hashSha256,
  formatDate,
  parsePagination,
  buildSortOrder,
  sanitizeObject,
  deepClone,
  delay,
  retry,
  safeJsonParse,
  maskSensitive,
  isValidEmail,
  truncate,
  keysToCamelCase,
};
