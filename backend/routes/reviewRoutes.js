const router = require('express').Router();
const reviewController = require('../controllers/reviewController');
const { verifyUser } = require('../middleware/auth');
const { validate, schemas, sanitizeInput } = require('../middleware/validate');

router.get('/item/:menuItemId', reviewController.getItemReviews);
router.post('/', verifyUser, sanitizeInput, validate(schemas.review), reviewController.createReview);

module.exports = router;
