const express = require('express');
const { createOrder, listMyOrders, deleteOrder, listAllOrders } = require('../controllers/orderController');
const { auth, requireAdmin } = require('../middleware/auth');

const router = express.Router();

router.get('/', auth, requireAdmin, listAllOrders);
router.post('/', auth, createOrder);
router.get('/me', auth, listMyOrders);
router.delete('/:id', auth, deleteOrder);

module.exports = router;


