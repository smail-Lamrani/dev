const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Title is required'],
        trim: true,
    },
    description: {
        type: String,
        trim: true,
    },
    startDate: {
        type: Date,
        required: [true, 'Start date is required'],
    },
    endDate: {
        type: Date,
        required: [true, 'End date is required'],
        validate: {
            validator: function(endDate) {
                return this.startDate <= endDate;
            },
            message: 'End date must be after or the same as start date.',
        },
    },
    location: {
        type: String,
        trim: true,
    },
    reminders: [{
        type: Date,
    }],
}, {
    timestamps: true,
});

eventSchema.index({ startDate: 1, endDate: 1 });
eventSchema.index({ title: 'text', description: 'text', location: 'text' });

const Event = mongoose.model('Event', eventSchema);

module.exports = Event;