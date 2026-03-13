const express = require('express');
const proxyController = require('../controllers/proxy.controller');
const { authenticateToken } = require('../middlewares/auth.middleware');

const router = express.Router();

// Auth Service Routes (beberapa endpoint public)
router.all('/auth/*', proxyController.proxyToAuth);

// User Service Routes (require auth)
router.all('/users/*', authenticateToken, proxyController.proxyToUsers);

// Product Service Routes (beberapa public, beberapa protected)
router.all('/products/*', proxyController.proxyToProducts);

// Order Service Routes (require auth)
router.all('/orders/*', authenticateToken, proxyController.proxyToOrders);

module.exports = router;
