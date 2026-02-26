import React, { useState, useEffect } from 'react';
import api from '../api/axios';

const RestaurantDashboard = () => {
    const [foods, setFoods] = useState([]);
    const [orders, setOrders] = useState([]);
    const [activeTab, setActiveTab] = useState('menu');
    const [formData, setFormData] = useState({ name: '', description: '', price: '', availability: 1 });
    const [editingId, setEditingId] = useState(null);

    const fetchData = async () => {
        try {
            // get current restaurant foods (using a secure token in backend to fetch own items)
            // wait, our foodController didn't expose /foods/mine. We can just use the token to get restaurant details.
            // let's create a new food endpoint or we can just fetch all orders.
            // we need to know the restaurant ID, but user context has id.
            const storedUser = JSON.parse(sessionStorage.getItem('user'));
            const resFoods = await api.get(`/foods/${storedUser.id}`);
            setFoods(resFoods.data);

            const resOrders = await api.get('/orders/restaurant');
            setOrders(resOrders.data);
        } catch (error) {
            console.error(error);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleInput = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.type === 'checkbox' ? (e.target.checked ? 1 : 0) : e.target.value });
    };

    const handleAddFood = async (e) => {
        e.preventDefault();
        try {
            if (editingId) {
                await api.put(`/foods/${editingId}`, formData);
            } else {
                await api.post('/foods', formData);
            }
            setFormData({ name: '', description: '', price: '', availability: 1 });
            setEditingId(null);
            fetchData();
        } catch (error) {
            alert('Error saving food item');
        }
    };

    const handleEdit = (food) => {
        setFormData({ name: food.name, description: food.description, price: food.price, availability: food.availability });
        setEditingId(food.id);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this item?')) {
            try {
                await api.delete(`/foods/${id}`);
                fetchData();
            } catch (error) {
                alert('Error deleting item');
            }
        }
    };

    const handleStatusChange = async (orderId, newStatus) => {
        try {
            await api.put(`/orders/${orderId}/status`, { status: newStatus });
            fetchData();
        } catch (error) {
            alert('Error updating status');
        }
    };

    const totalEarnings = orders.reduce((sum, order) => sum + parseFloat(order.total_amount), 0);
    const activeOrders = orders.filter(o => o.status !== 'DELIVERED').length;

    return (
        <div className="animate-fade-in">
            <div className="dashboard-header">
                <h1>Restaurant Dashboard</h1>
                <div style={{ display: 'flex', gap: '1rem' }}>
                    <button className={`btn ${activeTab === 'menu' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setActiveTab('menu')}>Menu Management</button>
                    <button className={`btn ${activeTab === 'orders' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setActiveTab('orders')}>Incoming Orders</button>
                </div>
            </div>

            <div className="grid grid-cols-3 mb-4">
                <div className="card text-center">
                    <h2 className="text-primary">{orders.length}</h2>
                    <p className="text-light">Total Orders</p>
                </div>
                <div className="card text-center">
                    <h2 className="text-primary">{activeOrders}</h2>
                    <p className="text-light">Active Orders</p>
                </div>
                <div className="card text-center">
                    <h2 className="text-primary">₹{totalEarnings.toFixed(2)}</h2>
                    <p className="text-light">Total Earnings</p>
                </div>
            </div>

            {activeTab === 'menu' && (
                <div className="grid" style={{ gridTemplateColumns: '1fr 2fr' }}>
                    <div className="card">
                        <h3 className="mb-2 text-primary">{editingId ? 'Edit Food Item' : 'Add New Food Item'}</h3>
                        <form onSubmit={handleAddFood}>
                            <div className="form-group">
                                <label className="form-label">Food Name</label>
                                <input type="text" className="form-control" name="name" value={formData.name} onChange={handleInput} required />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Description</label>
                                <textarea className="form-control" name="description" value={formData.description} onChange={handleInput} rows="3" required />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Price (₹)</label>
                                <input type="number" className="form-control" name="price" value={formData.price} onChange={handleInput} required />
                            </div>
                            <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <input type="checkbox" name="availability" checked={formData.availability === 1} onChange={handleInput} />
                                <label className="form-label" style={{ margin: 0 }}>Available</label>
                            </div>
                            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                                {editingId ? 'Update Item' : 'Add Item'}
                            </button>
                            {editingId && (
                                <button type="button" className="btn btn-outline mt-2" style={{ width: '100%' }} onClick={() => { setEditingId(null); setFormData({ name: '', description: '', price: '', availability: 1 }) }}>
                                    Cancel Edit
                                </button>
                            )}
                        </form>
                    </div>

                    <div>
                        <div className="grid grid-cols-2">
                            {foods.map(food => (
                                <div key={food.id} className="card">
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                                        <h4>{food.name}</h4>
                                        <span style={{ fontWeight: 'bold', color: 'var(--primary)' }}>₹{food.price}</span>
                                    </div>
                                    <p className="text-light mt-1 mb-2 text-small">{food.description}</p>
                                    <p className="mb-2 text-small">Status: <strong>{food.availability ? 'Available' : 'Out of Stock'}</strong></p>

                                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                                        <button className="btn btn-outline" style={{ padding: '0.5rem 1rem', flex: 1 }} onClick={() => handleEdit(food)}>Edit</button>
                                        <button className="btn btn-danger" style={{ padding: '0.5rem 1rem', flex: 1 }} onClick={() => handleDelete(food.id)}>Delete</button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'orders' && (
                <div className="grid">
                    {orders.length === 0 ? <p>No incoming orders.</p> : orders.map(order => (
                        <div key={order.id} className="card order-summary">
                            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #ddd', paddingBottom: '1rem', marginBottom: '1rem' }}>
                                <div>
                                    <h3 className="mb-1">Order #{order.id}</h3>
                                    <p className="text-light"><strong>Customer:</strong> {order.customer_name} ({order.phone})</p>
                                    <p className="text-light"><strong>Date:</strong> {new Date(order.created_at).toLocaleString()}</p>
                                </div>
                                <div style={{ textAlign: 'right' }}>
                                    <h3 className="text-primary mb-1">₹{parseFloat(order.total_amount).toFixed(2)}</h3>
                                    <select
                                        className="form-control"
                                        value={order.status}
                                        onChange={(e) => handleStatusChange(order.id, e.target.value)}
                                        style={{ minWidth: '150px' }}
                                    >
                                        <option value="PREPARING">Preparing</option>
                                        <option value="OUT_FOR_DELIVERY">Out for Delivery</option>
                                        <option value="DELIVERED">Delivered</option>
                                    </select>
                                </div>
                            </div>

                            <div>
                                <strong>Items:</strong>
                                <ul style={{ listStyle: 'none', paddingLeft: 0, marginTop: '0.5rem' }}>
                                    {order.items && order.items.map((item, index) => (
                                        <li key={index} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.2rem 0' }}>
                                            <span>{item.quantity}x {item.name}</span>
                                            <span>₹{(item.price * item.quantity).toFixed(2)}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default RestaurantDashboard;
