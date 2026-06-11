// src/controllers/authController.js
const User = require('../models/User');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const signToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN });
};

exports.register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    
    // 1. Validation Checks
    if (!name || !email || !password) {
      return res.status(400).json({ status: 'fail', message: 'All fields are required.' });
    }

    // 2. Format inputs cleanly
    const normalEmail = email.toLowerCase().trim();

    // 3. Prevent duplicate account creation
    const existingUser = await User.findOne({ email: normalEmail });
    if (existingUser) {
      return res.status(400).json({ status: 'fail', message: 'Email already exists. Please use another one.' });
    }

    // 4. Hash the password directly right here
    const hashedPassword = await bcrypt.hash(password, 12);

    // 5. Instantly persist to the database collection
    const newUser = await User.create({
      name,
      email: normalEmail,
      password: hashedPassword,
      role: role || 'user'
    });

    const token = signToken(newUser._id);
    
    return res.status(201).json({
      status: 'success',
      token,
      data: { user: { id: newUser._id, name: newUser.name, email: newUser.email, role: newUser.role } }
    });

  } catch (err) {
    return res.status(400).json({ 
      status: 'fail', 
      message: err.message || 'Registration processing error.' 
    });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ status: 'fail', message: 'Please provide email and password' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return res.status(401).json({ status: 'fail', message: 'Incorrect email or password' });
    }

    const isCorrect = await bcrypt.compare(password, user.password);
    if (!isCorrect) {
      return res.status(401).json({ status: 'fail', message: 'Incorrect email or password' });
    }

    const token = signToken(user._id);
    return res.status(200).json({
      status: 'success',
      token,
      data: { user: { id: user._id, name: user.name, email: user.email, role: user.role } }
    });
  } catch (err) {
    return res.status(400).json({ status: 'fail', message: 'Authentication process failed.' });
  }
};