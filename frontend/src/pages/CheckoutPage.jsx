import React, { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';

const CheckoutPage = () => {
    const { cart } = useContext(CartContext);
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();

    if (!cart.items || cart.items.length === 0) {
        navigate('/cart');
        return null;
    }

    return (
        <div className="animate-fade-in" style={{ maxWidth: '800px', margin: '0 auto' }}>
            <h2 className="mb-3 text-primary">Checkout Summary</h2>

            <div className="grid grid-cols-2">
                <div>
                    <div className="card mb-3">
                        <h3>Delivery Details</h3>
                        <p className="mt-1"><strong>Name:</strong> {user.name}</p>
                        <p><strong>Email:</strong> {user.email}</p>
                        <p><strong>Phone:</strong> {user.phone}</p>
                        <p className="mt-1 text-light">Delivery to your registered address.</p>
                    </div>
                </div>

                <div>
                    <div className="order-summary card">
                        <h3 className="mb-2">Order Summary</h3>
                        {cart.items.map(item => (
                            <div key={item.cart_item_id} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', borderBottom: '1px solid #eee', paddingBottom: '0.5rem' }}>
                                <span>{item.quantity}x {item.name}</span>
                                <span>₹{(item.price * item.quantity).toFixed(2)}</span>
                            </div>
                        ))}

                        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1rem', paddingTop: '1rem', borderTop: '2px dashed #ccc' }}>
                            <span style={{ fontWeight: 'bold', fontSize: '1.2rem' }}>Total Amount</span>
                            <span className="text-primary" style={{ fontWeight: 'bold', fontSize: '1.2rem' }}>₹{cart.total.toFixed(2)}</span>
                        </div>

                        <button
                            className="btn btn-primary mt-3"
                            style={{ width: '100%', fontSize: '1.1rem' }}
                            onClick={() => navigate('/payment')}
                        >
                            Proceed to Payment
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CheckoutPage;
