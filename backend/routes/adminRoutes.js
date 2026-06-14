const router = require('express').Router();
const menuController = require('../controllers/menuController');
const orderController = require('../controllers/orderController');
const userController = require('../controllers/userController');
const reviewController = require('../controllers/reviewController');
const { verifyAdmin } = require('../middleware/auth');
const { validate, schemas, sanitizeInput } = require('../middleware/validate');

router.use(verifyAdmin);

// Menu management
router.post('/menu', sanitizeInput, validate(schemas.menuItem), menuController.createMenuItem);
router.put('/menu/:id', sanitizeInput, menuController.updateMenuItem);
router.delete('/menu/:id', menuController.deleteMenuItem);
router.patch('/menu/:id/toggle', menuController.toggleAvailability);

// Order management
router.get('/orders', orderController.getAllOrders);
router.patch('/orders/:id/status', sanitizeInput, orderController.updateOrderStatus);
router.get('/orders/analytics', orderController.getAnalytics);

// User management
router.get('/users', userController.getAllUsers);
router.patch('/users/:id/status', userController.toggleUserStatus);

// Review management
router.get('/reviews', reviewController.getAllReviews);
router.patch('/reviews/:id/reply', sanitizeInput, reviewController.replyToReview);
router.patch('/reviews/:id/visibility', reviewController.toggleReviewVisibility);

module.exports = router;
