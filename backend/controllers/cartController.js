const db = require('../config/db');

exports.getCart = async (req, res, next) => {
    try {
        const userId = req.user.id;

        // Get active cart
        const [carts] = await db.query('SELECT * FROM carts WHERE user_id = ? AND is_active = 1', [userId]);

        if (carts.length === 0) {
            return res.status(200).json({ id: null, items: [], total: 0 });
        }

        const cartId = carts[0].id;

        // Get cart items with food details
        const [items] = await db.query(`
      SELECT ci.id as cart_item_id, ci.food_id, ci.quantity, f.name, f.price, f.restaurant_id, r.name as restaurant_name 
      FROM cart_items ci
      JOIN foods f ON ci.food_id = f.id
      JOIN restaurants r ON f.restaurant_id = r.id
      WHERE ci.cart_id = ?
    `, [cartId]);

        let total = 0;
        items.forEach(item => {
            total += item.price * item.quantity;
        });

        res.status(200).json({
            id: cartId,
            items,
            total
        });
    } catch (error) {
        next(error);
    }
};

exports.addToCart = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const { foodId, quantity } = req.body;

        if (!foodId || !quantity || quantity < 1) {
            return res.status(400).json({ message: 'Invalid food item or quantity' });
        }

        // Check if food exists
        const [foods] = await db.query('SELECT * FROM foods WHERE id = ?', [foodId]);
        if (foods.length === 0) {
            return res.status(404).json({ message: 'Food item not found' });
        }

        // Get or create active cart
        let [carts] = await db.query('SELECT * FROM carts WHERE user_id = ? AND is_active = 1', [userId]);
        let cartId;

        if (carts.length === 0) {
            const [result] = await db.query('INSERT INTO carts (user_id, is_active) VALUES (?, 1)', [userId]);
            cartId = result.insertId;
        } else {
            cartId = carts[0].id;
        }

        // Check if item already in cart
        const [cartItems] = await db.query('SELECT * FROM cart_items WHERE cart_id = ? AND food_id = ?', [cartId, foodId]);

        if (cartItems.length > 0) {
            // Increment quantity
            await db.query('UPDATE cart_items SET quantity = quantity + ? WHERE cart_id = ? AND food_id = ?', [quantity, cartId, foodId]);
        } else {
            // Insert new item
            await db.query('INSERT INTO cart_items (cart_id, food_id, quantity) VALUES (?, ?, ?)', [cartId, foodId, quantity]);
        }

        res.status(200).json({ message: 'Added to cart successfully' });
    } catch (error) {
        next(error);
    }
};

exports.updateCartItem = async (req, res, next) => {
    try {
        const { itemId } = req.params; // cart_item_id
        const { quantity } = req.body;

        if (quantity < 1) {
            return res.status(400).json({ message: 'Quantity must be at least 1' });
        }

        await db.query('UPDATE cart_items SET quantity = ? WHERE id = ?', [quantity, itemId]);

        res.status(200).json({ message: 'Cart item updated' });
    } catch (error) {
        next(error);
    }
};

exports.removeCartItem = async (req, res, next) => {
    try {
        const { itemId } = req.params; // cart_item_id

        await db.query('DELETE FROM cart_items WHERE id = ?', [itemId]);

        res.status(200).json({ message: 'Cart item removed' });
    } catch (error) {
        next(error);
    }
};
