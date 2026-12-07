const {Sequelize} = require('sequelize');

const connection = new Sequelize(process.env.MYSQL_DATABASE, 'root', process.env.MYSQL_PASSWORD, {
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