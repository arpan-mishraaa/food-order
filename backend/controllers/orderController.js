const db = require('../config/db');

exports.createOrder = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const { cartId, totalAmount, paymentStatus, paymentId } = req.body;

        if (!cartId || !totalAmount || !paymentStatus) {
            return res.status(400).json({ message: 'Missing required order details' });
        }

        // Check if cart is valid and belongs to user
        const [carts] = await db.query('SELECT * FROM carts WHERE id = ? AND user_id = ? AND is_active = 1', [cartId, userId]);
        if (carts.length === 0) {
            return res.status(400).json({ message: 'Invalid or inactive cart' });
        }

        // Get cart items to figure out restaurant (assuming simple case: 1 order per restaurant, or grouped by restaurant)
        // For simplicity, we create one order per distinct restaurant in the cart
        const [items] = await db.query(`
      SELECT ci.food_id, ci.quantity, f.price, f.restaurant_id 
      FROM cart_items ci
      JOIN foods f ON ci.food_id = f.id
      WHERE ci.cart_id = ?
    `, [cartId]);

        if (items.length === 0) {
            return res.status(400).json({ message: 'Cart is empty' });
        }

        // Group items by restaurant
        const itemsByRestaurant = {};
        items.forEach(item => {
            if (!itemsByRestaurant[item.restaurant_id]) {
                itemsByRestaurant[item.restaurant_id] = { items: [], total: 0 };
            }
            itemsByRestaurant[item.restaurant_id].items.push(item);
            itemsByRestaurant[item.restaurant_id].total += item.price * item.quantity;
        });

        // Create an order for each restaurant
        for (const [restaurantId, data] of Object.entries(itemsByRestaurant)) {
            const [orderResult] = await db.query(
                'INSERT INTO orders (user_id, restaurant_id, total_amount, status) VALUES (?, ?, ?, "PLACED")',
                [userId, restaurantId, data.total]
            );

            const orderId = orderResult.insertId;

            // Insert order items
            for (const item of data.items) {
                await db.query(
                    'INSERT INTO order_items (order_id, food_id, quantity, price) VALUES (?, ?, ?, ?)',
                    [orderId, item.food_id, item.quantity, item.price]
                );
            }
        }

        // Deactivate Cart
        await db.query('UPDATE carts SET is_active = 0 WHERE id = ?', [cartId]);

        // Insert transaction log
        await db.query(
            'INSERT INTO transaction_logs (order_id, amount, status, unique_payment_no) VALUES (?, ?, ?, ?)',
            [null, totalAmount, paymentStatus, paymentId || null]
        );

        res.status(201).json({ message: 'Order created successfully' });
    } catch (error) {
        next(error);
    }
};

exports.getCustomerOrders = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const [orders] = await db.query(`
      SELECT o.id, o.total_amount, o.status, o.created_at, r.name as restaurant_name 
      FROM orders o
      JOIN restaurants r ON o.restaurant_id = r.id
      WHERE o.user_id = ?
      ORDER BY o.created_at DESC
    `, [userId]);

        res.status(200).json(orders);
    } catch (error) {
        next(error);
    }
};

exports.getRestaurantOrders = async (req, res, next) => {
    try {
        const restaurantId = req.user.id;
        const [orders] = await db.query(`
      SELECT o.id, o.total_amount, o.status, o.created_at, u.name as customer_name, u.phone_no as phone, u.email
      FROM orders o
      JOIN users u ON o.user_id = u.id
      WHERE o.restaurant_id = ?
      ORDER BY o.created_at DESC
    `, [restaurantId]);

        // For each order, fetch items
        for (let order of orders) {
            const [items] = await db.query(`
        SELECT oi.quantity, oi.price, f.name 
        FROM order_items oi
        JOIN foods f ON oi.food_id = f.id
        WHERE oi.order_id = ?
      `, [order.id]);
            order.items = items;
        }

        res.status(200).json(orders);
    } catch (error) {
        next(error);
    }
};

exports.updateOrderStatus = async (req, res, next) => {
    try {
        const restaurantId = req.user.id;
        const { id } = req.params;
        const { status } = req.body;

        // Verify order belongs to restaurant
        const [orders] = await db.query('SELECT * FROM orders WHERE id = ? AND restaurant_id = ?', [id, restaurantId]);
        if (orders.length === 0) {
            return res.status(404).json({ message: 'Order not found or unauthorized' });
        }

        await db.query('UPDATE orders SET status = ? WHERE id = ?', [status, id]);

        res.status(200).json({ message: 'Order status updated successfully' });
    } catch (error) {
        next(error);
    }
};
