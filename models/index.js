const User = require('./user');
const expense = require('./Expenses');
const Order = require('./order');
const fPassReq = require('./ForgotPasswordRequests');
const FileDownloaded = require('./fileDownloads');

User.hasMany(expense);
expense.belongsTo(User);

User.hasMany(Order);
Order.belongsTo(User);

User.hasMany(fPassReq);
fPassReq.belongsTo(User);

User.hasMany(FileDownloaded);
FileDownloaded.belongsTo(User);
