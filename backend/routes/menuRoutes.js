const router = require('express').Router();
const menuController = require('../controllers/menuController');
const { optionalAuth } = require('../middleware/auth');

router.get('/', menuController.getAllMenu);
router.get('/catalog', menuController.getCatalog);
router.get('/trending', menuController.getTrending);
router.get('/featured', menuController.getFeatured);
router.get('/search', menuController.searchMenu);
router.get('/:id', optionalAuth, menuController.getMenuItem);

module.exports = router;
