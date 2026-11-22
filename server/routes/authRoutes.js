import express from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Order from '../models/Order.js';
import { isDBReady } from '../config/db.js';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'sisodiya_farm_roses_secret_key_2026';

// In-memory fallback users storage if MongoDB is not connected
let memoryUsers = [];

// Helper to generate JWT token
const generateToken = (user) => {
  return jwt.sign(
    {
      id: user._id || user.id,
      phone: user.phone,
      accountType: user.accountType || 'retail',
      name: user.name,
    },
    JWT_SECRET,
    { expiresIn: '30d' }
  );
};

// Customer Auth Middleware
export const customerAuth = async (req, res, next) => {
  let token = null;
  const authHeader = req.headers.authorization;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Access denied. Please log in to your Sisodiya Farm account.',
    });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Session expired or invalid token. Please log in again.',
    });
  }
};

/**
 * @route   POST /api/auth/register
 * @desc    Register a new Retail or Wholesale customer
 */
router.post('/register', async (req, res) => {
  try {
    const {
      name,
      phone,
      email,
      password,
      accountType = 'retail',
      businessName = '',
      savedAddress = {},
    } = req.body;

    if (!name || !phone || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, phone number, and password are required.',
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters.',
      });
    }

    const cleanPhone = phone.replace(/[^0-9]/g, '');
    if (cleanPhone.length < 10) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid 10-digit mobile number.',
      });
    }

    if (isDBReady()) {
      // Check existing user by phone
      const existingUser = await User.findOne({
        $or: [
          { phone: cleanPhone },
          ...(email ? [{ email: email.toLowerCase() }] : []),
        ],
      });

      if (existingUser) {
        return res.status(409).json({
          success: false,
          message: 'An account with this phone number or email already exists. Please log in.',
        });
      }

      // Hash password
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      const user = await User.create({
        name,
        phone: cleanPhone,
        email: email ? email.toLowerCase() : '',
        password: hashedPassword,
        accountType: accountType === 'wholesale' ? 'wholesale' : 'retail',
        businessName: businessName || '',
        savedAddress: {
          street: savedAddress.street || '',
          city: savedAddress.city || 'Dungarpur',
          pincode: savedAddress.pincode || '314001',
        },
      });

      const token = generateToken(user);

      return res.status(201).json({
        success: true,
        message: `Welcome to Sisodiya Farm Roses, ${user.name}!`,
        token,
        user: {
          id: user._id,
          name: user.name,
          phone: user.phone,
          email: user.email,
          accountType: user.accountType,
          businessName: user.businessName,
          savedAddress: user.savedAddress,
        },
      });
    } else {
      // Memory fallback
      const exists = memoryUsers.find((u) => u.phone === cleanPhone);
      if (exists) {
        return res.status(409).json({
          success: false,
          message: 'Account with this phone already exists.',
        });
      }

      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      const memUser = {
        _id: `user_${Date.now()}`,
        id: `user_${Date.now()}`,
        name,
        phone: cleanPhone,
        email: email ? email.toLowerCase() : '',
        password: hashedPassword,
        accountType: accountType === 'wholesale' ? 'wholesale' : 'retail',
        businessName: businessName || '',
        savedAddress: {
          street: savedAddress.street || '',
          city: savedAddress.city || 'Dungarpur',
          pincode: savedAddress.pincode || '314001',
        },
        createdAt: new Date(),
      };
      memoryUsers.push(memUser);

      const token = generateToken(memUser);

      return res.status(201).json({
        success: true,
        message: `Welcome to Sisodiya Farm Roses, ${memUser.name}!`,
        token,
        user: {
          id: memUser._id,
          name: memUser.name,
          phone: memUser.phone,
          email: memUser.email,
          accountType: memUser.accountType,
          businessName: memUser.businessName,
          savedAddress: memUser.savedAddress,
        },
      });
    }
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * @route   POST /api/auth/login
 * @desc    Log in using phone or email + password
 */
