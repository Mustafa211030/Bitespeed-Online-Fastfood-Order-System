const MenuItem = require('../models/MenuItem');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');
const { menuCache } = require('../config/database');

const isCacheValid = () => menuCache.data && menuCache.timestamp && (Date.now() - menuCache.timestamp < menuCache.TTL);

// GET /api/v1/menu
exports.getAllMenu = catchAsync(async (req, res) => {
  const { category, search, page = 1, limit = 20, sort = '-orderCount', available } = req.query;
  const query = {};

  if (category) query.category = category;
  if (available !== undefined) query.isAvailable = available === 'true';
  else query.isAvailable = true;

  if (search) {
    query.$text = { $search: search };
  }

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const [items, total] = await Promise.all([
    MenuItem.find(query).sort(sort).skip(skip).limit(parseInt(limit)).lean(),
    MenuItem.countDocuments(query),
  ]);

  res.status(200).json({
    success: true,
    data: { items, total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) },
  });
});

// GET /api/v1/menu/catalog  (cached full menu grouped by category)
exports.getCatalog = catchAsync(async (req, res) => {
  if (isCacheValid()) {
    return res.status(200).json({ success: true, data: menuCache.data, cached: true });
  }

  const items = await MenuItem.find({ isAvailable: true }).lean();
  const grouped = items.reduce((acc, item) => {
    if (!acc[item.category]) acc[item.category] = [];
    acc[item.category].push(item);
    return acc;
  }, {});

  menuCache.data = grouped;
  menuCache.timestamp = Date.now();

  res.status(200).json({ success: true, data: grouped });
});

// GET /api/v1/menu/trending
exports.getTrending = catchAsync(async (req, res) => {
  const items = await MenuItem.find({ isAvailable: true, isTrending: true }).sort('-orderCount').limit(10).lean();
  res.status(200).json({ success: true, data: { items } });
});

// GET /api/v1/menu/featured
exports.getFeatured = catchAsync(async (req, res) => {
  const items = await MenuItem.find({ isAvailable: true, isFeatured: true }).limit(8).lean();
  res.status(200).json({ success: true, data: { items } });
});

// GET /api/v1/menu/search?q=
exports.searchMenu = catchAsync(async (req, res) => {
  const { q } = req.query;
  if (!q || q.trim().length < 2) return res.status(200).json({ success: true, data: { items: [] } });

  const items = await MenuItem.find({
    isAvailable: true,
    $or: [
      { $text: { $search: q } },
      { name: { $regex: q, $options: 'i' } },
      { tags: { $regex: q, $options: 'i' } },
    ],
  }).limit(10).lean();

  res.status(200).json({ success: true, data: { items } });
});

// GET /api/v1/menu/:id
exports.getMenuItem = catchAsync(async (req, res, next) => {
  const item = await MenuItem.findById(req.params.id).populate({ path: 'reviews', populate: { path: 'user', select: 'name avatar' } }).lean();
  if (!item) return next(new AppError('Menu item not found.', 404));
  res.status(200).json({ success: true, data: { item } });
});

// POST /api/v1/admin/menu  (admin)
exports.createMenuItem = catchAsync(async (req, res) => {
  const item = await MenuItem.create(req.body);
  menuCache.data = null; // invalidate cache
  res.status(201).json({ success: true, message: 'Menu item created.', data: { item } });
});

// PUT /api/v1/admin/menu/:id  (admin)
exports.updateMenuItem = catchAsync(async (req, res, next) => {
  const item = await MenuItem.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!item) return next(new AppError('Menu item not found.', 404));
  menuCache.data = null;
  res.status(200).json({ success: true, message: 'Menu item updated.', data: { item } });
});

// DELETE /api/v1/admin/menu/:id  (admin)
exports.deleteMenuItem = catchAsync(async (req, res, next) => {
  const item = await MenuItem.findByIdAndDelete(req.params.id);
  if (!item) return next(new AppError('Menu item not found.', 404));
  menuCache.data = null;
  res.status(200).json({ success: true, message: 'Menu item deleted.' });
});

// PATCH /api/v1/admin/menu/:id/toggle  (admin)
exports.toggleAvailability = catchAsync(async (req, res, next) => {
  const item = await MenuItem.findById(req.params.id);
  if (!item) return next(new AppError('Menu item not found.', 404));
  item.isAvailable = !item.isAvailable;
  await item.save();
  menuCache.data = null;
  res.status(200).json({ success: true, message: `Item ${item.isAvailable ? 'enabled' : 'disabled'}.`, data: { item } });
});
