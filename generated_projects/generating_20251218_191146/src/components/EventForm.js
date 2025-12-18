import React, { useState, useContext } from 'react';
import { EventContext } from '../app';
import { postEvent, putEvent } from '../services/eventService';
import moment from 'moment';

const EventForm = ({ onClose, onSubmit, event }) => {
    const [formData, setFormData] = useState({
        title: event?.title || '',
        description: event?.description || '',
        startDate: event?.startDate ? moment(event.startDate).format('yyyy-MM-DDTHH:mm') : '',
        endDate: event?.endDate ? moment(event.endDate).format('yyyy-MM-DDTHH:mm') : '',
        location: event?.location || '',
        reminders: event?.reminders ? event.reminders.map(reminder => moment(reminder).format('yyyy-MM-DDTHH:mm')) : [],
    });

    const [titleError, setTitleError] = useState('');
    const [endDateError, setEndDateError] = useState('');

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        if (name === 'title') {
            setTitleError(value.trim() === '' ? 'Title is required' : '');
        }
        if (name === 'endDate') {
            const startDate = moment(formData.startDate);
            const endDate = moment(value);
            setEndDateError(startDate.isAfter(endDate) ? 'End date must be after start date' : '');
        }
        setFormData({
            ...formData,
            [name]: value,
        });
    };

    const handleReminderChange = (e) => {
        const { value } = e.target;
        const reminders = [...formData.reminders];
        const lastReminderIndex = reminders.length - 1;
        if (lastReminderIndex >= 0) {
            reminders[lastReminderIndex] = value;
        }
        setFormData({
            ...formData,
            reminders: reminders,
        });
    };

    const handleAddReminder = () => {
        const newReminders = [...formData.reminders, ''];
        setFormData({
            ...formData,
            reminders: newReminders,
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (titleError || endDateError) {
            alert('Please fix the errors in the form before submitting.');
            return;
        }
        try {
            const formattedReminders = formData.reminders.map(reminder => new Date(reminder));
            const eventToSubmit = {
                ...formData,
                startDate: new Date(formData.startDate),
                endDate: new Date(formData.endDate),
                reminders: formattedReminders,
            };

            await onSubmit(eventToSubmit);
            onClose();
        } catch (error) {
            console.error('Failed to submit event:', error.message);
            alert('Failed to submit event. Please try again.');
        }
    };

    return (
        <section className="calendar-app__event-form-section">
            <form className="calendar-app__task-form" id="event-form" aria-label="Add or Edit Event" onSubmit={handleSubmit}>
                <label htmlFor="event-title" className="calendar-app__task-label">Title</label>
                <input
                    type="text"
                    id="event-title"
                    name="title"
                    className="calendar-app__task-input"
                    value={formData.title}
                    onChange={handleInputChange}
                    placeholder="Event Title"
                    required
                />
                {titleError && <p className="calendar-app__error-message">{titleError}</p>}

                <label htmlFor="event-description" className="calendar-app__task-label">Description</label>
                <input
                    type="text"
                    id="event-description"
                    name="description"
                    className="calendar-app__task-input"
                    value={formData.description}
                    onChange={handleInputChange}
                    placeholder="Event Description"
                />

                <label htmlFor="event-start-date" className="calendar-app__task-label">Start Date & Time</label>
                <input
                    type="datetime-local"
                    id="event-start-date"
                    name="startDate"
                    className="calendar-app__task-input"
                    value={formData.startDate}
                    onChange={handleInputChange}
                    required
                />

                <label htmlFor="event-end-date" className="calendar-app__task-label">End Date & Time</label>
                <input
                    type="datetime-local"
                    id="event-end-date"
                    name="endDate"
                    className="calendar-app__task-input"
                    value={formData.endDate}
                    onChange={handleInputChange}
                    required
                />
                {endDateError && <p className="calendar-app__error-message">{endDateError}</p>}

                <label htmlFor="event-location" className="calendar-app__task-label">Location</label>
                <input
                    type="text"
                    id="event-location"
                    name="location"
                    className="calendar-app__task-input"
                    value={formData.location}
                    onChange={handleInputChange}
                    placeholder="Event Location"
                />

                <label className="calendar-app__task-label">Reminders</label>
                {formData.reminders.map((reminder, index) => (
                    <input
                        key={index}
                        type="datetime-local"
                        name="reminders"
                        className="calendar-app__task-input"
                        value={reminder}
                        onChange={handleReminderChange}
                    />
                ))}
                <button type="button" className="calendar-app__task-submit" aria-label="Add Reminder" onClick={handleAddReminder}>+</button>

                <button type="submit" className="calendar-app__task-submit" aria-label="Save Event">Save</button>
                <button type="button" className="calendar-app__task-submit" aria-label="Cancel Event" onClick={onClose}>Cancel</button>
            </form>
        </section>
    );
};

export default EventForm;