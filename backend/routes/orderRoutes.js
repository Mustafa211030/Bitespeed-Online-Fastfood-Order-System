const router = require('express').Router();
const orderController = require('../controllers/orderController');
const { verifyUser } = require('../middleware/auth');
const { validate, schemas, sanitizeInput } = require('../middleware/validate');

router.use(verifyUser);
router.post('/', sanitizeInput, validate(schemas.order), orderController.createOrder);
router.get('/my', orderController.getMyOrders);
router.get('/:id', orderController.getOrder);
router.post('/:id/reorder', orderController.reorder);

module.exports = router;
