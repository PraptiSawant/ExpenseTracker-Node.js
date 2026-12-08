const { DataTypes } = require('sequelize');
const sequelize = require('../utils/db-connection');

const FileDownloaded = sequelize.define('filedownload', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    allowNull: false,
    primaryKey: true
  },
  fileURL: {
    type: DataTypes.STRING,
    allowNull: false
  },
  fileName: {
    type: DataTypes.STRING,
    allowNull: false // Optional: stores a clean display name like "Expense_Report_2026-12-08.csv"
  }
});

module.exports = FileDownloaded;
