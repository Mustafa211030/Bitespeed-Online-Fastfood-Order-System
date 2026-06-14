const User = require('../models/User');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');
const { createSendToken, clearTokenCookie } = require('../utils/jwtUtils');

// POST /api/v1/auth/register
exports.register = catchAsync(async (req, res, next) => {
  const { name, email, password, phone } = req.body;

  const existing = await User.findOne({ email }).lean();
  if (existing) return next(new AppError('Email already registered. Please log in.', 409));

  const user = await User.create({ name, email, password, phone });
  createSendToken(user, 201, res, 'Account created successfully!');
});

// POST /api/v1/auth/login
exports.login = catchAsync(async (req, res, next) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    return next(new AppError('Invalid email or password.', 401));
  }
  if (!user.isActive) {
    return next(new AppError('Your account has been deactivated.', 401));
  }

  user.lastLogin = new Date();
  await user.save({ validateBeforeSave: false });

  createSendToken(user, 200, res, 'Logged in successfully!');
});

// POST /api/v1/auth/logout
exports.logout = (req, res) => {
  clearTokenCookie(res);
  res.status(200).json({ success: true, message: 'Logged out successfully.' });
};

// GET /api/v1/auth/me
exports.getMe = catchAsync(async (req, res) => {
  const user = await User.findById(req.user._id).populate('favoriteItems', 'name price imageURL');
  res.status(200).json({ success: true, data: { user } });
});

// PATCH /api/v1/auth/update-password
exports.updatePassword = catchAsync(async (req, res, next) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) {
    return next(new AppError('Please provide current and new password.', 400));
  }

  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.comparePassword(currentPassword))) {
    return next(new AppError('Current password is incorrect.', 401));
  }

  user.password = newPassword;
  await user.save();
  createSendToken(user, 200, res, 'Password updated successfully!');
});
