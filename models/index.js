const User = require('./user');
const expense = require('./Expenses');
const Order = require('./order');

User.hasMany(expense);
expense.belongsTo(User);

User.hasMany(Order);
Order.belongsTo(User);
