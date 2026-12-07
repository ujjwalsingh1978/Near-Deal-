const User = require('../models/User');
const bcrypt = require('bcryptjs');
const generateToken = require('../utils/generateToken');
const jwt = require('jsonwebtoken');

const signup = async (req, res) => {
    try {
        // 1. Get data from request body
        const { name, email, password, phone } = req.body;

        // 2. Check required fields
        if (!name || !email || !password) {
            return res.status(400).json({
                message: 'Name, email and password are required'
            });
        }

        // 3. Check if user already exists
        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(409).json({
                message: 'User already exists'
            });
        }

        // 4. Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // 5. Create user
        const user = await User.create({
            name,
            email,
            password: hashedPassword,
            phone
        });

        // 6. Send response
        res.status(201).json({
            message: 'User registered successfully',
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone
            }
        });

    } catch (error) {
        console.error('Signup error:', error);

        res.status(500).json({
            message: 'Server error'
        });
    }
};

const login = async (req, res) => {
    try {
        // 1. Get email and password
        const { email, password } = req.body;

        // 2. Validate input
        if (!email || !password) {
            return res.status(400).json({
                message: 'Email and password are required'
            });
        }

        // 3. Find user and explicitly include password
        const user = await User
            .findOne({ email })
            .select('+password');

        // 4. Check if user exists
        if (!user) {
            return res.status(401).json({
                message: 'Invalid email or password'
            });
        }

        // 5. Compare entered password with hashed password
        const isPasswordCorrect = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordCorrect) {
            return res.status(401).json({
                message: 'Invalid email or password'
            });
        }

        // 6. Generate JWT
        const token = generateToken(user._id);

        // 7. Send response
        res.status(200).json({
            message: 'Login successful',
            token
        });

    } catch (error) {
        console.error('Login error:', error);

        res.status(500).json({
            message: 'Server error'
        });
    }
};



module.exports = {
    signup,
    login
    
};

