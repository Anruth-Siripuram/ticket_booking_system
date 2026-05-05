require('dotenv').config();
const mysql = require('mysql2');

const db = mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASS || '',
    database: 'ticket_system'
});

db.connect(err => {
    if (err) console.error("DB Connection Error:", err.message);
});

module.exports = db;
