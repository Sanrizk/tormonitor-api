const express = require('express');
const authRoutes = require('./auth.routes');
const gatewayRoutes = require('./gateway.routes');
const proxyRoutes = require('./proxy.routes');

const router = express.Router();

// Auth routes (di-handle langsung oleh gateway)
router.use('/auth', authRoutes);

// Gateway management routes
router.use('/gateway', gatewayRoutes);

// Proxy routes ke microservices
router.use('/', proxyRoutes);

module.exports = router;
