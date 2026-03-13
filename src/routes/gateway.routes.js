const express = require('express');
const gatewayController = require('../controllers/gateway.controller');
const { authenticateToken, authorizeRoles } = require('../middlewares/auth.middleware');
const { validators } = require('../middlewares/validation.middleware');

const router = express.Router();

// Semua routes require authentication dan admin role
router.use(authenticateToken, authorizeRoles('admin'));

// Gateway status dan health check
router.get('/status', gatewayController.getStatus);
router.get('/config', gatewayController.getConfig);

// Logs management
router.get('/logs', validators.pagination, gatewayController.getLogs);
router.delete('/logs', gatewayController.cleanLogs);

// Statistics
router.get('/stats', gatewayController.getStats);

module.exports = router;
