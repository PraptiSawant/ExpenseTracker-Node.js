const { DataTypes } = require('sequelize');
const sequelize = require('../utils/db-connection');

const Order = sequelize.define('order', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    allowNull: false,
    primaryKey: true
  },
  paymentid: DataTypes.STRING,
  orderid: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  status: {
    type: DataTypes.STRING,
    defaultValue: 'PENDING'
  }
});

module.exports = Order;
