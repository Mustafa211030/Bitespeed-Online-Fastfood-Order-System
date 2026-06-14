const router = require('express').Router();
const authController = require('../controllers/authController');
const { verifyUser } = require('../middleware/auth');
const { validate, schemas, sanitizeInput } = require('../middleware/validate');

router.post('/register', sanitizeInput, validate(schemas.register), authController.register);
router.post('/login', sanitizeInput, validate(schemas.login), authController.login);
router.post('/logout', authController.logout);
router.get('/me', verifyUser, authController.getMe);
router.patch('/update-password', verifyUser, sanitizeInput, authController.updatePassword);

module.exports = router;
