const db = require('../config/db');
const { v4: uuidv4 } = require('uuid');

exports.book = (req, res) => {
    const { user_id, event_id, tickets } = req.body;

    if (!user_id || !event_id || !tickets || tickets <= 0) {
        return res.status(400).json({ error: "Invalid input" });
    }

    db.beginTransaction(err => {
        if (err) return res.status(500).json({ error: "Transaction error" });

        db.query("SELECT * FROM events WHERE id=?", [event_id], (err, e) => {
            if (err || !e.length) return db.rollback(() => res.status(404).json({ error: "Event not found" }));

            const event = e[0];
            if (event.available_tickets < tickets) {
                return db.rollback(() => res.status(400).json({ error: "Not enough tickets available" }));
            }

            const total  = tickets * event.price;
            const ticket = "TKT-" + uuidv4().slice(0, 8).toUpperCase();

            db.query(
                "INSERT INTO bookings (user_id, event_id, tickets, total_amount, ticket_id) VALUES (?,?,?,?,?)",
                [user_id, event_id, tickets, total, ticket],
                (err) => {
                    if (err) return db.rollback(() => res.status(500).json({ error: "Booking error" }));

                    db.query(
                        "UPDATE events SET available_tickets=available_tickets-? WHERE id=?",
                        [tickets, event_id],
                        (err) => {
                            if (err) return db.rollback(() => res.status(500).json({ error: "Update error" }));

                            db.commit(err => {
                                if (err) return db.rollback(() => res.status(500).json({ error: "Commit error" }));
                                res.json({ message: "Booked successfully", ticket, total });
                            });
                        }
                    );
                }
            );
        });
    });
};

exports.getUser = (req, res) => {
    db.query(
        "SELECT b.*, e.name FROM bookings b JOIN events e ON b.event_id=e.id WHERE b.user_id=? ORDER BY b.id DESC",
        [req.params.id],
        (err, data) => {
            if (err) return res.status(500).json({ error: "Error fetching bookings" });
            res.json(data);
        }
    );
};

exports.cancel = (req, res) => {
    db.query(
        "UPDATE bookings SET status='cancel_requested' WHERE id=? AND status='booked'",
        [req.params.id],
        (err, result) => {
            if (err) return res.status(500).json({ error: "Cancel error" });
            if (result.affectedRows === 0) return res.status(400).json({ error: "Booking not found or already cancelled" });
            res.json({ message: "Cancellation requested" });
        }
    );
};
