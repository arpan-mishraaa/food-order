import React from 'react';
import { useLocation, Link } from 'react-router-dom';

const ReceiptPage = () => {
    const location = useLocation();
    const { amount, success } = location.state || { amount: 0, success: false };

    if (!success) {
        return (
            <div className="animate-fade-in text-center mt-4">
                <h2 className="text-danger mb-2">Payment Failed</h2>
                <p className="mb-3">We couldn't process your payment. Please try again.</p>
                <Link to="/cart" className="btn btn-outline">Back to Cart</Link>
            </div>
        );
    }

    return (
        <div className="animate-fade-in card" style={{ maxWidth: '500px', margin: '2rem auto', textAlign: 'center' }}>
            <div style={{ fontSize: '4rem', color: 'var(--primary)', marginBottom: '1rem' }}>
                ✅
            </div>
            <h2 className="mb-2 text-primary">Payment Successful!</h2>
            <p className="text-light mb-3">Your order has been placed successfully and is being prepared.</p>

            <div className="order-summary mb-4" style={{ textAlign: 'left' }}>
                <h3 className="mb-2">Receipt Details</h3>
                <p><strong>Transaction Number:</strong> TXN-{Math.floor(Math.random() * 1000000)}</p>
                <p><strong>Total Paid:</strong> ₹{amount ? amount.toFixed(2) : '0.00'}</p>
                <p><strong>Status:</strong> Success</p>
                <p><strong>Date:</strong> {new Date().toLocaleString()}</p>
            </div>

            <Link to="/orders" className="btn btn-primary">Track My Orders</Link>
        </div>
    );
};

export default ReceiptPage;
