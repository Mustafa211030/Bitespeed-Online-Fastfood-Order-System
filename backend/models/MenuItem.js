const mongoose = require('mongoose');

const CATEGORIES = [
  'Burgers & Sandwiches',
  'Fried Chicken & Meats',
  'Pizzas & Baked Items',
  'Fries, Sides & Snacks',
  'Asian-Inspired Fast Food',
  'Mexican / Tex-Mex',
  'Salads & Wraps',
  'Desserts',
  'Fast Food Drinks',
];

const customizationOptionSchema = new mongoose.Schema({
  name: { type: String, required: true },       // e.g., "Size"
  type: { type: String, enum: ['select', 'toggle', 'number'], default: 'select' },
  required: { type: Boolean, default: false },
  options: [{
    label: { type: String, required: true },    // e.g., "Large"
    priceModifier: { type: Number, default: 0 },
  }],
}, { _id: false });

const menuItemSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Item name is required'],
    trim: true,
    maxlength: [100, 'Name cannot exceed 100 characters'],
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    maxlength: [500, 'Description cannot exceed 500 characters'],
  },
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: [0, 'Price cannot be negative'],
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: { values: CATEGORIES, message: 'Invalid category' },
  },
  subCategory: {
    type: String,
    trim: true,
  },
  imageURL: {
    type: String,
    required: [true, 'Image URL is required'],
    default: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500',
  },
  customizationOptions: [customizationOptionSchema],
  isAvailable: {
    type: Boolean,
    default: true,
  },
  isFeatured: {
    type: Boolean,
    default: false,
  },
  isTrending: {
    type: Boolean,
    default: false,
  },
  tags: [{ type: String, trim: true }],
  calories: { type: Number },
  prepTime: { type: Number, default: 15 }, // in minutes
  ratings: {
    average: { type: Number, default: 0, min: 0, max: 5 },
    count: { type: Number, default: 0 },
  },
  reviews: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Review' }],
  orderCount: { type: Number, default: 0 },   // for trending
  discount: {
    percentage: { type: Number, default: 0, min: 0, max: 100 },
    validUntil: { type: Date },
  },
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

// Indexes for fast queries
menuItemSchema.index({ category: 1 });
menuItemSchema.index({ isAvailable: 1 });
menuItemSchema.index({ isTrending: 1 });
menuItemSchema.index({ isFeatured: 1 });
menuItemSchema.index({ 'ratings.average': -1 });
menuItemSchema.index({ orderCount: -1 });
menuItemSchema.index({ name: 'text', description: 'text', tags: 'text' }); // Full-text search

// Virtual: discounted price
menuItemSchema.virtual('discountedPrice').get(function () {
  if (this.discount?.percentage > 0 && (!this.discount.validUntil || this.discount.validUntil > new Date())) {
    return parseFloat((this.price * (1 - this.discount.percentage / 100)).toFixed(2));
  }
  return this.price;
});

module.exports = mongoose.model('MenuItem', menuItemSchema);
module.exports.CATEGORIES = CATEGORIES;
