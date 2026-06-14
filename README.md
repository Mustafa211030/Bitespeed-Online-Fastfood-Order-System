# 🍔 BiteSpeed — Full-Stack Fast Food Restaurant App

A production-ready, full-stack online fast food ordering platform built with the **MERN stack**, featuring a glassmorphism UI, real-time order tracking, admin Kanban board, and a fully seeded menu across 9 categories.

---

## 📁 Complete File & Folder Structure

```
bitespeed/
├── package.json                        ← Root monorepo scripts
│
├── backend/
│   ├── .env.example                    ← Environment variable template
│   ├── package.json
│   ├── server.js                       ← Express entry point + Socket.io
│   │
│   ├── config/
│   │   ├── database.js                 ← MongoDB connection + menu cache
│   │   └── socket.js                   ← Socket.io init + emit helpers
│   │
│   ├── controllers/
│   │   ├── authController.js           ← register, login, logout, getMe
│   │   ├── menuController.js           ← CRUD + search + catalog cache
│   │   ├── orderController.js          ← create, track, reorder, analytics
│   │   ├── paymentController.js        ← Stripe intent, confirm, webhook
│   │   ├── reviewController.js         ← create, reply, visibility toggle
│   │   └── userController.js           ← profile, addresses, favorites
│   │
│   ├── middleware/
│   │   ├── auth.js                     ← verifyUser, verifyAdmin, optionalAuth
│   │   ├── errorHandler.js             ← Global error formatter
│   │   ├── notFound.js                 ← 404 handler
│   │   └── validate.js                 ← Joi schemas + XSS/injection sanitizer
│   │
│   ├── models/
│   │   ├── User.js                     ← Schema + bcrypt hooks + JWT helpers
│   │   ├── MenuItem.js                 ← 9-category schema + full-text index
│   │   ├── Order.js                    ← State machine + order number generator
│   │   ├── Review.js                   ← Ratings auto-update hook
│   │   └── Coupon.js                   ← Validation + discount calculation
│   │
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── menuRoutes.js
│   │   ├── orderRoutes.js
│   │   ├── userRoutes.js
│   │   ├── adminRoutes.js
│   │   ├── reviewRoutes.js
│   │   └── paymentRoutes.js
│   │
│   ├── seeds/
│   │   └── seedDatabase.js             ← 27+ menu items, admin user, 3 coupons
│   │
│   └── utils/
│       ├── AppError.js                 ← Operational error class
│       ├── catchAsync.js               ← Async wrapper
│       └── jwtUtils.js                 ← Sign token + set httpOnly cookie
│
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.js                  ← Vite + proxy to :5000
    ├── tailwind.config.js              ← Custom tokens, glassmorphism, dark mode
    ├── postcss.config.js
    │
    └── src/
        ├── main.jsx                    ← ReactDOM root + Redux Provider
        ├── App.jsx                     ← Router + protected routes
        ├── index.css                   ← Tailwind + glass/btn utilities
        │
        ├── store/
        │   ├── index.js                ← Redux store
        │   └── slices/
        │       ├── apiSlice.js         ← RTK Query base (credentials: include)
        │       ├── authSlice.js        ← Auth state + API endpoints
        │       ├── cartSlice.js        ← Cart state + localStorage sync
        │       ├── menuSlice.js        ← Menu API endpoints
        │       ├── orderSlice.js       ← Order + payment API endpoints
        │       └── uiSlice.js          ← Dark mode, modals, mobile menu
        │
        ├── hooks/
        │   ├── useAuth.js              ← login/register/logout helpers
        │   └── useSocket.js            ← Socket.io connection + order tracking
        │
        ├── components/
        │   ├── shared/
        │   │   ├── Navbar.jsx          ← Sticky nav + live search dropdown
        │   │   ├── Footer.jsx
        │   │   ├── CustomerLayout.jsx  ← Navbar + Outlet + Footer wrapper
        │   │   ├── AuthModal.jsx       ← Login / register modal
        │   │   └── LoadingScreen.jsx   ← Animated splash screen
        │   │
        │   ├── customer/
        │   │   ├── CartDrawer.jsx      ← Slide-in cart with quantity controls
        │   │   ├── MenuItemCard.jsx    ← Item card with like, quick-add
        │   │   └── QuickViewModal.jsx  ← Customization modal + add to cart
        │   │
        │   └── admin/
        │       └── AdminLayout.jsx     ← Collapsible sidebar + top bar
        │
        └── pages/
            ├── customer/
            │   ├── HomePage.jsx        ← Hero, categories, promo banner, trending
            │   ├── MenuPage.jsx        ← Sidebar filter, search, sort, pagination
            │   ├── CartPage.jsx        ← Full cart with summary
            │   ├── CheckoutPage.jsx    ← 3-step: address → payment → confirm
            │   ├── OrderTrackingPage.jsx ← Live step tracker via Socket.io
            │   ├── OrderHistoryPage.jsx  ← All orders + 1-click reorder
            │   └── DashboardPage.jsx   ← Profile, addresses, password
            │
            └── admin/
                ├── AdminDashboardPage.jsx ← Revenue charts, top items, busy hours
                ├── AdminOrdersPage.jsx    ← Kanban board + audio alert
                ├── AdminMenuPage.jsx      ← Table CRUD + availability toggle
                ├── AdminUsersPage.jsx     ← Customer list + activate/deactivate
                └── AdminReviewsPage.jsx   ← Review moderation + reply
```

