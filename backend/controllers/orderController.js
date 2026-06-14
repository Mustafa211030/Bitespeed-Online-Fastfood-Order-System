const Order = require('../models/Order');
const MenuItem = require('../models/MenuItem');
const Coupon = require('../models/Coupon');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');
const { emitOrderUpdate, emitNewOrder } = require('../config/socket');

const TAX_RATE = 0.08;
const DELIVERY_FEE = 3.99;
const FREE_DELIVERY_THRESHOLD = 35;

// POST /api/v1/orders
exports.createOrder = catchAsync(async (req, res, next) => {
  const { items, deliveryAddress, couponCode, paymentMethod, specialInstructions } = req.body;

  // Fetch and validate menu items
  const menuItemIds = items.map(i => i.menuItem);
  const menuItems = await MenuItem.find({ _id: { $in: menuItemIds }, isAvailable: true }).lean();
  if (menuItems.length !== menuItemIds.length) {
    return next(new AppError('One or more items are unavailable or do not exist.', 400));
  }

  const menuMap = Object.fromEntries(menuItems.map(m => [m._id.toString(), m]));

  // Build order items with pricing
  let subtotal = 0;
  const orderItems = items.map(item => {
    const menuItem = menuMap[item.menuItem];
    let itemPrice = menuItem.price;
    const customizations = (item.customizations || []).map(c => {
      const modifier = c.priceModifier || 0;
      itemPrice += modifier;
      return { name: c.name, selectedOption: c.selectedOption, priceModifier: modifier };
    });
    const itemTotal = parseFloat((itemPrice * item.quantity).toFixed(2));
    subtotal += itemTotal;
    return { menuItem: item.menuItem, name: menuItem.name, price: itemPrice, quantity: item.quantity, customizations, itemTotal };
  });

  subtotal = parseFloat(subtotal.toFixed(2));
  const deliveryFee = subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
  const tax = parseFloat((subtotal * TAX_RATE).toFixed(2));

  // Apply coupon
  let discount = 0;
  if (couponCode) {
    const coupon = await Coupon.findOne({ code: couponCode.toUpperCase() });
    if (!coupon) return next(new AppError('Invalid coupon code.', 400));
    const validity = coupon.isValid(req.user._id, subtotal);
    if (!validity.valid) return next(new AppError(validity.message, 400));
    discount = coupon.calculateDiscount(subtotal);
    coupon.usageCount += 1;
    coupon.usedBy.push(req.user._id);
    await coupon.save();
  }

  const total = parseFloat((subtotal + tax + deliveryFee - discount).toFixed(2));
  const estimatedDeliveryTime = new Date(Date.now() + 45 * 60 * 1000); // 45 min estimate

  const orderNumber = await Order.generateOrderNumber();
  const order = await Order.create({
    orderNumber,
    customer: req.user._id,
    items: orderItems,
    deliveryAddress,
    pricing: { subtotal, tax, deliveryFee, discount, total },
    couponCode: couponCode?.toUpperCase(),
    paymentMethod,
    specialInstructions,
    estimatedDeliveryTime,
    status: paymentMethod === 'cash_on_delivery' ? 'placed' : 'pending_payment',
    statusHistory: [{ status: paymentMethod === 'cash_on_delivery' ? 'placed' : 'pending_payment', timestamp: new Date() }],
  });

  // Increment order count for trending
  await MenuItem.updateMany({ _id: { $in: menuItemIds } }, { $inc: { orderCount: 1 } });

  const io = req.app.get('io');
  if (io) emitNewOrder(io, order);

  res.status(201).json({ success: true, message: 'Order placed!', data: { order } });
});

// GET /api/v1/orders/my
exports.getMyOrders = catchAsync(async (req, res) => {
  const { page = 1, limit = 10 } = req.query;
  const skip = (parseInt(page) - 1) * parseInt(limit);

  const [orders, total] = await Promise.all([
    Order.find({ customer: req.user._id }).sort('-createdAt').skip(skip).limit(parseInt(limit)).lean(),
    Order.countDocuments({ customer: req.user._id }),
  ]);

  res.status(200).json({ success: true, data: { orders, total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) } });
});

