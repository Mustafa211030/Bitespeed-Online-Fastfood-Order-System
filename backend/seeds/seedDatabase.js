require('dotenv').config({ path: '../.env.example' });
const mongoose = require('mongoose');
const MenuItem = require('../models/MenuItem');
const User = require('../models/User');
const Coupon = require('../models/Coupon');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/bitespeed';

const menuItems = [
  // ─── 1. Burgers & Sandwiches ───────────────────────────────────────────────
  {
    name: 'Classic Smash Burger',
    description: 'Double smashed beef patty with American cheese, caramelised onions, pickles, and our secret BiteSpeed sauce.',
    price: 10.99,
    category: 'Burgers & Sandwiches',
    subCategory: 'Beef Burger',
    imageURL: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600',
    isTrending: true, isFeatured: true, prepTime: 12, calories: 650,
    tags: ['bestseller', 'beef', 'smash'],
    customizationOptions: [
      { name: 'Size', type: 'select', required: true, options: [{ label: 'Regular', priceModifier: 0 }, { label: 'Double', priceModifier: 2.5 }] },
      { name: 'Extra Cheese', type: 'toggle', options: [{ label: 'Add', priceModifier: 0.75 }] },
    ],
  },
  {
    name: 'Crispy Chicken Burger',
    description: 'Southern-fried chicken breast with coleslaw, jalapeños, and honey-mustard aioli on a brioche bun.',
    price: 9.99,
    category: 'Burgers & Sandwiches',
    subCategory: 'Chicken Burger',
    imageURL: 'https://images.unsplash.com/photo-1606755962773-d324e9a13086?w=600',
    isTrending: true, prepTime: 14, calories: 580,
    tags: ['chicken', 'crispy', 'spicy'],
    customizationOptions: [
      { name: 'Spice Level', type: 'select', required: false, options: [{ label: 'Mild', priceModifier: 0 }, { label: 'Hot', priceModifier: 0 }, { label: 'Extra Hot', priceModifier: 0 }] },
    ],
  },
  {
    name: 'Shawarma Wrap',
    description: 'Slow-roasted chicken or beef shawarma wrapped in warm flatbread with garlic sauce and fresh veggies.',
    price: 8.49,
    category: 'Burgers & Sandwiches',
    subCategory: 'Shawarma / Gyro / Kebab Wrap',
    imageURL: 'https://images.unsplash.com/photo-1529006557810-274b9b2fc783?w=600',
    prepTime: 10, calories: 520,
    tags: ['wrap', 'shawarma', 'halal'],
    customizationOptions: [
      { name: 'Protein', type: 'select', required: true, options: [{ label: 'Chicken', priceModifier: 0 }, { label: 'Beef', priceModifier: 1.0 }] },
    ],
  },
  {
    name: 'Veggie Bean Burger',
    description: 'Hearty black bean patty with avocado, tomato, lettuce, and chipotle mayo on a whole-grain bun.',
    price: 8.99,
    category: 'Burgers & Sandwiches',
    subCategory: 'Veggie Burger',
    imageURL: 'https://images.unsplash.com/photo-1520072959219-c595dc870360?w=600',
    prepTime: 10, calories: 450,
    tags: ['vegetarian', 'vegan-option', 'healthy'],
  },

  // ─── 2. Fried Chicken & Meats ──────────────────────────────────────────────
  {
    name: 'Bucket of Wings (10 pcs)',
    description: 'Juicy chicken wings tossed in your choice of Buffalo, BBQ, or Garlic Parmesan sauce.',
    price: 14.99,
    category: 'Fried Chicken & Meats',
    subCategory: 'Chicken Wings',
    imageURL: 'https://images.unsplash.com/photo-1527477396000-e27163b481c2?w=600',
    isTrending: true, isFeatured: true, prepTime: 18, calories: 780,
    tags: ['wings', 'party', 'shareable'],
    customizationOptions: [
      { name: 'Sauce', type: 'select', required: true, options: [{ label: 'Buffalo', priceModifier: 0 }, { label: 'BBQ', priceModifier: 0 }, { label: 'Garlic Parmesan', priceModifier: 0 }, { label: 'Honey Sriracha', priceModifier: 0 }] },
    ],
  },
  {
    name: 'Chicken Tenders (5 pcs)',
    description: 'Hand-breaded chicken tenders, golden-fried and served with dipping sauce of your choice.',
    price: 10.49,
    category: 'Fried Chicken & Meats',
    subCategory: 'Chicken Tenders',
    imageURL: 'https://images.unsplash.com/photo-1562802378-063ec186a863?w=600',
    prepTime: 15, calories: 540,
    tags: ['tenders', 'crispy', 'kids'],
    customizationOptions: [
      { name: 'Dipping Sauce', type: 'select', required: false, options: [{ label: 'Ranch', priceModifier: 0 }, { label: 'Honey Mustard', priceModifier: 0 }, { label: 'BBQ', priceModifier: 0 }] },
    ],
  },
  {
    name: 'Fried Fish & Chips',
    description: 'Beer-battered cod fillet with thick-cut fries, tartar sauce, and a wedge of lemon.',
    price: 11.99,
    category: 'Fried Chicken & Meats',
    subCategory: 'Fried Fish',
    imageURL: 'https://images.unsplash.com/photo-1544982503-9f984c14501a?w=600',
    prepTime: 16, calories: 720,
    tags: ['fish', 'british', 'classic'],
  },

  // ─── 3. Pizzas & Baked Items ───────────────────────────────────────────────
  {
    name: 'Margherita Pizza (10")',
    description: 'San Marzano tomato base, fresh mozzarella, basil, and a drizzle of extra-virgin olive oil.',
    price: 12.99,
    category: 'Pizzas & Baked Items',
    subCategory: 'Personal Pizza',
    imageURL: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=600',
    isFeatured: true, prepTime: 20, calories: 680,
    tags: ['pizza', 'vegetarian', 'classic'],
    customizationOptions: [
      { name: 'Size', type: 'select', required: true, options: [{ label: '10"', priceModifier: 0 }, { label: '12"', priceModifier: 3 }, { label: '14"', priceModifier: 5 }] },
      { name: 'Extra Cheese', type: 'toggle', options: [{ label: 'Add', priceModifier: 1.5 }] },
    ],
  },
  {
    name: 'Pepperoni Feast Pizza',
    description: 'Loaded with double pepperoni, mozzarella, and a zesty tomato sauce on our signature hand-tossed crust.',
    price: 14.99,
    category: 'Pizzas & Baked Items',
    subCategory: 'Personal Pizza',
    imageURL: 'https://images.unsplash.com/photo-1628840042765-356cda07504e?w=600',
    isTrending: true, prepTime: 22, calories: 850,
    tags: ['pizza', 'pepperoni', 'meaty'],
  },
  {
    name: 'Cheesy Garlic Bread',
    description: 'Toasted sourdough loaded with garlic butter, mozzarella, and herbs. Perfect side or starter.',
    price: 4.99,
    category: 'Pizzas & Baked Items',
    subCategory: 'Garlic Bread',
    imageURL: 'https://images.unsplash.com/photo-1619977396839-8d8f97e87e4e?w=600',
    prepTime: 8, calories: 320,
    tags: ['side', 'bread', 'garlic'],
  },

  // ─── 4. Fries, Sides & Snacks ─────────────────────────────────────────────
  {
    name: 'Loaded Cheese Fries',
    description: 'Crispy waffle fries smothered in nacho cheese sauce, jalapeños, sour cream, and chives.',
    price: 6.99,
    category: 'Fries, Sides & Snacks',
    subCategory: 'Waffle Fries',
    imageURL: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=600',
    isTrending: true, isFeatured: true, prepTime: 8, calories: 450,
    tags: ['fries', 'loaded', 'side'],
    customizationOptions: [
      { name: 'Size', type: 'select', required: true, options: [{ label: 'Regular', priceModifier: 0 }, { label: 'Large', priceModifier: 1.5 }] },
    ],
  },
  {
    name: 'Mozzarella Sticks (6 pcs)',
    description: 'Golden-fried mozzarella sticks with a gooey centre. Served with marinara dipping sauce.',
    price: 5.99,
    category: 'Fries, Sides & Snacks',
    subCategory: 'Mozzarella Sticks',
    imageURL: 'https://images.unsplash.com/photo-1531749668029-2db88e4276c7?w=600',
    prepTime: 7, calories: 380,
    tags: ['snack', 'cheese', 'starter'],
  },
  {
    name: 'Onion Rings',
    description: 'Beer-battered thick-cut onion rings, fried to a perfect crunch. Served with chipotle dip.',
    price: 4.49,
    category: 'Fries, Sides & Snacks',
    subCategory: 'Onion Rings',
    imageURL: 'https://images.unsplash.com/photo-1639024471283-03518883512d?w=600',
    prepTime: 8, calories: 290,
    tags: ['side', 'fried', 'onion'],
  },

  // ─── 5. Asian-Inspired Fast Food ──────────────────────────────────────────
  {
    name: 'Chicken Teriyaki Bowl',
    description: 'Grilled teriyaki-glazed chicken over steamed jasmine rice with sesame broccoli and pickled ginger.',
    price: 11.49,
    category: 'Asian-Inspired Fast Food',
    subCategory: 'Teriyaki Bowl',
    imageURL: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600',
    isFeatured: true, prepTime: 15, calories: 600,
    tags: ['healthy', 'japanese', 'rice'],
  },
  {
    name: 'Pad Thai Noodles',
    description: 'Stir-fried rice noodles with shrimp, tofu, egg, bean sprouts, and crushed peanuts in tamarind sauce.',
    price: 12.49,
    category: 'Asian-Inspired Fast Food',
    subCategory: 'Pad Thai',
    imageURL: 'https://images.unsplash.com/photo-1559314809-0d155014e29e?w=600',
    prepTime: 12, calories: 580,
    tags: ['thai', 'noodles', 'seafood'],
    customizationOptions: [
      { name: 'Protein', type: 'select', required: true, options: [{ label: 'Shrimp', priceModifier: 0 }, { label: 'Chicken', priceModifier: 0 }, { label: 'Tofu (Vegan)', priceModifier: 0 }] },
    ],
  },
  {
    name: 'Steamed Pork Dumplings (8 pcs)',
    description: 'Hand-folded dumplings filled with juicy pork & ginger, served with a black vinegar dipping sauce.',
    price: 8.99,
    category: 'Asian-Inspired Fast Food',
    subCategory: 'Dumplings',
    imageURL: 'https://images.unsplash.com/photo-1563245372-f21724e3856d?w=600',
    prepTime: 12, calories: 360,
    tags: ['dumplings', 'chinese', 'dim sum'],
  },

  // ─── 6. Mexican / Tex-Mex ─────────────────────────────────────────────────
  {
    name: 'Beef Burrito Bowl',
    description: 'Seasoned ground beef, cilantro-lime rice, black beans, pico de gallo, guacamole, and sour cream.',
    price: 11.99,
    category: 'Mexican / Tex-Mex',
    subCategory: 'Burrito Bowl',
    imageURL: 'https://images.unsplash.com/photo-1543340713-8b0c9cc3154d?w=600',
    isTrending: true, isFeatured: true, prepTime: 10, calories: 720,
    tags: ['mexican', 'bowl', 'beef'],
    customizationOptions: [
      { name: 'Protein', type: 'select', required: true, options: [{ label: 'Ground Beef', priceModifier: 0 }, { label: 'Grilled Chicken', priceModifier: 0 }, { label: 'Carnitas', priceModifier: 1 }] },
      { name: 'Extra Guacamole', type: 'toggle', options: [{ label: 'Add', priceModifier: 1.5 }] },
    ],
  },
  {
    name: 'Street Tacos (3 pcs)',
    description: 'Corn tortillas piled with slow-braised chicken, onion, cilantro, salsa verde, and a lime crema.',
    price: 9.49,
    category: 'Mexican / Tex-Mex',
    subCategory: 'Soft Shell Tacos',
    imageURL: 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=600',
    prepTime: 8, calories: 410,
    tags: ['tacos', 'street food', 'mexican'],
  },
  {
    name: 'Chicken Quesadilla',
    description: 'Griddled flour tortilla stuffed with grilled chicken, cheddar, peppers, and onions. Served with salsa.',
    price: 8.99,
    category: 'Mexican / Tex-Mex',
    subCategory: 'Quesadilla',
    imageURL: 'https://images.unsplash.com/photo-1618040996337-56904b7850b9?w=600',
    prepTime: 10, calories: 550,
    tags: ['quesadilla', 'cheese', 'grilled'],
  },

  // ─── 7. Salads & Wraps ────────────────────────────────────────────────────
  {
    name: 'Classic Caesar Salad',
    description: 'Crisp romaine, shaved parmesan, house-made croutons, and a bold Caesar dressing with anchovies.',
    price: 8.49,
    category: 'Salads & Wraps',
    subCategory: 'Caesar Salad',
    imageURL: 'https://images.unsplash.com/photo-1546793665-c74683f339c1?w=600',
    prepTime: 7, calories: 320,
    tags: ['salad', 'healthy', 'vegetarian'],
    customizationOptions: [
      { name: 'Add Protein', type: 'select', required: false, options: [{ label: 'None', priceModifier: 0 }, { label: 'Grilled Chicken', priceModifier: 3.0 }, { label: 'Shrimp', priceModifier: 4.0 }] },
    ],
  },
  {
    name: 'Grilled Chicken Wrap',
    description: 'Tender grilled chicken, mixed greens, cucumber, roasted red peppers, and tzatziki in a spinach tortilla.',
    price: 9.49,
    category: 'Salads & Wraps',
    subCategory: 'Chicken Wrap',
    imageURL: 'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=600',
    isTrending: true, prepTime: 8, calories: 480,
    tags: ['wrap', 'grilled', 'healthy'],
  },
  {
    name: 'Greek Salad',
    description: 'Tomatoes, cucumbers, kalamata olives, red onion, and feta cheese with lemon-oregano vinaigrette.',
    price: 7.99,
    category: 'Salads & Wraps',
    subCategory: 'Greek Salad',
    imageURL: 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=600',
    prepTime: 5, calories: 250,
    tags: ['salad', 'mediterranean', 'vegan'],
  },

  // ─── 8. Desserts ──────────────────────────────────────────────────────────
  {
    name: 'Chocolate Lava Milkshake',
    description: 'Thick premium chocolate shake topped with whipped cream, a brownie crumble, and a warm ganache drizzle.',
    price: 6.99,
    category: 'Desserts',
    subCategory: 'Milkshake',
    imageURL: 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=600',
    isTrending: true, isFeatured: true, prepTime: 5, calories: 620,
    tags: ['shake', 'chocolate', 'dessert'],
    customizationOptions: [
      { name: 'Flavour', type: 'select', required: true, options: [{ label: 'Chocolate', priceModifier: 0 }, { label: 'Vanilla', priceModifier: 0 }, { label: 'Strawberry', priceModifier: 0 }, { label: 'Oreo', priceModifier: 0.5 }] },
    ],
  },
  {
    name: 'Churros with Dipping Sauce',
    description: 'Crispy cinnamon-sugar churros served with warm chocolate ganache and dulce de leche dipping sauces.',
    price: 5.49,
    category: 'Desserts',
    subCategory: 'Churros',
    imageURL: 'https://images.unsplash.com/photo-1626074353765-517a681e40be?w=600',
    prepTime: 7, calories: 380,
    tags: ['churros', 'sweet', 'spanish'],
  },
  {
    name: 'Double Chocolate Brownie',
    description: 'Warm, fudgy brownie with walnuts and chocolate chips. Served with a scoop of vanilla ice cream.',
    price: 5.99,
    category: 'Desserts',
    subCategory: 'Brownie',
    imageURL: 'https://images.unsplash.com/photo-1515037893149-de7f840978e2?w=600',
    prepTime: 3, calories: 490,
    tags: ['brownie', 'chocolate', 'warm'],
  },
  {
    name: 'Classic Apple Pie',
    description: 'Flaky golden crust filled with cinnamon-spiced Granny Smith apples. Served warm with vanilla custard.',
    price: 4.99,
    category: 'Desserts',
    subCategory: 'Apple Pie',
    imageURL: 'https://images.unsplash.com/photo-1621743478914-cc8a86d7e7b5?w=600',
    prepTime: 5, calories: 420,
    tags: ['pie', 'classic', 'warm'],
  },

  // ─── 9. Fast Food Drinks ──────────────────────────────────────────────────
  {
    name: 'Signature Lemonade',
    description: 'Fresh-squeezed lemonade with a hint of mint and a sugar rim. Still or sparkling your call.',
    price: 3.49,
    category: 'Fast Food Drinks',
    subCategory: 'Lemonade',
    imageURL: 'https://images.unsplash.com/photo-1523677011781-c91d1bbe2f9e?w=600',
    prepTime: 3, calories: 180,
    tags: ['cold', 'fresh', 'lemonade'],
    customizationOptions: [
      { name: 'Size', type: 'select', required: true, options: [{ label: 'Regular', priceModifier: 0 }, { label: 'Large', priceModifier: 1.0 }] },
    ],
  },
  {
    name: 'Bubble Tea (Boba)',
    description: 'Creamy milk tea blended with your choice of flavour and loaded with chewy tapioca pearls.',
    price: 5.49,
    category: 'Fast Food Drinks',
    subCategory: 'Bubble Tea',
    imageURL: 'https://images.unsplash.com/photo-1558857563-b371033873b8?w=600',
    isTrending: true, isFeatured: true, prepTime: 5, calories: 310,
    tags: ['boba', 'bubble tea', 'taiwanese'],
    customizationOptions: [
      { name: 'Flavour', type: 'select', required: true, options: [{ label: 'Taro', priceModifier: 0 }, { label: 'Matcha', priceModifier: 0 }, { label: 'Brown Sugar', priceModifier: 0 }, { label: 'Strawberry', priceModifier: 0 }] },
      { name: 'Sugar Level', type: 'select', required: false, options: [{ label: '100%', priceModifier: 0 }, { label: '75%', priceModifier: 0 }, { label: '50%', priceModifier: 0 }, { label: '25%', priceModifier: 0 }] },
    ],
  },
  {
    name: 'Iced Caramel Frappé',
    description: 'Cold-brew espresso blended with caramel syrup, milk, and ice. Topped with whipped cream.',
    price: 4.99,
    category: 'Fast Food Drinks',
    subCategory: 'Iced Coffee',
    imageURL: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=600',
    prepTime: 4, calories: 290,
    tags: ['coffee', 'iced', 'caramel'],
  },
  {
    name: 'Classic Cola',
    description: 'Ice-cold fountain Cola, Pepsi, Sprite, or Fanta. Unlimited refills available in-store.',
    price: 1.99,
    category: 'Fast Food Drinks',
    subCategory: 'Cold Drinks',
    imageURL: 'https://images.unsplash.com/photo-1554866585-cd94860890b7?w=600',
    prepTime: 1, calories: 150,
    tags: ['soda', 'cold', 'classic'],
    customizationOptions: [
      { name: 'Brand', type: 'select', required: true, options: [{ label: 'Coke', priceModifier: 0 }, { label: 'Pepsi', priceModifier: 0 }, { label: 'Sprite', priceModifier: 0 }, { label: 'Fanta', priceModifier: 0 }] },
      { name: 'Size', type: 'select', required: true, options: [{ label: 'Medium', priceModifier: 0 }, { label: 'Large', priceModifier: 0.5 }] },
    ],
  },
  {
    name: 'Masala Chai',
    description: 'Aromatic spiced black tea simmered with cardamom, ginger, cinnamon, and steamed whole milk.',
    price: 3.29,
    category: 'Fast Food Drinks',
    subCategory: 'Hot Tea',
    imageURL: 'https://images.unsplash.com/photo-1571934811356-5cc061b6821f?w=600',
    prepTime: 4, calories: 120,
    tags: ['tea', 'hot', 'spiced'],
  },
];

