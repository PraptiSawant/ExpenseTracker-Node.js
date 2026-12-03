const {Sequelize} = require('sequelize');

const connection = new Sequelize('expenseTrackerDB', 'root', 'Mysql25', {
    host : 'localhost',
    dialect: 'mysql' 
});

(async () => {try {
    await connection.authenticate();
    console.log("Connection Successful");
}
catch(err)
{
    console.log(err);
}})();


module.exports = connection;