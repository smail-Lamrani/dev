const express = require('express');
const router = express.Router();
const { getEvents, addEvent, editEvent, deleteEvent } = require('../controllers/eventController');

router.get('/events', getEvents);
router.post('/events', addEvent);
router.put('/events/:id', editEvent);
router.delete('/events/:id', deleteEvent);

module.exports = router;