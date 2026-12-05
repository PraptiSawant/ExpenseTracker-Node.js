const express = require('express');
const router = express.Router();
const premiumController = require('../controllers/premiumController')
const authMiddleware = require('../middleware/auth');

router.get('/showLeaderBoard', authMiddleware.authenticate, premiumController.showLeaderBoard);

module.exports = router;