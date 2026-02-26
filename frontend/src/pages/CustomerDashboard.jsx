import React, { useState, useEffect, useContext } from 'react';
import { Routes, Route, Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { CartContext } from '../context/CartContext';

const RestaurantList = ({ onSelect }) => {
    const [restaurants, setRestaurants] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get('/foods/restaurants').then(res => {
            setRestaurants(res.data);
            setLoading(false);
        });
    }, []);

    if (loading) return <div>Loading restaurants...</div>;

    return (
        <div className="animate-fade-in">
            <h2 className="mb-3 text-primary">Discover Restaurants</h2>
            <div className="grid grid-cols-3">
                {restaurants.map(rest => (
                    <div key={rest.id} className="card" style={{ cursor: 'pointer' }} onClick={() => onSelect(rest.id)}>
                        <div style={{ height: '120px', background: 'var(--primary)', borderRadius: '8px', marginBottom: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: '2rem' }}>
                            🍽️
                        </div>
                        <h3>{rest.name}</h3>
                        <p className="text-light text-small">📍 {rest.address}</p>
                    </div>
                ))}
            </div>
        </div>
    );
};

const FoodMenu = ({ restaurantId, onBack }) => {
    const [foods, setFoods] = useState([]);
    const [loading, setLoading] = useState(true);
    const { addToCart } = useContext(CartContext);

    useEffect(() => {
        api.get(`/foods/${restaurantId}`).then(res => {
            setFoods(res.data);
            setLoading(false);
        });
    }, [restaurantId]);

    const handleAddToCart = async (food) => {
        try {
            await addToCart(food.id, 1);
            alert(`${food.name} added to cart!`);
        } catch (err) {
            alert('Failed to add to cart: ' + (err.response?.data?.message || err.message));
        }
    };

    if (loading) return <div>Loading menu...</div>;

    return (
        <div className="animate-fade-in">
            <button onClick={onBack} className="btn btn-outline mb-3">← Back to Restaurants</button>
            <h2 className="mb-3 text-primary">Food Menu</h2>
            {foods.length === 0 ? <p>No items found for this restaurant.</p> : (
                <div className="grid grid-cols-3">
                    {foods.map(food => (
                        <div key={food.id} className="card">
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                                <h3>{food.name}</h3>
                                <span style={{ fontWeight: 'bold', color: 'var(--primary)' }}>₹{food.price}</span>
                            </div>
                            <p className="text-light mt-1 mb-2" style={{ flex: 1 }}>{food.description}</p>
                            {food.availability ? (
                                <button onClick={() => handleAddToCart(food)} className="btn btn-primary mt-2">Add to Cart</button>
                            ) : (
                                <button disabled className="btn btn-outline mt-2" style={{ borderColor: '#ccc', color: '#999' }}>Out of Stock</button>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

const CustomerDashboard = () => {
    const [selectedRestaurant, setSelectedRestaurant] = useState(null);

    return (
        <div>
            <div className="dashboard-header">
                <h1>Welcome ! What are you craving today?</h1>
            </div>

            {!selectedRestaurant ? (
                <RestaurantList onSelect={(id) => setSelectedRestaurant(id)} />
            ) : (
                <FoodMenu restaurantId={selectedRestaurant} onBack={() => setSelectedRestaurant(null)} />
            )}
        </div>
    );
};

export default CustomerDashboard;
