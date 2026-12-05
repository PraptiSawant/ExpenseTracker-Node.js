const express = require('express');
const router = express.Router();
const expenseController = require('../controllers/expenseController')
const authMiddleware = require('../middleware/auth');

router.post('/', authMiddleware.authenticate, expenseController.addExpense);
router.get('/', authMiddleware.authenticate, expenseController.getExpenses);
router.delete('/:id',authMiddleware.authenticate, expenseController.deleteExpense);
router.put('/:id', authMiddleware.authenticate, expenseController.editExpense);
router.post('/suggest-category', authMiddleware.authenticate, expenseController.suggestCategory);


module.exports = router;