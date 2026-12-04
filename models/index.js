const User = require('./user');
const expense = require('./Expenses');

User.hasMany(expense);
expense.belongsTo(User);