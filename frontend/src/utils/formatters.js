// ─── Currency ─────────────────────────────────────────────────────────────────
export const formatPrice = (amount, currency = 'USD') =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(amount ?? 0);

export const formatPriceShort = (amount) => `$${(amount ?? 0).toFixed(2)}`;

// ─── Date / Time ──────────────────────────────────────────────────────────────
export const formatDate = (dateStr) =>
  new Date(dateStr).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });

export const formatDateTime = (dateStr) =>
  new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });

export const formatTime = (dateStr) =>
  new Date(dateStr).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

export const timeAgo = (dateStr) => {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
};

// ─── Order Status ─────────────────────────────────────────────────────────────
export const STATUS_LABELS = {
  pending_payment:  'Pending Payment',
  payment_failed:   'Payment Failed',
  placed:           'Order Placed',
  preparing:        'Preparing',
  out_for_delivery: 'Out for Delivery',
  delivered:        'Delivered',
  cancelled:        'Cancelled',
};

export const STATUS_COLORS = {
  pending_payment:  { bg: 'bg-yellow-500/20', text: 'text-yellow-400', border: 'border-yellow-500/30' },
  payment_failed:   { bg: 'bg-red-500/20',    text: 'text-red-400',    border: 'border-red-500/30' },
  placed:           { bg: 'bg-blue-500/20',   text: 'text-blue-400',   border: 'border-blue-500/30' },
  preparing:        { bg: 'bg-orange-500/20', text: 'text-orange-400', border: 'border-orange-500/30' },
  out_for_delivery: { bg: 'bg-purple-500/20', text: 'text-purple-400', border: 'border-purple-500/30' },
  delivered:        { bg: 'bg-green-500/20',  text: 'text-green-400',  border: 'border-green-500/30' },
  cancelled:        { bg: 'bg-gray-500/20',   text: 'text-gray-400',   border: 'border-gray-500/30' },
};

export const getStatusBadgeClass = (status) => {
  const c = STATUS_COLORS[status] || { bg: 'bg-white/10', text: 'text-white/50', border: 'border-white/10' };
  return `badge ${c.bg} ${c.text} border ${c.border}`;
};

// ─── String helpers ───────────────────────────────────────────────────────────
export const capitalize = (str) =>
  str ? str.charAt(0).toUpperCase() + str.slice(1).toLowerCase() : '';

export const truncate = (str, len = 80) =>
  str && str.length > len ? `${str.slice(0, len)}…` : str;

export const slugify = (str) =>
  str?.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]/g, '') ?? '';

// ─── Cart helpers ─────────────────────────────────────────────────────────────
export const calcItemTotal = (item) => {
  const customExtra = Object.values(item.selectedCustomizations || {})
    .reduce((sum, opt) => sum + (opt?.priceModifier || 0), 0);
  return parseFloat(((item.price + customExtra) * item.quantity).toFixed(2));
};

export const calcCartTotals = (items, couponDiscount = 0) => {
  const TAX_RATE = 0.08;
  const DELIVERY_FEE = 3.99;
  const FREE_DELIVERY_THRESHOLD = 35;

  const subtotal = parseFloat(items.reduce((sum, i) => sum + calcItemTotal(i), 0).toFixed(2));
  const tax = parseFloat((subtotal * TAX_RATE).toFixed(2));
  const deliveryFee = subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
  const discount = Math.min(couponDiscount, subtotal);
  const total = parseFloat((subtotal + tax + deliveryFee - discount).toFixed(2));

  return { subtotal, tax, deliveryFee, discount, total };
};

// ─── Validation ───────────────────────────────────────────────────────────────
export const isValidEmail = (email) => /^\S+@\S+\.\S+$/.test(email);
export const isValidPhone = (phone) => /^\+?[\d\s\-()]{7,15}$/.test(phone);
export const isStrongPassword = (pw) => pw?.length >= 8;
