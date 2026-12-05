const express = require('express');
const router = express.Router();
const expenseController = require('../controllers/expenseController')
const authMiddleware = require('../middleware/auth');

router.post('/', authMiddleware.authenticate, expenseController.addExpense);
router.get('/', authMiddleware.authenticate, expenseController.getExpenses);
router.delete('/:id', expenseController.deleteExpense);
router.put('/:id', expenseController.editExpense);

module.exports = router;