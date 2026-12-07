const expense = require('../models/Expenses');
const geminiService = require('../services/geminiService');
const sequelize = require('../utils/db-connection');

const addExpense = async (req, res) => {
    const t = await sequelize.transaction();
    try {
        const { amount, description, category, note } = req.body;

        const exp = await expense.create({ amount: amount, desc: description, category: category, note : note,  userId: req.user.id }, { transaction: t });
        const totalExpense = Number(req.user.totalExpense || 0) + Number(amount);

        await req.user.update({ totalExpense: totalExpense }, { transaction: t });

        await t.commit();
        res.status(201).json({ newExpense: exp });
    }
    catch (err) {
        await t.rollback();
        res.status(500).json({ message: 'Failed to add expense', error: err.message });
    }
};

const getExpenses = async (req, res) => {
    try {

        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 5;
        const offset = (page - 1) * limit;

        const { count, rows: expList } = await expense.findAndCountAll({
            where: { userId: req.user.id },
            offset: offset,
            limit: limit,
            order: [['createdAt', 'DESC']]
        });

        console.log(expList);

        res.status(200).json({
            users: expList,
            isPremium: req.user.ispremiumuser,
            totalExpense: req.user.totalExpense || 0,
            currentPage: page,
            lastPage: Math.ceil(count / limit) || 1,
            hasNextPage: limit * page < count,
            nextPage: page + 1,
            hasPreviousPage: page > 1,
            previousPage: page - 1,
        });

    }
    catch (err) {
        res.status(500).json({ message: 'Failed to fetch expense', error: err.message });
    }
};

const deleteExpense = async (req, res) => {
    const t = await sequelize.transaction();   
    try {
        const deletedCount = await expense.destroy({
            where: {
                id: req.params.id,
                userId: req.user.id
            },
            transaction: t
        });

        if (deletedCount === 0) {
            return res.status(404).json({ message: 'Expense not found' });
        }

        const totalExpense = Number(req.user.totalExpense || 0) - Number(req.query.amount);

        await req.user.update({ totalExpense: totalExpense }, { transaction: t });

        await t.commit();
        res.status(200).json({ message: 'Expense deleted successfully' });
    } catch (err) {
        await t.rollback();
        console.error(err);
        res.status(500).json({ message: 'Failed to delete expense', error: err });
    }
};

const editExpense = async (req, res) => {

    const t = await sequelize.transaction();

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
                },
                transaction: t
            });
        if (editCount === 0) {
            return res.status(404).json({ message: 'Expense was not update' });
        }

        const totalExpense = Number(req.user.totalExpense || 0) - Number(oldAmount) + Number(amount);

        await req.user.update({ totalExpense: totalExpense }, { transaction: t });

        await t.commit();

        res.status(200).json({ message: 'Expense updated successfully' });
    }
    catch (err) {
        await t.rollback();
        res.status(500).json({ message: 'Failed to edit expense', error: err.message });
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