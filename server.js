require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mysql = require('mysql2');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.get('/', (req, res) => {
    res.redirect('/pages/login.html');
});

const PORT = process.env.PORT || 3000;

const rootDB = mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASS || '',
    multipleStatements: true
});

const schema = fs.readFileSync(path.join(__dirname, 'database/schema.sql'), 'utf8');

rootDB.connect(err => {
    if (err) {
        console.error("❌ MySQL connection failed:", err.message);
        console.error("Check your .env file (DB_HOST, DB_USER, DB_PASS)");
        process.exit(1);
    }

    console.log("✅ MySQL Connected");

    rootDB.query("CREATE DATABASE IF NOT EXISTS ticket_system", err => {
        if (err) { console.error(err); process.exit(1); }
        console.log("📦 Database ready");

        rootDB.query("USE ticket_system", err => {
            if (err) { console.error(err); process.exit(1); }

            rootDB.query(schema, err => {
                if (err) console.log("⚠️  Schema note:", err.message);
                else console.log("✅ Tables created");

                rootDB.query(
                    "INSERT INTO users (name, email, password, role) VALUES ('Admin', 'admin@admin.com', 'admin123', 'admin') ON DUPLICATE KEY UPDATE role='admin';",
                    (err) => {
                        if (!err) console.log("👤 Admin ready  (email: anruth@gamil.com  password: anu)");
                    }
                );

                app.use('/api/auth',     require('./routes/authRoutes'));
                app.use('/api/events',   require('./routes/eventRoutes'));
                app.use('/api/bookings', require('./routes/bookingRoutes'));
                app.use('/api/admin',    require('./routes/adminRoutes'));

                app.listen(PORT, () => {
                    console.log("\n🚀 Server Running");
                    console.log("👉 http://localhost:" + PORT + "/pages/login.html\n");
                });
            });
        });
    });
});
