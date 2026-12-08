const express = require('express');
const router = express.Router();
const premiumController = require('../controllers/premiumController')
const authMiddleware = require('../middleware/auth');

router.get('/showLeaderBoard', authMiddleware.authenticate, premiumController.showLeaderBoard);
router.get('/download', authMiddleware.authenticate, premiumController.downloadExpenses);
router.get('/download-history', authMiddleware.authenticate, premiumController.getDownloadHistory);


module.exports = router;