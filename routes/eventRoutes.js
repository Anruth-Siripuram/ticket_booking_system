const router = require('express').Router();
const c = require('../controllers/eventController');

// BUG FIX: route was inline with no /:id route — controller not used at all
router.get('/', c.getEvents);
router.get('/:id', c.getEvent);

module.exports = router;
