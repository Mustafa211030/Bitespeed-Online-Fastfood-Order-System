const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');

// Verify JWT from httpOnly cookie
const verifyUser = catchAsync(async (req, res, next) => {
  // 1) Get token from cookie
  const token = req.cookies?.jwt;
  if (!token) {
    return next(new AppError('You are not logged in. Please log in to access this resource.', 401));
  }

  // 2) Verify token
  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return next(new AppError('Your session has expired. Please log in again.', 401));
    }
    return next(new AppError('Invalid token. Please log in again.', 401));
  }

  // 3) Check user still exists
  const currentUser = await User.findById(decoded.id).select('+password');
  if (!currentUser) {
    return next(new AppError('The user belonging to this token no longer exists.', 401));
  }

  // 4) Check if user is active
  if (!currentUser.isActive) {
    return next(new AppError('Your account has been deactivated. Please contact support.', 401));
  }

  // 5) Check if password changed after token was issued
  if (currentUser.changedPasswordAfter(decoded.iat)) {
    return next(new AppError('Your password was recently changed. Please log in again.', 401));
  }

  // Grant access
  req.user = currentUser;
  next();
});

// Admin-only access
const verifyAdmin = catchAsync(async (req, res, next) => {
  await new Promise((resolve, reject) => {
    const fakeNext = (err) => err ? reject(err) : resolve();
    verifyUser(req, res, fakeNext);
  });

  if (req.user.role !== 'admin') {
    return next(new AppError('You do not have permission to perform this action.', 403));
  }
  next();
});

// Optional auth (doesn't fail if no token)
const optionalAuth = async (req, res, next) => {
  const token = req.cookies?.jwt;
  if (token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await User.findById(decoded.id);
    } catch {
      // silently ignore
    }
  }
  next();
};

module.exports = { verifyUser, verifyAdmin, optionalAuth };
