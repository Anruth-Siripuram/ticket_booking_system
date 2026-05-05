const db = require('../config/db');

exports.getEvents = (req, res) => {
    db.query("SELECT * FROM events ORDER BY date_time ASC", (err, data) => {
        if (err) return res.status(500).json({ error: "DB error" });
        res.json(data);
    });
};

// BUG FIX: missing error handling when event not found
exports.getEvent = (req, res) => {
    db.query("SELECT * FROM events WHERE id=?", [req.params.id], (err, data) => {
        if (err) return res.status(500).json({ error: "DB error" });
        if (!data.length) return res.status(404).json({ error: "Event not found" });
        res.json(data[0]);
    });
};
