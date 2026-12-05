const { DataTypes } = require('sequelize');
const sequelize = require('../utils/db-connection');

const User = sequelize.define('user', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    allowNull: false,
    primaryKey: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  password: {
    type: DataTypes.STRING,
    allowNull: false
  },
  ispremiumuser: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  totalExpense :{
    type: DataTypes.FLOAT,
    defaultValue : 0
  }
});

module.exports = User;
