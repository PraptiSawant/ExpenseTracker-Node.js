const {Sequelize} = require('sequelize');

const connection = new Sequelize(process.env.MYSQL_DATABASE, process.env.MYSQL_USER , process.env.MYSQL_PASSWORD, {
    host : process.env.RDS_ENDPOINT,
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