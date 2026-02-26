const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../config/db');

const generateToken = (id, role) => {
    return jwt.sign({ id, role }, process.env.JWT_SECRET, {
        expiresIn: '30d'
    });
};

exports.register = async (req, res, next) => {
    try {
        const { role, name, email, phone, password, address } = req.body;

        if (!role || !name || !email || !phone || !password) {
            return res.status(400).json({ message: 'Please provide all required fields' });
        }

        if (password.length < 6) {
            return res.status(400).json({ message: 'Password must be at least 6 characters' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        if (role === 'restaurant') {
            if (!address) {
                return res.status(400).json({ message: 'Address is required for restaurant' });
            }
            const [existing] = await db.query('SELECT * FROM restaurants WHERE email = ?', [email]);
            if (existing.length > 0) return res.status(400).json({ message: 'Email already exists' });

            await db.query(
                'INSERT INTO restaurants (name, email, phone_no, address, password) VALUES (?, ?, ?, ?, ?)',
                [name, email, phone, address, hashedPassword]
            );
        } else if (role === 'customer') {
            const [existing] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
            if (existing.length > 0) return res.status(400).json({ message: 'Email already exists' });

            await db.query(
                'INSERT INTO users (name, email, phone_no, password) VALUES (?, ?, ?, ?)',
                [name, email, phone, hashedPassword]
            );
        } else {
            return res.status(400).json({ message: 'Invalid role' });
        }

        res.status(201).json({ message: 'Registration successful' });
    } catch (error) {
        next(error);
    }
};

exports.login = async (req, res, next) => {
    try {
        const { email, password, role } = req.body;

        if (!email || !password || !role) {
            return res.status(400).json({ message: 'Please provide email, password, and role' });
        }

        let user;
        if (role === 'restaurant') {
            const [rows] = await db.query('SELECT * FROM restaurants WHERE email = ?', [email]);
            user = rows[0];
        } else if (role === 'customer') {
            const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
            user = rows[0];
        } else {
            return res.status(400).json({ message: 'Invalid role' });
        }

        if (!user || !(await bcrypt.compare(password, user.password))) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        const token = generateToken(user.id, role);

        res.status(200).json({
            message: 'Logged in successfully',
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: role
            }
        });
    } catch (error) {
        next(error);
    }
};
