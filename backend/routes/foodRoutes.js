const express = require('express');
const { getRestaurants, getFoodsByRestaurant, addFood, updateFood, deleteFood } = require('../controllers/foodController');
const { protect, restrictTo } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/restaurants', getRestaurants);
router.get('/:restaurantId', getFoodsByRestaurant);

// Restaurant only routes
router.use(protect);
router.use(restrictTo('restaurant'));
router.post('/', addFood);
router.put('/:id', updateFood);
router.delete('/:id', deleteFood);

module.exports = router;
