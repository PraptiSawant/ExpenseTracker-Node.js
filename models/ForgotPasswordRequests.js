const { DataTypes } = require('sequelize');
const sequelize = require('../utils/db-connection');

const forgotPasswordRequests = sequelize.define("ForgotPasswordRequests", {
    id: {
        type: DataTypes.STRING,
        primaryKey: true,
        allowNull: false
    },
    isactive: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
    }
});

module.exports = forgotPasswordRequests;