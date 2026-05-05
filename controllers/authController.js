const db = require('../config/db');

// BUG FIX: Added error handling in login; register now returns proper status
exports.login = (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ error: "Email and password required" });
    }

    db.query(
        "SELECT * FROM users WHERE email=? AND password=?",
        [email, password],
        (err, data) => {
            if (err) return res.status(500).json({ error: "Server error" });
            if (!data.length) return res.status(401).json({ error: "Invalid credentials" });
            res.json(data[0]);
        }
    );
};

exports.register = (req, res) => {
    const { name, email, password, department } = req.body;

    if (!name || !email || !password) {
        return res.status(400).json({ error: "Name, email and password required" });
    }

    db.query(
        "INSERT INTO users (name, email, password, department) VALUES (?,?,?,?)",
        [name, email, password, department || null],
        (err) => {
            if (err) {
                if (err.code === 'ER_DUP_ENTRY') {
                    return res.status(409).json({ error: "Email already registered" });
                }
                return res.status(500).json({ error: "Registration failed" });
            }
            res.json({ message: "Registered successfully" });
        }
    );
};
