import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { CartContext } from '../context/CartContext';

const Navbar = () => {
    const { user, logout } = useContext(AuthContext);
    const { cart } = useContext(CartContext);
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    const totalItems = cart.items ? cart.items.reduce((sum, item) => sum + item.quantity, 0) : 0;

    return (
        <nav className="navbar">
            <Link to={user ? (user.role === 'customer' ? '/customer-dashboard' : '/restaurant-dashboard') : "/"} className="nav-brand">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" /><path d="M7 2v20" /><path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7" /></svg>
                FoodieExpress
            </Link>
            <div className="nav-links">
                {!user ? (
                    <>
                        <Link to="/login" className="nav-link">Login</Link>
                        <Link to="/register" className="btn btn-primary">Sign Up</Link>
                    </>
                ) : (
                    <>
                        {user.role === 'customer' && (
                            <>
                                <Link to="/customer-dashboard" className="nav-link">Restaurants</Link>
                                <Link to="/orders" className="nav-link">My Orders</Link>
                                <Link to="/cart" className="nav-link" style={{ position: 'relative' }}>
                                    🛍️ Cart
                                    {totalItems > 0 && <span style={{ position: 'absolute', top: '-10px', right: '-10px', background: 'var(--danger)', color: 'white', borderRadius: '50%', padding: '2px 6px', fontSize: '12px' }}>{totalItems}</span>}
                                </Link>
                            </>
                        )}
                        {user.role === 'restaurant' && (
                            <>
                                <Link to="/restaurant-dashboard" className="nav-link">Dashboard</Link>
                            </>
                        )}
                        <button onClick={handleLogout} className="btn btn-outline" style={{ padding: '0.4rem 1rem' }}>Logout</button>
                    </>
                )}
            </div>
        </nav>
    );
};

export default Navbar;
