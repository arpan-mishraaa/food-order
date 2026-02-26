import React, { useEffect, useState } from 'react';
import api from '../api/axios';

const OrdersPage = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get('/orders/customer').then(res => {
            setOrders(res.data);
            setLoading(false);
        });
    }, []);

    if (loading) return <div>Loading orders...</div>;

    return (
        <div className="animate-fade-in">
            <h2 className="mb-3 text-primary">My Order History</h2>

            {orders.length === 0 ? (
                <p>You haven't placed any orders yet.</p>
            ) : (
                <div className="grid">
                    {orders.map(order => (
                        <div key={order.id} className="card order-summary">
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', paddingBottom: '1rem', borderBottom: '1px solid #ddd' }}>
                                <div>
                                    <h3 className="mb-1">{order.restaurant_name}</h3>
                                    <p className="text-light text-small">Order ID: #{order.id}</p>
                                    <p className="text-light text-small">Date: {new Date(order.created_at).toLocaleString()}</p>
                                </div>
                                <div style={{ textAlign: 'right' }}>
                                    <span className={`status-badge ${order.status.toLowerCase()}`} style={{
                                        padding: '0.4rem 0.8rem',
                                        borderRadius: '20px',
                                        fontWeight: 'bold',
                                        fontSize: '0.9rem',
                                        background: order.status === 'DELIVERED' ? '#e8f5e9' : '#fff3e0',
                                        color: order.status === 'DELIVERED' ? 'var(--primary)' : '#ff9800'
                                    }}>
                                        {order.status}
                                    </span>
                                    <p className="mt-2 text-primary" style={{ fontWeight: 'bold' }}>₹{parseFloat(order.total_amount).toFixed(2)}</p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default OrdersPage;
