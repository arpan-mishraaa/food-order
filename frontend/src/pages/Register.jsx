import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';

const Register = () => {
    const [role, setRole] = useState('customer');
    const [formData, setFormData] = useState({
        name: '', email: '', phone: '', password: '', address: ''
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleToggle = (selectedRole) => {
        setRole(selectedRole);
        setFormData({ name: '', email: '', phone: '', password: '', address: '' });
        setError('');
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        setError('');

        // basic validation
        if (formData.password.length < 6) {
            setError('Password must be at least 6 characters');
            return;
        }

        setLoading(true);

        try {
            await api.post('/auth/register', { ...formData, role });
            alert('Registration successful! Please login.');
            navigate('/login');
        } catch (err) {
            setError(err.response?.data?.message || 'Registration failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="animate-fade-in" style={{ maxWidth: '500px', margin: '0 auto', paddingTop: '2rem' }}>
            <div className="card">
                <h2 className="text-center text-primary mb-1">Create an Account</h2>
                <p className="text-center text-light mb-3">
                    {role === 'customer' ? "You are here to order delicious food" : "You are here to sell your food online"}
                </p>

                <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
                    <button
                        type="button"
                        className={`btn ${role === 'customer' ? 'btn-primary' : 'btn-outline'}`}
                        style={{ flex: 1 }}
                        onClick={() => handleToggle('customer')}
                    >
                        Customer
                    </button>
                    <button
                        type="button"
                        className={`btn ${role === 'restaurant' ? 'btn-primary' : 'btn-outline'}`}
                        style={{ flex: 1 }}
                        onClick={() => handleToggle('restaurant')}
                    >
                        Restaurant
                    </button>
                </div>

                {error && <div style={{ color: 'white', background: 'var(--danger)', padding: '0.5rem', borderRadius: '4px', marginBottom: '1rem', textAlign: 'center' }}>{error}</div>}

                <form onSubmit={handleRegister}>
                    <div className="form-group">
                        <label className="form-label">{role === 'restaurant' ? 'Restaurant Name' : 'Full Name'}</label>
                        <input type="text" className="form-control" name="name" value={formData.name} onChange={handleChange} required />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Email Address</label>
                        <input type="email" className="form-control" name="email" value={formData.email} onChange={handleChange} required />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Phone</label>
                        <input type="tel" className="form-control" name="phone" value={formData.phone} onChange={handleChange} required />
                    </div>
                    {role === 'restaurant' && (
                        <div className="form-group">
                            <label className="form-label">Address</label>
                            <textarea className="form-control" name="address" value={formData.address} onChange={handleChange} rows="2" required />
                        </div>
                    )}
                    <div className="form-group">
                        <label className="form-label">Password</label>
                        <input type="password" className="form-control" name="password" value={formData.password} onChange={handleChange} required />
                    </div>
                    <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
                        {loading ? 'Signing up...' : 'Sign Up'}
                    </button>
                </form>

                <p className="text-center mt-3 text-light">
                    Already have an account? <Link to="/login" className="text-primary" style={{ fontWeight: 600 }}>Login</Link>
                </p>
            </div>
        </div>
    );
};

export default Register;