---

## ⚙️ Prerequisites

| Tool | Minimum Version | Install |
|------|----------------|---------|
| Node.js | v18+ | https://nodejs.org |
| npm | v9+ | bundled with Node |
| MongoDB | v6+ (local) | https://www.mongodb.com/try/download/community |
| Git | any | https://git-scm.com |

> **MongoDB Atlas (cloud) also works** — just replace `MONGO_URI` with your Atlas connection string.

---

## 🚀 Installation & Setup

### Step 1 — Clone / copy the project

```bash
# If using git
git clone https://github.com/yourname/bitespeed.git
cd bitespeed

# Or just cd into wherever you saved the folder
cd bitespeed
```

---

### Step 2 — Install all dependencies

```bash
# From the project root — installs backend + frontend
cd backend && npm install
cd ../frontend && npm install
cd ..
```

---

### Step 3 — Configure environment variables

```bash
cp backend/.env.example backend/.env
```

Open `backend/.env` and set your values:

```env
# Server
NODE_ENV=development
PORT=5000
CLIENT_URL=http://localhost:5173

# MongoDB — change to your Atlas URI if using cloud
MONGO_URI=mongodb://localhost:27017/bitespeed

# JWT — CHANGE THIS in production (min 32 random chars)
JWT_SECRET=change_this_to_a_long_random_secret_string_32chars
JWT_EXPIRES_IN=7d
JWT_COOKIE_EXPIRES=7

# Stripe (simulated — no real charges in dev)
STRIPE_SECRET_KEY=sk_test_placeholder
STRIPE_WEBHOOK_SECRET=whsec_placeholder

# Admin seeded credentials
ADMIN_EMAIL=admin@bitespeed.com
ADMIN_PASSWORD=Admin@BiteSpeed2024!
```

---

### Step 4 — Start MongoDB

```bash
# macOS (Homebrew)
brew services start mongodb-community

# Ubuntu / Debian
sudo systemctl start mongod

# Windows
net start MongoDB

# Or just run:
mongod
```

---

### Step 5 — Seed the database

```bash
cd backend
npm run seed
```

Expected output:
```
✅ Connected to MongoDB
🗑️  Cleared existing seed data
🍔 Seeded 27 menu items across 9 categories
👑 Admin created: admin@bitespeed.com
🎟️  Seeded 3 coupons
✨ Database seeded successfully!
```

---

### Step 6 — Run the development servers

**Terminal 1 — Backend:**
```bash
cd backend
npm run dev
# → BiteSpeed server running on port 5000
```

**Terminal 2 — Frontend:**
```bash
cd frontend
npm run dev
# → Local: http://localhost:5173
```

> Or from the root folder run both at once:
> ```bash
> npm run dev
> ```

---

### Step 7 — Open the app

| URL | Description |
|-----|-------------|
| http://localhost:5173 | Customer-facing app |
| http://localhost:5173/admin | Admin panel |
| http://localhost:5000/api/v1/health | API health check |

**Default admin credentials:**
```
Email:    admin@bitespeed.com
Password: Admin@BiteSpeed2024!
```

---

## 🧪 Test Coupon Codes

| Code | Discount | Minimum Order |
|------|----------|--------------|
| `WELCOME20` | 20% off (max $10) | $15 |
| `SAVE5` | $5 flat off | $30 |
| `FREESHIP` | Free delivery | Any |

---

## 🔌 API Reference

### Auth
| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | `/api/v1/auth/register` | — | Create account |
| POST | `/api/v1/auth/login` | — | Login (sets httpOnly cookie) |
| POST | `/api/v1/auth/logout` | — | Clear cookie |
| GET | `/api/v1/auth/me` | User | Get current user |
| PATCH | `/api/v1/auth/update-password` | User | Change password |

