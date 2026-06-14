const router = require('express').Router();
const userController = require('../controllers/userController');
const { verifyUser } = require('../middleware/auth');
const { sanitizeInput } = require('../middleware/validate');

router.use(verifyUser);
router.patch('/profile', sanitizeInput, userController.updateProfile);
router.post('/addresses', sanitizeInput, userController.addAddress);
router.delete('/addresses/:addressId', userController.deleteAddress);
router.post('/favorites/:itemId', userController.toggleFavorite);

module.exports = router;
