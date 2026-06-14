const Order = require('../models/Order');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');
const { emitOrderUpdate } = require('../config/socket');

// POST /api/v1/payments/create-intent
exports.createPaymentIntent = catchAsync(async (req, res, next) => {
  const { orderId } = req.body;
  const order = await Order.findOne({ _id: orderId, customer: req.user._id, status: 'pending_payment' });
  if (!order) return next(new AppError('Order not found or already paid.', 404));

  // Simulated Stripe PaymentIntent (replace with real Stripe in production)
  const paymentIntentId = `pi_simulated_${Date.now()}_${Math.random().toString(36).slice(2)}`;
  const clientSecret = `${paymentIntentId}_secret_${Math.random().toString(36).slice(2)}`;

  order.paymentIntentId = paymentIntentId;
  await order.save();

  res.status(200).json({
    success: true,
    data: { clientSecret, paymentIntentId, amount: order.pricing.total },
  });
});

// POST /api/v1/payments/confirm
exports.confirmPayment = catchAsync(async (req, res, next) => {
  const { orderId, paymentIntentId } = req.body;
  const order = await Order.findOne({ _id: orderId, customer: req.user._id });
  if (!order) return next(new AppError('Order not found.', 404));

  if (order.paymentIntentId !== paymentIntentId) {
    order.status = 'payment_failed';
    order.paymentStatus = 'failed';
    await order.save();
    return next(new AppError('Payment verification failed.', 400));
  }

  order._previousStatus = order.status;
  order.paymentStatus = 'paid';
  order.status = 'placed';
  await order.save();

  const io = req.app.get('io');
  if (io) {
    emitOrderUpdate(io, order._id.toString(), req.user._id.toString(), 'placed', { orderNumber: order.orderNumber });
  }

  res.status(200).json({ success: true, message: 'Payment confirmed. Order placed!', data: { order } });
});

// POST /api/v1/payments/webhook  (Stripe webhook simulation)
exports.stripeWebhook = catchAsync(async (req, res) => {
  // In production, verify Stripe webhook signature here
  const { type, data } = req.body;

  if (type === 'payment_intent.succeeded') {
    const paymentIntentId = data.object.id;
    const order = await Order.findOne({ paymentIntentId });
    if (order && order.status === 'pending_payment') {
      order._previousStatus = order.status;
      order.status = 'placed';
      order.paymentStatus = 'paid';
      await order.save();
    }
  }

  if (type === 'payment_intent.payment_failed') {
    const paymentIntentId = data.object.id;
    const order = await Order.findOne({ paymentIntentId });
    if (order) {
      order.status = 'payment_failed';
      order.paymentStatus = 'failed';
      await order.save();
    }
  }

  res.status(200).json({ received: true });
});

// GET /api/v1/payments/validate-coupon
exports.validateCoupon = catchAsync(async (req, res, next) => {
  const Coupon = require('../models/Coupon');
  const { code, orderAmount } = req.query;
  if (!code) return next(new AppError('Coupon code is required.', 400));

  const coupon = await Coupon.findOne({ code: code.toUpperCase() });
  if (!coupon) return next(new AppError('Invalid coupon code.', 404));

  const validity = coupon.isValid(req.user._id, parseFloat(orderAmount) || 0);
  if (!validity.valid) return next(new AppError(validity.message, 400));

  const discount = coupon.calculateDiscount(parseFloat(orderAmount) || 0);
  res.status(200).json({ success: true, data: { discount, coupon: { code: coupon.code, description: coupon.description } } });
});