### Menu
| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| GET | `/api/v1/menu` | — | Paginated menu (`?category=&search=&sort=&page=&limit=`) |
| GET | `/api/v1/menu/catalog` | — | Full menu grouped by category (cached) |
| GET | `/api/v1/menu/trending` | — | Trending items |
| GET | `/api/v1/menu/featured` | — | Featured items |
| GET | `/api/v1/menu/search?q=` | — | Full-text search |
| GET | `/api/v1/menu/:id` | — | Single item with reviews |

### Orders
| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | `/api/v1/orders` | User | Place order |
| GET | `/api/v1/orders/my` | User | Order history |
| GET | `/api/v1/orders/:id` | User | Single order |
| POST | `/api/v1/orders/:id/reorder` | User | 1-click reorder |

### Payments
| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | `/api/v1/payments/create-intent` | User | Create Stripe payment intent |
| POST | `/api/v1/payments/confirm` | User | Confirm payment |
| GET | `/api/v1/payments/validate-coupon` | User | Validate coupon code |

### Admin
| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| GET | `/api/v1/admin/orders` | Admin | All orders (filterable) |
| PATCH | `/api/v1/admin/orders/:id/status` | Admin | Update order status |
| GET | `/api/v1/admin/orders/analytics` | Admin | Revenue, top items, busy hours |
| POST | `/api/v1/admin/menu` | Admin | Create menu item |
| PUT | `/api/v1/admin/menu/:id` | Admin | Update menu item |
| DELETE | `/api/v1/admin/menu/:id` | Admin | Delete menu item |
| PATCH | `/api/v1/admin/menu/:id/toggle` | Admin | Toggle availability |
| GET | `/api/v1/admin/users` | Admin | All customers |
| PATCH | `/api/v1/admin/users/:id/status` | Admin | Activate/deactivate user |
| GET | `/api/v1/admin/reviews` | Admin | All reviews |
| PATCH | `/api/v1/admin/reviews/:id/reply` | Admin | Reply to review |
| PATCH | `/api/v1/admin/reviews/:id/visibility` | Admin | Show/hide review |

---

## 🏗️ Production Build

```bash
# Build frontend
cd frontend && npm run build

# Serve with a static file server or point your web server to frontend/dist/
# Then run backend in production mode:
NODE_ENV=production node backend/server.js
```

**For production, also:**
- Set `NODE_ENV=production` in `.env`
- Use a real `JWT_SECRET` (32+ random chars)
- Add real Stripe keys
- Use MongoDB Atlas or a secured MongoDB instance
- Put the app behind Nginx or a CDN
- Enable HTTPS (required for secure httpOnly cookies to work cross-origin)

---

## 🔒 Security Features

- JWT stored **exclusively** in `httpOnly`, `secure`, `sameSite` cookies — inaccessible to JS
- `bcryptjs` with salt rounds 12 for password hashing
- `helmet.js` sets 11 security headers
- `express-rate-limit`: 100 req/15min globally, 10 req/15min on auth routes
- Joi schema validation on all incoming payloads
- XSS and MongoDB operator injection sanitization middleware
- CORS locked to `CLIENT_URL` with `credentials: true`
- Order state machine prevents illegal status transitions

---

## ⚡ Performance Features

- **In-memory menu cache** (5-minute TTL) eliminates redundant DB reads on the hottest endpoint
- MongoDB **compound indexes** on all filterable fields (`category`, `isAvailable`, `ratings.average`, `orderCount`)
- **Full-text index** on `name + description + tags` for instant search
- All list endpoints use `.lean()` + pagination (`limit/skip`)
- MongoDB connection pool of 50 for concurrent load
- RTK Query client-side caching with tag invalidation

---

## 🧩 Tech Stack Summary

| Layer | Technology |
|-------|-----------|
| Frontend framework | React 18 + Vite |
| Styling | Tailwind CSS v3 (dark mode, glassmorphism) |
| Animations | Framer Motion |
| State management | Redux Toolkit + RTK Query |
| Real-time | Socket.io (client + server) |
| Charts | Recharts |
| Backend | Node.js + Express.js (MVC) |
| Database | MongoDB + Mongoose |
| Authentication | JWT in httpOnly cookies |
| Validation | Joi + custom sanitizer |
| Security | Helmet, express-rate-limit, bcryptjs |
| Payments | Stripe (simulated in dev) |
