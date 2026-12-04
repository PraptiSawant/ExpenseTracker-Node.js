const {DataTypes} = require('sequelize');
const sequelize = require('../utils/db-connection');

const expense = sequelize.define("Expense", {
    id:{
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
    },
      amount: {
        type: DataTypes.FLOAT,
        allowNull: false
      },
      desc: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      category: {
        type: DataTypes.STRING,
        allowNull: true
      }
});

module.exports = expense;