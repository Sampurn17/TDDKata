const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const { asyncHandler } = require('../middleware/errorHandler');

const JWT_SECRET = process.env.JWT_SECRET;
const ADMIN_SECRET = process.env.ADMIN_SECRET;

const register = asyncHandler(async (req, res) => {
  const { name, email, password, role, adminCode } = req.body;

  if (!email) throw new AppError('Email is required', 400);
  if (!password) throw new AppError('Password is required', 400);

  if (role === 'admin') {
    if (!ADMIN_SECRET) {
      throw new AppError('Admin registration is not available', 403);
    }
    if (adminCode !== ADMIN_SECRET) {
      throw new AppError('Invalid admin code', 403);
    }
  }

  const existing = await User.findOne({ email });
  if (existing) {
    throw new AppError('Email already in use', 409);
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const user = await User.create({
    name,
    email,
    password: hashedPassword,
    ...(role ? { role } : {}),
  });

  res.status(201).json({
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
    token: jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, { expiresIn: '1d' }),
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email) throw new AppError('Email is required', 400);
  if (!password) throw new AppError('Password is required', 400);

  const user = await User.findOne({ email });
  if (!user || !(await bcrypt.compare(password, user.password))) {
    throw new AppError('Invalid credentials', 401);
  }

  const token = jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, { expiresIn: '1d' });
  res.json({ token });
});

const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id).populate('wishlist').select('-password');
  if (!user) throw new AppError('User not found', 404);
  res.json(user);
});

module.exports = { register, login, getMe };
