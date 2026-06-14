const mongoose = require('mongoose');

const ORDER_STATUSES = ['pending_payment', 'payment_failed', 'placed', 'preparing', 'out_for_delivery', 'delivered', 'cancelled'];

const orderItemSchema = new mongoose.Schema({
  menuItem: { type: mongoose.Schema.Types.ObjectId, ref: 'MenuItem', required: true },
  name: { type: String, required: true },
  price: { type: Number, required: true },
  quantity: { type: Number, required: true, min: 1 },
  customizations: [{
    name: String,
    selectedOption: String,
    priceModifier: { type: Number, default: 0 },
  }],
  itemTotal: { type: Number, required: true },
}, { _id: true });

const statusHistorySchema = new mongoose.Schema({
  status: { type: String, enum: ORDER_STATUSES },
  timestamp: { type: Date, default: Date.now },
  note: { type: String },
  updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { _id: false });

const orderSchema = new mongoose.Schema({
  orderNumber: {
    type: String,
    unique: true,
    required: true,
  },
  customer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  items: [orderItemSchema],
  deliveryAddress: {
    street: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    zipCode: { type: String, required: true },
    country: { type: String, default: 'US' },
    coordinates: { lat: Number, lng: Number },
  },
  status: {
    type: String,
    enum: ORDER_STATUSES,
    default: 'pending_payment',
  },
  statusHistory: [statusHistorySchema],
  pricing: {
    subtotal: { type: Number, required: true },
    tax: { type: Number, required: true },
    deliveryFee: { type: Number, required: true },
    discount: { type: Number, default: 0 },
    total: { type: Number, required: true },
  },
  couponCode: { type: String },
  paymentMethod: {
    type: String,
    enum: ['stripe', 'paypal', 'cash_on_delivery'],
    default: 'stripe',
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'failed', 'refunded'],
    default: 'pending',
  },
  paymentIntentId: { type: String },  // Stripe payment intent
  estimatedDeliveryTime: { type: Date },
  actualDeliveryTime: { type: Date },
  specialInstructions: { type: String, maxlength: 300 },
  rating: { type: Number, min: 1, max: 5 },
  review: { type: mongoose.Schema.Types.ObjectId, ref: 'Review' },
  isReordered: { type: Boolean, default: false },
  originalOrder: { type: mongoose.Schema.Types.ObjectId, ref: 'Order' },
}, {
  timestamps: true,
});

// Indexes
orderSchema.index({ customer: 1, createdAt: -1 });
orderSchema.index({ status: 1 });
orderSchema.index({ orderNumber: 1 }, { unique: true });
orderSchema.index({ createdAt: -1 });
orderSchema.index({ paymentStatus: 1 });

// State machine validation
orderSchema.pre('save', function (next) {
  const validTransitions = {
    pending_payment: ['placed', 'payment_failed'],
    payment_failed: ['pending_payment'],
    placed: ['preparing', 'cancelled'],
    preparing: ['out_for_delivery', 'cancelled'],
    out_for_delivery: ['delivered'],
    delivered: [],
    cancelled: [],
  };

  if (this.isModified('status') && !this.isNew) {
    const previousStatus = this._previousStatus;
    if (previousStatus && !validTransitions[previousStatus]?.includes(this.status)) {
      return next(new Error(`Invalid status transition from ${previousStatus} to ${this.status}`));
    }
  }

  // Push to status history on status change
  if (this.isModified('status')) {
    this.statusHistory.push({ status: this.status, timestamp: new Date() });
  }

  next();
});

// Generate order number
orderSchema.statics.generateOrderNumber = async function () {
  const today = new Date();
  const dateStr = today.toISOString().slice(0, 10).replace(/-/g, '');
  const count = await this.countDocuments({
    createdAt: { $gte: new Date(today.setHours(0, 0, 0, 0)) }
  });
  return `BS-${dateStr}-${String(count + 1).padStart(4, '0')}`;
};

module.exports = mongoose.model('Order', orderSchema);
module.exports.ORDER_STATUSES = ORDER_STATUSES;