// GET /api/v1/orders/:id
exports.getOrder = catchAsync(async (req, res, next) => {
  const order = await Order.findOne({ _id: req.params.id, customer: req.user._id })
    .populate('items.menuItem', 'name imageURL category').lean();
  if (!order) return next(new AppError('Order not found.', 404));
  res.status(200).json({ success: true, data: { order } });
});

// POST /api/v1/orders/:id/reorder
exports.reorder = catchAsync(async (req, res, next) => {
  const original = await Order.findOne({ _id: req.params.id, customer: req.user._id }).lean();
  if (!original) return next(new AppError('Original order not found.', 404));

  req.body = {
    items: original.items.map(i => ({ menuItem: i.menuItem.toString(), quantity: i.quantity, customizations: i.customizations })),
    deliveryAddress: original.deliveryAddress,
    paymentMethod: original.paymentMethod,
    specialInstructions: original.specialInstructions,
  };

  // Delegate to createOrder
  await exports.createOrder(req, res, next);
});

// GET /api/v1/admin/orders  (admin)
exports.getAllOrders = catchAsync(async (req, res) => {
  const { status, page = 1, limit = 20, search } = req.query;
  const query = {};
  if (status) query.status = status;
  if (search) query.orderNumber = { $regex: search, $options: 'i' };

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const [orders, total] = await Promise.all([
    Order.find(query).sort('-createdAt').skip(skip).limit(parseInt(limit))
      .populate('customer', 'name email phone').lean(),
    Order.countDocuments(query),
  ]);

  res.status(200).json({ success: true, data: { orders, total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) } });
});

// PATCH /api/v1/admin/orders/:id/status  (admin)
exports.updateOrderStatus = catchAsync(async (req, res, next) => {
  const { status, note } = req.body;
  const order = await Order.findById(req.params.id).populate('customer', '_id name');
  if (!order) return next(new AppError('Order not found.', 404));

  order._previousStatus = order.status;
  order.status = status;
  if (note) order.statusHistory[order.statusHistory.length - 1].note = note;
  if (status === 'delivered') order.actualDeliveryTime = new Date();

  await order.save();

  const io = req.app.get('io');
  if (io) emitOrderUpdate(io, order._id.toString(), order.customer._id.toString(), status, { orderNumber: order.orderNumber, note });

  res.status(200).json({ success: true, message: 'Order status updated.', data: { order } });
});

// GET /api/v1/admin/orders/analytics  (admin)
exports.getAnalytics = catchAsync(async (req, res) => {
  const { period = '7d' } = req.query;
  const days = period === '30d' ? 30 : period === '90d' ? 90 : 7;
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

  const [revenue, topItems, statusBreakdown, hourlyData] = await Promise.all([
    // Daily revenue
    Order.aggregate([
      { $match: { createdAt: { $gte: since }, paymentStatus: 'paid' } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, revenue: { $sum: '$pricing.total' }, orders: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]),
    // Top selling items
    Order.aggregate([
      { $match: { createdAt: { $gte: since }, status: { $in: ['delivered', 'out_for_delivery'] } } },
      { $unwind: '$items' },
      { $group: { _id: '$items.menuItem', name: { $first: '$items.name' }, totalQty: { $sum: '$items.quantity' }, totalRevenue: { $sum: '$items.itemTotal' } } },
      { $sort: { totalQty: -1 } },
      { $limit: 10 },
    ]),
    // Status breakdown
    Order.aggregate([
      { $match: { createdAt: { $gte: since } } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    // Busy hours
    Order.aggregate([
      { $match: { createdAt: { $gte: since } } },
      { $group: { _id: { $hour: '$createdAt' }, orders: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]),
  ]);

  const totalRevenue = revenue.reduce((sum, d) => sum + d.revenue, 0);
  const totalOrders = revenue.reduce((sum, d) => sum + d.orders, 0);

  res.status(200).json({
    success: true,
    data: { revenue, topItems, statusBreakdown, hourlyData, summary: { totalRevenue, totalOrders, avgOrderValue: totalOrders ? totalRevenue / totalOrders : 0 } },
  });
});
