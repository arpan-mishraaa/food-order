import React from 'react';
import { Link } from 'react-router-dom';

const LandingPage = () => {
    return (
        <div className="animate-fade-in">
            <div className="hero">
                <h1>Delicious Food, Delivered Fast.</h1>
                <p>Your favorite local restaurants, right at your fingertips. Discover new flavors or order your go-to comfort food today.</p>
                <div className="hero-buttons">
                    <Link to="/login" className="btn btn-primary">Order Food</Link>
                    <Link to="/register" className="btn btn-outline">Partner With Us</Link>
                </div>
            </div>

            <div className="grid grid-cols-3 mt-4">
                <div className="card text-center text-primary">
                    <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🍕</div>
                    <h3>Wide Variety</h3>
                    <p className="text-light mt-1">From local gems to national favorites, find what you're craving.</p>
                </div>
                <div className="card text-center text-primary">
                    <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🛵</div>
                    <h3>Fast Delivery</h3>
                    <p className="text-light mt-1">Hot and fresh, delivered directly to your doorstep in minutes.</p>
                </div>
                <div className="card text-center text-primary">
                    <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>💳</div>
                    <h3>Easy Payments</h3>
                    <p className="text-light mt-1">Pay smoothly and securely with SilanPay integrated checkout.</p>
                </div>
            </div>
        </div>
    );
};

export default LandingPage;
