import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import api from '../api/axios';

const PaymentPage = () => {
    const { cart, fetchCart } = useContext(CartContext);
    const [method, setMethod] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handlePaymentResult = async (accepted) => {
        if (!accepted) {
            alert('Payment Declined');
            navigate('/cart');
            return;
        }

        setLoading(true);
        try {
            // Create Order API
            await api.post('/orders', {
                cartId: cart.id,
                totalAmount: cart.total,
                paymentStatus: 'SUCCESS',
                paymentId: 'TXN' + Math.floor(Math.random() * 1000000)
            });

            // refetch cart will reset it as the current active cart was marked complete
            await fetchCart();
            navigate('/receipt', { state: { amount: cart.total, success: true } });
        } catch (err) {
            alert('Order creation failed: ' + (err.response?.data?.message || err.message));
            setLoading(false);
        }
    };

    if (!cart.id || cart.total === 0) {
        navigate('/customer-dashboard');
        return null;
    }

    return (
        <div className="animate-fade-in payment-container">
            <div className="silanpay-logo">
                💸 <span>SilanPay</span>
            </div>
            <p className="text-light mb-3">Secure Payment Gateway</p>

            <h2>Amount to Pay: <span className="text-primary">₹{cart.total.toFixed(2)}</span></h2>

            <div className="payment-options">
                <div className={`payment-option ${method === 'UPI' ? 'active' : ''}`} onClick={() => setMethod('UPI')}>
                    Pay with UPI
                </div>
                <div className={`payment-option ${method === 'Card' ? 'active' : ''}`} onClick={() => setMethod('Card')}>
                    Pay with Card
                </div>
                <div className={`payment-option ${method === 'Test' ? 'active' : ''}`} onClick={() => setMethod('Test')}>
                    Test Payment (Dev Mode)
                </div>
            </div>

            {method === 'Test' && (
                <div className="mt-4 animate-fade-in" style={{ display: 'flex', gap: '1rem' }}>
                    <button
                        className="btn btn-primary"
                        style={{ flex: 1 }}
                        onClick={() => handlePaymentResult(true)}
                        disabled={loading}
                    >
                        {loading ? 'Processing...' : 'Accept Payment'}
                    </button>
                    <button
                        className="btn btn-danger"
                        style={{ flex: 1 }}
                        onClick={() => handlePaymentResult(false)}
                        disabled={loading}
                    >
                        Decline
                    </button>
                </div>
            )}

            {(method === 'UPI' || method === 'Card') && (
                <div className="mt-4">
                    <p className="text-light">Select Test Payment to simulate transaction logic.</p>
                </div>
            )}
        </div>
    );
};

export default PaymentPage;
