const expense = require('../models/Expenses');
const geminiService = require('../services/geminiService');

const addExpense = async (req, res) => {
    try {
        const { amount, description, category } = req.body;
        const exp = await expense.create({ amount: amount, desc: description, category: category, userId: req.user.id });

        const totalExpense = Number(req.user.totalExpense || 0) + Number(amount);

        await req.user.update({ totalExpense: totalExpense });

        res.status(201).json({ newExpense: exp });
    }
    catch (err) {
        res.send(err);
    }
};

const getExpenses = async (req, res) => {
    try {
        const expList = await expense.findAll({
            where: {
                userId: req.user.id
            }
        });

        console.log(req.user.id);
        res.status(201).json({ users: expList, isPremium: req.user.ispremiumuser });
    }
    catch (err) {
        res.send(err);
    }
};

const deleteExpense = async (req, res) => {
    try {

        const deletedCount = await expense.destroy({
            where: {
                id: req.params.id,
                userId: req.user.id
            }
        });
        if (deletedCount === 0) {
            return res.status(404).json({ message: 'Expense not found' });
        }

        const totalExpense = Number(req.user.totalExpense || 0) - Number(amount);

        await req.user.update({ totalExpense: totalExpense });

        res.status(200).json({ message: 'Expense deleted successfully' });
    }
    catch (err) {
        res.send(err);
    }
};

const editExpense = async (req, res) => {
    try {
        const { amount, description, category } = req.body;


        const existingExpense = await expense.findOne({
            where: {
                id: req.params.id,
                userId: req.user.id
            }
        });

        const oldAmount = Number(existingExpense.amount);
        const editCount = await expense.update(
            {
                amount: amount,
                desc: description,
                category: category
            },
            {
                where: {
                    id: req.params.id,
                    userId: req.user.id
                }
            });
        if (editCount === 0) {
            return res.status(404).json({ message: 'Expense was not update' });
        }

        const totalExpense = Number(req.user.totalExpense || 0) - Number(oldAmount) + Number(amount);

        await req.user.update({ totalExpense: totalExpense });

        res.status(200).json({ message: 'Expense updated successfully' });
    }
    catch (err) {
        res.send(err);
    }
};


const suggestCategory = async (req, res) => {
  try {
    const { description } = req.body;
    if (!description) return res.status(400).json({ category: 'Other' });

    const suggestedCategory = await geminiService.categorizeExpense(description);
    res.status(200).json({ category: suggestedCategory });
  } catch (err) {
    res.status(500).json({ message: 'AI suggestion failed' });
  }
};

module.exports = {
    addExpense,
    getExpenses,
    deleteExpense,
    editExpense,
    suggestCategory
}