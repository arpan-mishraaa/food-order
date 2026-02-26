const express = require('express');
const { createOrder, getCustomerOrders, getRestaurantOrders, updateOrderStatus } = require('../controllers/orderController');
const { protect, restrictTo } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

// Customer endpoints
router.post('/', restrictTo('customer'), createOrder);
router.get('/customer', restrictTo('customer'), getCustomerOrders);

// Restaurant endpoints
router.get('/restaurant', restrictTo('restaurant'), getRestaurantOrders);
router.put('/:id/status', restrictTo('restaurant'), updateOrderStatus);

module.exports = router;
