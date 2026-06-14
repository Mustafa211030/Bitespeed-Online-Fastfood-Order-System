const Review = require('../models/Review');
const Order = require('../models/Order');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');

// POST /api/v1/reviews
exports.createReview = catchAsync(async (req, res, next) => {
  const { menuItem, order, rating, title, comment } = req.body;

  // Verify purchase if order id given
  let isVerifiedPurchase = false;
  if (order) {
    const orderDoc = await Order.findOne({ _id: order, customer: req.user._id, status: 'delivered' });
    if (!orderDoc) return next(new AppError('You can only review delivered orders.', 403));
    isVerifiedPurchase = true;
  }

  const review = await Review.create({ user: req.user._id, menuItem, order, rating, title, comment, isVerifiedPurchase });
  res.status(201).json({ success: true, message: 'Review submitted.', data: { review } });
});

// GET /api/v1/reviews/item/:menuItemId
exports.getItemReviews = catchAsync(async (req, res) => {
  const { page = 1, limit = 10 } = req.query;
  const skip = (parseInt(page) - 1) * parseInt(limit);

  const [reviews, total] = await Promise.all([
    Review.find({ menuItem: req.params.menuItemId, isVisible: true })
      .sort('-createdAt').skip(skip).limit(parseInt(limit))
      .populate('user', 'name avatar').lean(),
    Review.countDocuments({ menuItem: req.params.menuItemId, isVisible: true }),
  ]);

  res.status(200).json({ success: true, data: { reviews, total } });
});

// GET /api/v1/admin/reviews  (admin)
exports.getAllReviews = catchAsync(async (req, res) => {
  const { page = 1, limit = 20 } = req.query;
  const skip = (parseInt(page) - 1) * parseInt(limit);

  const [reviews, total] = await Promise.all([
    Review.find().sort('-createdAt').skip(skip).limit(parseInt(limit))
      .populate('user', 'name email').populate('menuItem', 'name').lean(),
    Review.countDocuments(),
  ]);
  res.status(200).json({ success: true, data: { reviews, total } });
});

// PATCH /api/v1/admin/reviews/:id/reply  (admin)
exports.replyToReview = catchAsync(async (req, res, next) => {
  const review = await Review.findById(req.params.id);
  if (!review) return next(new AppError('Review not found.', 404));
  review.adminReply = { text: req.body.text, repliedAt: new Date(), repliedBy: req.user._id };
  await review.save();
  res.status(200).json({ success: true, message: 'Reply sent.', data: { review } });
});

// PATCH /api/v1/admin/reviews/:id/visibility  (admin)
exports.toggleReviewVisibility = catchAsync(async (req, res, next) => {
  const review = await Review.findById(req.params.id);
  if (!review) return next(new AppError('Review not found.', 404));
  review.isVisible = !review.isVisible;
  await review.save();
  res.status(200).json({ success: true, message: `Review ${review.isVisible ? 'shown' : 'hidden'}.`, data: { review } });
});
