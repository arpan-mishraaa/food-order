import React, { createContext, useState, useEffect, useContext } from 'react';
import api from '../api/axios';
import { AuthContext } from './AuthContext';

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
    const [cart, setCart] = useState({ id: null, items: [], total: 0 });
    const { user } = useContext(AuthContext);

    const fetchCart = async () => {
        if (user && user.role === 'customer') {
            try {
                const response = await api.get('/cart');
                setCart(response.data);
            } catch (error) {
                console.error('Error fetching cart:', error);
            }
        }
    };

    useEffect(() => {
        if (user && user.role === 'customer') {
            fetchCart();
        } else {
            setCart({ id: null, items: [], total: 0 });
        }
    }, [user]);

    const addToCart = async (foodId, quantity = 1) => {
        try {
            await api.post('/cart', { foodId, quantity });
            fetchCart();
        } catch (error) {
            console.error('Error adding to cart:', error);
            throw error;
        }
    };

    const updateQuantity = async (itemId, quantity) => {
        try {
            await api.put(`/cart/${itemId}`, { quantity });
            fetchCart();
        } catch (error) {
            console.error('Error updating quantity:', error);
        }
    };

    const removeItem = async (itemId) => {
        try {
            await api.delete(`/cart/${itemId}`);
            fetchCart();
        } catch (error) {
            console.error('Error removing item:', error);
        }
    };

    const clearCart = () => {
        setCart({ id: null, items: [], total: 0 });
    };

    return (
        <CartContext.Provider value={{ cart, fetchCart, addToCart, updateQuantity, removeItem, clearCart }}>
            {children}
        </CartContext.Provider>
    );
};
