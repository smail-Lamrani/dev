const express = require('express');
const router = express.Router();
const Event = require('../models/Event');

// GET all events
router.get('/', async (req, res) => {
  try {
    const events = await Event.find();
    res.json(events);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET a single event by ID
router.get('/:id', getEvent, (req, res) => {
  res.json(res.event);
});

// POST a new event
router.post('/', async (req, res) => {
  const event = new Event({
    title: req.body.title,
    description: req.body.description,
    date: req.body.date,
    location: req.body.location,
    capacity: req.body.capacity,
    attendees: []
  });

  try {
    const newEvent = await event.save();
    res.status(201).json(newEvent);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PUT update an existing event
router.put('/:id', getEvent, async (req, res) => {
  if(req.body.title != null){
    res.event.title = req.body.title;
  }

  if(req.body.description != null){
    res.event.description = req.body.description;
  }

  if(req.body.date != null){
    res.event.date = req.body.date;
  }

  if(req.body.location != null){
    res.event.location = req.body.location;
  }

  if(req.body.capacity != null){
    res.event.capacity = req.body.capacity;
  }

  try {
    const updatedEvent = await res.event.save();
    res.json(updatedEvent);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE an existing event
router.delete('/:id', getEvent, async (req, res) => {
  try {
    await res.event.remove();
    res.json({ message: 'Event deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Middleware function to find an event by ID
async function getEvent(req, res, next) {
  let event;

  try {
    event = await Event.findById(req.params.id);
    if(event == null){
      return res.status(404).json({ message: 'Cannot find event' });
    }
  } catch (err){
    return res.status(500).json({ message: err.message });
  };

  res.event = event;
  next();
};

module.exports = router;