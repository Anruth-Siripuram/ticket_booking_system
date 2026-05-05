const db = require('../config/db');

exports.getEvents = (req, res) => {
    db.query("SELECT * FROM events ORDER BY id DESC", (err, data) => {
        if (err) return res.status(500).json({ error: "DB error" });
        res.json(data);
    });
};

exports.addEvent = (req, res) => {
    const { name, description, date_time, venue, price, total } = req.body;

    if (!name || !description || !date_time || !venue || !price || !total) {
        return res.status(400).json({ error: "All fields required" });
    }

    db.query(
        "INSERT INTO events (name, description, date_time, venue, price, total_tickets, available_tickets) VALUES (?,?,?,?,?,?,?)",
        [name, description, date_time, venue, price, total, total],
        (err, result) => {
            if (err) return res.status(500).json({ error: "Database error: " + err.message });
            res.json({ message: "Event Added Successfully", id: result.insertId });
        }
    );
};

// BUG FIX: deleteEvent was referenced in routes but missing from controller
exports.deleteEvent = (req, res) => {
    db.query("DELETE FROM events WHERE id=?", [req.params.id], (err) => {
        if (err) return res.status(500).json({ error: "Delete failed" });
        res.json({ message: "Event deleted" });
    });
};

// BUG FIX: getCancellations was referenced in admin.js but missing from controller & routes
exports.getCancellations = (req, res) => {
    db.query(
        "SELECT b.*, e.name, u.name as user_name FROM bookings b JOIN events e ON b.event_id=e.id JOIN users u ON b.user_id=u.id WHERE b.status='cancel_requested'",
        (err, data) => {
            if (err) return res.status(500).json({ error: "DB error" });
            res.json(data);
        }
    );
};

// BUG FIX: approveCancellation was referenced in admin.js but missing from controller & routes
exports.approveCancellation = (req, res) => {
    db.beginTransaction(err => {
        if (err) return res.status(500).json({ error: "Transaction error" });

        db.query("SELECT * FROM bookings WHERE id=?", [req.params.id], (err, rows) => {
            if (err || !rows.length) return db.rollback(() => res.status(404).json({ error: "Booking not found" }));

            const booking = rows[0];

            db.query("UPDATE bookings SET status='cancelled' WHERE id=?", [req.params.id], (err) => {
                if (err) return db.rollback(() => res.status(500).json({ error: "Update error" }));

                db.query(
                    "UPDATE events SET available_tickets=available_tickets+? WHERE id=?",
                    [booking.tickets, booking.event_id],
                    (err) => {
                        if (err) return db.rollback(() => res.status(500).json({ error: "Restore error" }));

                        db.commit(err => {
                            if (err) return db.rollback(() => res.status(500).json({ error: "Commit error" }));
                            res.json({ message: "Cancellation approved, tickets restored" });
                        });
                    }
                );
            });
        });
    });
};
// ✅ NEW: Get all bookings
exports.getBookings = (req, res) => {
    db.query(
        `SELECT b.id, b.user_id, e.name AS event_name,
                b.tickets, b.total_amount, b.status
         FROM bookings b
         JOIN events e ON b.event_id = e.id
         ORDER BY b.id DESC`,
        (err, data) => {
            if (err) return res.status(500).json({ error: "DB error" });
            res.json(data);
        }
    );
};

// ✅ NEW: Total Revenue
exports.getTotalRevenue = (req, res) => {
    db.query(
        `SELECT SUM(total_amount) AS total_revenue
         FROM bookings
         WHERE status='booked'`,
        (err, data) => {
            if (err) return res.status(500).json({ error: "DB error" });
            res.json(data[0]);
        }
    );
};

// ✅ NEW: Revenue per event
exports.getEventRevenue = (req, res) => {
    db.query(
        `SELECT e.name,
                SUM(b.total_amount) AS revenue
         FROM bookings b
         JOIN events e ON b.event_id = e.id
         WHERE b.status='booked'
         GROUP BY e.id`,
        (err, data) => {
            if (err) return res.status(500).json({ error: "DB error" });
            res.json(data);
        }
    );
};