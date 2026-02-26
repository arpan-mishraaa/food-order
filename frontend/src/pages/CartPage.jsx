import React, { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { CartContext } from '../context/CartContext';

const CartPage = () => {
    const { cart, updateQuantity, removeItem } = useContext(CartContext);
    const navigate = useNavigate();

    if (!cart.items || cart.items.length === 0) {
        return (
            <div className="animate-fade-in text-center mt-4">
                <h2 className="text-primary mb-2">Your Cart is Empty</h2>
                <p className="mb-3">Looks like you haven't added anything to your cart yet.</p>
                <button className="btn btn-primary" onClick={() => navigate('/customer-dashboard')}>Browse Restaurants</button>
            </div>
        );
    }

    return (
        <div className="animate-fade-in" style={{ maxWidth: '800px', margin: '0 auto' }}>
            <h2 className="mb-3 text-primary">Your Cart</h2>

            <div className="cart-items">
                {cart.items.map(item => (
                    <div key={item.cart_item_id} className="cart-item">
                        <div className="cart-item-info">
                            <h3>{item.name}</h3>
                            <p className="text-light text-sm">Restaurant: {item.restaurant_name}</p>
                            <p className="text-primary" style={{ fontWeight: 'bold' }}>₹{item.price} each</p>
                        </div>

                        <div className="cart-item-actions">
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <button
                                    className="qty-btn"
                                    onClick={() => item.quantity > 1 ? updateQuantity(item.cart_item_id, item.quantity - 1) : removeItem(item.cart_item_id)}
                                >-</button>
                                <span style={{ fontWeight: 'bold', width: '20px', textAlign: 'center' }}>{item.quantity}</span>
                                <button
                                    className="qty-btn"
                                    onClick={() => updateQuantity(item.cart_item_id, item.quantity + 1)}
                                >+</button>
                            </div>

                            <div style={{ fontWeight: 'bold', minWidth: '80px', textAlign: 'right' }}>
                                ₹{(item.price * item.quantity).toFixed(2)}
                            </div>

                            <button
                                className="btn btn-danger"
                                style={{ padding: '0.4rem 0.8rem' }}
                                onClick={() => removeItem(item.cart_item_id)}
                            >
                                🗑️
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            <div className="order-summary mt-3 text-right" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2>Total: <span className="text-primary">₹{cart.total.toFixed(2)}</span></h2>
                <button className="btn btn-primary" style={{ fontSize: '1.2rem', padding: '1rem 2rem' }} onClick={() => navigate('/checkout')}>
                    Proceed to Checkout
                </button>
            </div>
        </div>
    );
};

export default CartPage;
