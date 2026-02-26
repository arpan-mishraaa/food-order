const db = require('../config/db');

exports.getRestaurants = async (req, res, next) => {
    try {
        const [restaurants] = await db.query('SELECT id, name, email, phone_no as phone, address FROM restaurants');
        res.status(200).json(restaurants);
    } catch (error) {
        next(error);
    }
};

exports.getFoodsByRestaurant = async (req, res, next) => {
    try {
        const { restaurantId } = req.params;
        const [foods] = await db.query('SELECT id, restaurant_id, name, description, price, is_available as availability FROM foods WHERE restaurant_id = ?', [restaurantId]);
        res.status(200).json(foods);
    } catch (error) {
        next(error);
    }
};

exports.addFood = async (req, res, next) => {
    try {
        const { name, description, price, availability } = req.body;
        const restaurantId = req.user.id;

        if (!name || !price) {
            return res.status(400).json({ message: 'Name and price are required' });
        }

        const [result] = await db.query(
            'INSERT INTO foods (restaurant_id, name, description, price, is_available) VALUES (?, ?, ?, ?, ?)',
            [restaurantId, name, description, price, availability]
        );

        res.status(201).json({ message: 'Food added successfully', id: result.insertId });
    } catch (error) {
        next(error);
    }
};

exports.updateFood = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { name, description, price, availability } = req.body;
        const restaurantId = req.user.id;

        const [food] = await db.query('SELECT id FROM foods WHERE id = ? AND restaurant_id = ?', [id, restaurantId]);
        if (food.length === 0) {
            return res.status(404).json({ message: 'Food not found or unauthorized' });
        }

        await db.query(
            'UPDATE foods SET name = ?, description = ?, price = ?, is_available = ? WHERE id = ?',
            [name, description, price, availability, id]
        );

        res.status(200).json({ message: 'Food updated successfully' });
    } catch (error) {
        next(error);
    }
};

exports.deleteFood = async (req, res, next) => {
    try {
        const { id } = req.params;
        const restaurantId = req.user.id;

        const [food] = await db.query('SELECT id FROM foods WHERE id = ? AND restaurant_id = ?', [id, restaurantId]);
        if (food.length === 0) {
            return res.status(404).json({ message: 'Food not found or unauthorized' });
        }

        await db.query('DELETE FROM foods WHERE id = ?', [id]);

        res.status(200).json({ message: 'Food deleted successfully' });
    } catch (error) {
        next(error);
    }
};