router.post('/login', async (req, res) => {
  try {
    const { identifier, phone, email, password } = req.body;
    const loginId = identifier || phone || email;

    if (!loginId || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide your registered phone number (or email) and password.',
      });
    }

    const cleanPhone = loginId.replace(/[^0-9]/g, '');

    if (isDBReady()) {
      // Search by phone or email
      const query = {
        $or: [
          ...(cleanPhone.length >= 10 ? [{ phone: cleanPhone }] : []),
          { email: loginId.toLowerCase() },
          { phone: loginId },
        ],
      };

      const user = await User.findOne(query);
      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'No account found with this phone number or email.',
        });
      }

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(401).json({
          success: false,
          message: 'Incorrect password. Please try again.',
        });
      }

      const token = generateToken(user);

      return res.json({
        success: true,
        message: `Welcome back, ${user.name}!`,
        token,
        user: {
          id: user._id,
          name: user.name,
          phone: user.phone,
          email: user.email,
          accountType: user.accountType,
          businessName: user.businessName,
          savedAddress: user.savedAddress,
        },
      });
    } else {
      const user = memoryUsers.find(
        (u) =>
          u.phone === cleanPhone ||
          u.phone === loginId ||
          u.email === loginId.toLowerCase()
      );

      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'No account found with this phone number.',
        });
      }

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(401).json({
          success: false,
          message: 'Incorrect password.',
        });
      }

      const token = generateToken(user);

      return res.json({
        success: true,
        message: `Welcome back, ${user.name}!`,
        token,
        user: {
          id: user._id,
          name: user.name,
          phone: user.phone,
          email: user.email,
          accountType: user.accountType,
          businessName: user.businessName,
          savedAddress: user.savedAddress,
        },
      });
    }
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * @route   GET /api/auth/me
 * @desc    Get logged in customer profile
 */
router.get('/me', customerAuth, async (req, res) => {
  try {
    if (isDBReady()) {
      const user = await User.findById(req.user.id).select('-password');
      if (!user) {
        return res.status(404).json({ success: false, message: 'User not found' });
      }
      return res.json({ success: true, user });
    } else {
      const user = memoryUsers.find((u) => u._id === req.user.id);
      if (!user) {
        return res.status(404).json({ success: false, message: 'User not found' });
      }
      const { password, ...safeUser } = user;
      return res.json({ success: true, user: safeUser });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * @route   GET /api/auth/my-orders
 * @desc    Get all orders placed by the logged-in customer (by userId or phone)
 */
router.get('/my-orders', customerAuth, async (req, res) => {
  try {
    const userId = req.user.id;
    const userPhone = req.user.phone;

    if (isDBReady()) {
      const query = {
        $or: [
          ...(userId ? [{ userId }] : []),
          ...(userPhone ? [{ phone: userPhone }] : []),
        ],
      };

      const orders = await Order.find(query).sort({ createdAt: -1 });

      return res.json({
        success: true,
        count: orders.length,
        orders,
      });
    } else {
      // Memory fallback from orderRoutes memoryOrders or query
      return res.json({
        success: true,
        count: 0,
        orders: [],
      });
    }
  } catch (error) {
    console.error('Fetch my-orders error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * @route   PUT /api/auth/saved-address
 * @desc    Update customer saved delivery address
 */
router.put('/saved-address', customerAuth, async (req, res) => {
  try {
    const { street, city, pincode, businessName } = req.body;

    if (isDBReady()) {
      const user = await User.findById(req.user.id);
      if (!user) return res.status(404).json({ success: false, message: 'User not found' });

      if (street !== undefined) user.savedAddress.street = street;
      if (city !== undefined) user.savedAddress.city = city;
      if (pincode !== undefined) user.savedAddress.pincode = pincode;
      if (businessName !== undefined) user.businessName = businessName;

      await user.save();
      return res.json({ success: true, message: 'Saved details updated!', user });
    } else {
      const user = memoryUsers.find((u) => u._id === req.user.id);
      if (user) {
        user.savedAddress = { street, city, pincode };
        if (businessName) user.businessName = businessName;
      }
      return res.json({ success: true, message: 'Saved details updated!', user });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
