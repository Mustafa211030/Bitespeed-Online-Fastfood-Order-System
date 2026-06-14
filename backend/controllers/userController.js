const User = require('../models/User');
const Order = require('../models/Order');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');

// PATCH /api/v1/users/profile
exports.updateProfile = catchAsync(async (req, res) => {
  const { name, phone, avatar } = req.body;
  const user = await User.findByIdAndUpdate(req.user._id, { name, phone, avatar }, { new: true, runValidators: true });
  res.status(200).json({ success: true, message: 'Profile updated.', data: { user } });
});

// POST /api/v1/users/addresses
exports.addAddress = catchAsync(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (req.body.isDefault) {
    user.addresses.forEach(a => { a.isDefault = false; });
  }
  user.addresses.push(req.body);
  await user.save();
  res.status(201).json({ success: true, message: 'Address added.', data: { addresses: user.addresses } });
});

// DELETE /api/v1/users/addresses/:addressId
exports.deleteAddress = catchAsync(async (req, res, next) => {
  const user = await User.findById(req.user._id);
  const idx = user.addresses.findIndex(a => a._id.toString() === req.params.addressId);
  if (idx === -1) return next(new AppError('Address not found.', 404));
  user.addresses.splice(idx, 1);
  await user.save();
  res.status(200).json({ success: true, message: 'Address removed.', data: { addresses: user.addresses } });
});

// POST /api/v1/users/favorites/:itemId
exports.toggleFavorite = catchAsync(async (req, res) => {
  const user = await User.findById(req.user._id);
  const itemId = req.params.itemId;
  const idx = user.favoriteItems.findIndex(id => id.toString() === itemId);
  if (idx === -1) {
    user.favoriteItems.push(itemId);
  } else {
    user.favoriteItems.splice(idx, 1);
  }
  await user.save();
  res.status(200).json({ success: true, data: { favoriteItems: user.favoriteItems } });
});

// GET /api/v1/admin/users  (admin)
exports.getAllUsers = catchAsync(async (req, res) => {
  const { page = 1, limit = 20, search } = req.query;
  const query = { role: 'customer' };
  if (search) query.$or = [{ name: { $regex: search, $options: 'i' } }, { email: { $regex: search, $options: 'i' } }];

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const [users, total] = await Promise.all([
    User.find(query).sort('-createdAt').skip(skip).limit(parseInt(limit)).lean(),
    User.countDocuments(query),
  ]);
  res.status(200).json({ success: true, data: { users, total } });
});

// PATCH /api/v1/admin/users/:id/status  (admin)
exports.toggleUserStatus = catchAsync(async (req, res, next) => {
  const user = await User.findById(req.params.id);
  if (!user) return next(new AppError('User not found.', 404));
  if (user.role === 'admin') return next(new AppError('Cannot deactivate admin accounts.', 403));
  user.isActive = !user.isActive;
  await user.save();
  res.status(200).json({ success: true, message: `User ${user.isActive ? 'activated' : 'deactivated'}.`, data: { user } });
});
