const mysql = require("mysql2/promise");
require("dotenv").config();

const databaseUrl = process.env.DB_URL || process.env.DATABASE_URL || process.env.MYSQL_URL;

const poolConfig = databaseUrl || {
  host: process.env.DB_HOST || process.env.MYSQLHOST,
  port: Number(process.env.DB_PORT || process.env.MYSQLPORT || 3306),
  user: process.env.DB_USER || process.env.MYSQLUSER,
  password: process.env.DB_PASSWORD || process.env.MYSQLPASSWORD,
  database: process.env.DB_NAME || process.env.MYSQLDATABASE,
  waitForConnections: true,
  connectionLimit: 10,
};

const pool = mysql.createPool(poolConfig);

module.exports = pool;