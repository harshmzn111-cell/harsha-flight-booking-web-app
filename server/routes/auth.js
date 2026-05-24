
const express = require('express');
const router = express.Router();  

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/user');  

router.post('/register', async (req, res) => {
  console.log('Register request:', req.body);  
  const { name, email, password } = req.body;

  try {
    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ msg: 'User already exists' });

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = new User({ name, email, password: hashedPassword });
    await newUser.save();

    res.status(201).json({ msg: 'User registered successfully' });
  } catch (err) {
    res.status(500).json({ msg: 'Registration failed', error: err.message });
  }
});


router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ msg: 'Invalid credentials' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ msg: 'Invalid credentials' });

    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '1h' });

    res.json({ token, email });
  } catch (err) {
    res.status(500).json({ msg: 'Login failed', error: err.message });
  }
});

// Forgot Password Route
router.post('/forgot-password', async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ msg: 'Email is required' });
  }

  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ msg: 'Email not found in our system' });
    }

    // Check if JWT_SECRET is configured
    if (!process.env.JWT_SECRET) {
      console.error('JWT_SECRET not configured in environment');
      return res.status(500).json({ msg: 'Server configuration error. Please contact support.' });
    }

    // Generate reset token (valid for 15 minutes)
    const resetToken = require('jsonwebtoken').sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '15m' });

    // In production, send this token via email
    // For now, we'll store it temporarily in memory or return it in response
    console.log(`Password reset token for ${email}: ${resetToken}`);

    res.json({ 
      msg: 'Password reset link has been sent to your email!',
      resetToken  // In production, DON'T send token in response, send via email instead
    });
  } catch (err) {
    console.error('Forgot password error:', err.message);
    res.status(500).json({ msg: 'Request failed', error: err.message });
  }
});

// Reset Password Route
router.post('/reset-password', async (req, res) => {
  const { token, newPassword } = req.body;

  if (!token || !newPassword) {
    return res.status(400).json({ msg: 'Token and new password are required' });
  }

  if (newPassword.length < 6) {
    return res.status(400).json({ msg: 'Password must be at least 6 characters' });
  }

  try {
    // Check if JWT_SECRET is configured
    if (!process.env.JWT_SECRET) {
      console.error('JWT_SECRET not configured in environment');
      return res.status(500).json({ msg: 'Server configuration error. Please contact support.' });
    }

    // Verify the reset token
    const decoded = require('jsonwebtoken').verify(token, process.env.JWT_SECRET);
    
    // Find user and update password
    const user = await User.findById(decoded.userId);
    if (!user) return res.status(400).json({ msg: 'User not found' });

    // Hash new password
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    await user.save();

    console.log(`Password reset successful for user: ${user.email}`);
    res.json({ msg: 'Password has been reset successfully!' });
  } catch (err) {
    console.error('Reset password error:', err.message);
    if (err.name === 'TokenExpiredError') {
      return res.status(400).json({ msg: 'Reset link has expired. Please request a new one.' });
    }
    if (err.name === 'JsonWebTokenError') {
      return res.status(400).json({ msg: 'Invalid reset link.' });
    }
    res.status(400).json({ msg: 'Failed to reset password', error: err.message });
  }
});

module.exports = router;  // ✅ Export router correctly
