const path = require('node:path');
const { Sequelize } = require('sequelize');

require('dotenv').config({ path: path.join(__dirname, '..', '.env'), quiet: true });

const sequelize = process.env.DB_NAME ? new Sequelize(
    process.env.DB_NAME,
    process.env.DB_USER,
    process.env.DB_PASSWORD,
    {
        host: process.env.DB_HOST,
        port: process.env.DB_PORT,
        dialect: 'mysql',
        logging: false
    }
) : new Sequelize({
    dialect: 'sqlite',
    dialectModule: require('./sqlite'),
    storage: process.env.SQLITE_PATH || path.join(__dirname, 'divulgar_trabalhos.sqlite'),
    logging: false
});

module.exports = sequelize;
