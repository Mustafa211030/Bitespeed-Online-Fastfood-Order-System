const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  menuItem: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'MenuItem',
  },
  order: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order',
  },
  rating: {
    type: Number,
    required: [true, 'Rating is required'],
    min: [1, 'Rating must be at least 1'],
    max: [5, 'Rating cannot exceed 5'],
  },
  title: {
    type: String,
    trim: true,
    maxlength: [100, 'Title cannot exceed 100 characters'],
  },
  comment: {
    type: String,
    trim: true,
    maxlength: [1000, 'Comment cannot exceed 1000 characters'],
  },
  adminReply: {
    text: { type: String, maxlength: 500 },
    repliedAt: { type: Date },
    repliedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  images: [{ type: String }],
  isVerifiedPurchase: { type: Boolean, default: false },
  helpful: { type: Number, default: 0 },
  isVisible: { type: Boolean, default: true },
}, {
  timestamps: true,
});

// Indexes
reviewSchema.index({ menuItem: 1, createdAt: -1 });
reviewSchema.index({ user: 1 });
reviewSchema.index({ rating: -1 });

// Update menu item ratings after review save
reviewSchema.post('save', async function () {
  if (this.menuItem) {
    const MenuItem = mongoose.model('MenuItem');
    const stats = await mongoose.model('Review').aggregate([
      { $match: { menuItem: this.menuItem, isVisible: true } },
      { $group: { _id: '$menuItem', avgRating: { $avg: '$rating' }, count: { $sum: 1 } } },
    ]);
    if (stats.length > 0) {
      await MenuItem.findByIdAndUpdate(this.menuItem, {
        'ratings.average': Math.round(stats[0].avgRating * 10) / 10,
        'ratings.count': stats[0].count,
      });
    }
  }
});

// Prevent duplicate reviews
reviewSchema.index({ user: 1, menuItem: 1 }, { unique: true, sparse: true });

module.exports = mongoose.model('Review', reviewSchema);
