const Event = require('../models/Event');
const { verifyToken } = require('../config/authConfig');
const Joi = require('joi');

// Validation schema for event data
const eventValidationSchema = Joi.object({
    title: Joi.string().required().trim(),
    description: Joi.string().trim().allow('').optional(),
    startDate: Joi.date().required(),
    endDate: Joi.date().min(Joi.ref('startDate')).required(),
    location: Joi.string().trim().allow('').optional(),
    reminders: Joi.array().items(Joi.date()).optional(),
});

// Middleware to authenticate token
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ message: 'Access denied. No token provided.' });
    }

    try {
        const decoded = verifyToken(token);
        req.user = decoded;
        next();
    } catch (error) {
        res.status(400).json({ message: 'Invalid token.' });
    }
};

// Controller function to get events
exports.getEvents = authenticateToken, async (req, res) => {
    try {
        const events = await Event.find({ user: req.user.id });
        res.json(events);
    } catch (error) {
        res.status(500).json({ message: 'Server error retrieving events.', error: error.message });
    }
};

// Controller function to add an event
exports.addEvent = authenticateToken, async (req, res) => {
    try {
        const { error } = eventValidationSchema.validate(req.body);
        if (error) {
            return res.status(400).json({ message: error.details[0].message });
        }

        const newEvent = new Event({
            ...req.body,
            user: req.user.id,
        });

        const savedEvent = await newEvent.save();
        res.status(201).json(savedEvent);
    } catch (error) {
        res.status(500).json({ message: 'Server error adding event.', error: error.message });
    }
};

// Controller function to edit an event
exports.editEvent = authenticateToken, async (req, res) => {
    try {
        const { id } = req.params;
        const { error } = eventValidationSchema.validate(req.body);
        if (error) {
            return res.status(400).json({ message: error.details[0].message });
        }

        const updatedEvent = await Event.findByIdAndUpdate(
            id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!updatedEvent) {
            return res.status(404).json({ message: 'Event not found.' });
        }

        res.json(updatedEvent);
    } catch (error) {
        res.status(500).json({ message: 'Server error editing event.', error: error.message });
    }
};

// Controller function to delete an event
exports.deleteEvent = authenticateToken, async (req, res) => {
    try {
        const { id } = req.params;
        const deletedEvent = await Event.findByIdAndDelete(id);

        if (!deletedEvent) {
            return res.status(404).json({ message: 'Event not found.' });
        }

        res.json({ message: 'Event deleted successfully.' });
    } catch (error) {
        res.status(500).json({ message: 'Server error deleting event.', error: error.message });
    }
};