const router = require('express').Router();
const c = require('../controllers/adminController');

router.post('/event',           c.addEvent);
router.get('/events',           c.getEvents);
router.delete('/event/:id',     c.deleteEvent);
// BUG FIX: these two routes were called in admin.js but never defined
router.get('/cancellations',    c.getCancellations);
router.post('/approve/:id',     c.approveCancellation);

// ✅ NEW routes
router.get('/bookings', c.getBookings);
router.get('/revenue/total', c.getTotalRevenue);
router.get('/revenue/event', c.getEventRevenue);
module.exports = router;