const coupons = [
  { code: 'WELCOME20', description: '20% off your first order', discountType: 'percentage', discountValue: 20, minOrderAmount: 15, maxDiscountAmount: 10, validUntil: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), usageLimit: 1000 },
  { code: 'SAVE5', description: '$5 off orders over $30', discountType: 'fixed', discountValue: 5, minOrderAmount: 30, validUntil: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000) },
  { code: 'FREESHIP', description: 'Free delivery on any order', discountType: 'fixed', discountValue: 3.99, validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) },
];

async function seed() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await Promise.all([MenuItem.deleteMany(), User.deleteMany({ role: 'admin' }), Coupon.deleteMany()]);
    console.log('🗑️  Cleared existing seed data');

    // Seed menu
    const items = await MenuItem.insertMany(menuItems);
    console.log(`🍔 Seeded ${items.length} menu items across 9 categories`);

    // Seed admin user
    const admin = await User.create({
      name: 'BiteSpeed Admin',
      email: process.env.ADMIN_EMAIL || 'admin@bitespeed.com',
      password: process.env.ADMIN_PASSWORD || 'Admin@BiteSpeed2024!',
      role: 'admin',
    });
    console.log(`👑 Admin created: ${admin.email}`);

    // Seed coupons
    await Coupon.insertMany(coupons);
    console.log(`🎟️  Seeded ${coupons.length} coupons`);

    console.log('\n✨ Database seeded successfully!\n');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed failed:', err);
    process.exit(1);
  }
}

seed();
