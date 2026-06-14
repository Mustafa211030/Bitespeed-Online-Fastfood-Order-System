const router = require('express').Router();
const paymentController = require('../controllers/paymentController');
const { verifyUser } = require('../middleware/auth');
const { sanitizeInput } = require('../middleware/validate');

router.post('/create-intent', verifyUser, sanitizeInput, paymentController.createPaymentIntent);
router.post('/confirm', verifyUser, sanitizeInput, paymentController.confirmPayment);
router.post('/webhook', express_raw_body, paymentController.stripeWebhook);
router.get('/validate-coupon', verifyUser, paymentController.validateCoupon);

// Stripe requires raw body for webhook signature verification
function express_raw_body(req, res, next) {
  // In production use express.raw({type: 'application/json'})
  next();
}

module.exports = router;
