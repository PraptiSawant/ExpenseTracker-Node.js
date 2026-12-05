const express = require('express');
const router = express.Router();
const purchaseController = require('../controllers/purchaseController');
const authMiddleware = require('../middleware/auth');

router.get('/premiummembership', authMiddleware.authenticate, purchaseController.purchasePremium);
router.post('/updatetransactionstatus', authMiddleware.authenticate, purchaseController.updateTransactionStatus);

module.exports = router;
