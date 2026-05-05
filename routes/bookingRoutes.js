// bookingRoutes.js
const r=require('express').Router();
const c=require('../controllers/bookingController');
r.post('/book',c.book);
r.get('/:id',c.getUser);
r.post('/cancel/:id',c.cancel);
module.exports=r;