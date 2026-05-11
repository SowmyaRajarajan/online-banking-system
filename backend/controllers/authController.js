const User = require('../models/User');
const Account = require('../models/Account');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'secret', {
    expiresIn: '30d',
  });
};

const registerUser = async (req, res) => {
  const { name, email, phone, address, dob, password, pin } = req.body;

  try {
    const userExists = await User.findOne({ email });

    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    const hashedPin = await bcrypt.hash(pin, salt);

    const user = await User.create({
      name,
      email,
      phone,
      address,
      dob,
      password: hashedPassword,
      pin: hashedPin,
    });

    if (user) {
      // Create a default savings account for the user
      const accountNumber = Math.floor(1000000000 + Math.random() * 9000000000).toString();
      await Account.create({
        user: user._id,
        accountNumber,
        type: 'savings',
        balance: 1000 // Welcome bonus
      });

      res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
        token: generateToken(user._id),
      });
    } else {
      res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const loginUser = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    if (user.status === 'locked') {
      return res.status(403).json({ message: 'Account locked due to multiple failed attempts. Contact Admin.' });
    }

    if (await bcrypt.compare(password, user.password)) {
      // Reset failed attempts
      user.failedLoginAttempts = 0;
      await user.save();

      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
        token: generateToken(user._id),
      });
    } else {
      user.failedLoginAttempts += 1;
      if (user.failedLoginAttempts >= 3) {
        user.status = 'locked';
      }
      await user.save();
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password -pin');
    if (user) {
      res.json(user);
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { registerUser, loginUser, getUserProfile };
