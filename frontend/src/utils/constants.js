// ─── Menu Categories ──────────────────────────────────────────────────────────
export const CATEGORIES = [
  { id: 1, label: 'Burgers & Sandwiches',    emoji: '🍔', slug: 'burgers-sandwiches' },
  { id: 2, label: 'Fried Chicken & Meats',   emoji: '🍗', slug: 'fried-chicken-meats' },
  { id: 3, label: 'Pizzas & Baked Items',    emoji: '🍕', slug: 'pizzas-baked-items' },
  { id: 4, label: 'Fries, Sides & Snacks',   emoji: '🍟', slug: 'fries-sides-snacks' },
  { id: 5, label: 'Asian-Inspired Fast Food',emoji: '🍜', slug: 'asian-inspired' },
  { id: 6, label: 'Mexican / Tex-Mex',       emoji: '🌮', slug: 'mexican-tex-mex' },
  { id: 7, label: 'Salads & Wraps',          emoji: '🥗', slug: 'salads-wraps' },
  { id: 8, label: 'Desserts',                emoji: '🍰', slug: 'desserts' },
  { id: 9, label: 'Fast Food Drinks',        emoji: '🧋', slug: 'drinks' },
];

// ─── Order ────────────────────────────────────────────────────────────────────
export const ORDER_STATUS_FLOW = [
  'pending_payment',
  'placed',
  'preparing',
  'out_for_delivery',
  'delivered',
];

export const PAYMENT_METHODS = [
  { id: 'stripe',            label: 'Credit / Debit Card',  icon: '💳' },
  { id: 'paypal',            label: 'PayPal',               icon: '🅿️' },
  { id: 'cash_on_delivery',  label: 'Cash on Delivery',     icon: '💵' },
];

// ─── Pricing ──────────────────────────────────────────────────────────────────
export const TAX_RATE              = 0.08;   // 8 %
export const DELIVERY_FEE          = 3.99;
export const FREE_DELIVERY_THRESHOLD = 35;

// ─── Pagination ───────────────────────────────────────────────────────────────
export const DEFAULT_PAGE_SIZE     = 12;
export const ADMIN_PAGE_SIZE       = 20;

// ─── Sort options ─────────────────────────────────────────────────────────────
export const SORT_OPTIONS = [
  { value: '-orderCount',      label: 'Most Popular' },
  { value: '-ratings.average', label: 'Top Rated' },
  { value: 'price',            label: 'Price: Low → High' },
  { value: '-price',           label: 'Price: High → Low' },
  { value: '-createdAt',       label: 'Newest First' },
];

// ─── Promo banners ────────────────────────────────────────────────────────────
export const PROMO_BANNERS = [
  {
    id: 1,
    headline: 'Get 20% Off Your First Order!',
    sub: 'Use code WELCOME20 at checkout',
    code: 'WELCOME20',
    gradient: 'from-brand-600 to-orange-500',
    badge: 'Limited Time 🔥',
  },
  {
    id: 2,
    headline: '$5 Off Orders Over $30',
    sub: 'Use code SAVE5 at checkout',
    code: 'SAVE5',
    gradient: 'from-purple-600 to-pink-500',
    badge: 'Exclusive Deal 💜',
  },
  {
    id: 3,
    headline: 'Free Delivery — Any Order!',
    sub: 'Use code FREESHIP at checkout',
    code: 'FREESHIP',
    gradient: 'from-emerald-600 to-teal-500',
    badge: 'This Week Only 🚀',
  },
];

// ─── Social links ─────────────────────────────────────────────────────────────
export const SOCIAL_LINKS = {
  instagram: 'https://instagram.com',
  twitter:   'https://twitter.com',
  facebook:  'https://facebook.com',
};

// ─── App meta ─────────────────────────────────────────────────────────────────
export const APP_NAME    = 'BiteSpeed';
export const APP_TAGLINE = 'Lightning-fast food delivery';
export const APP_EMAIL   = 'hello@bitespeed.com';
export const APP_PHONE   = '+1 (555) 123-4567';
