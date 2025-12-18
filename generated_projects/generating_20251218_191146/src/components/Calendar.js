import React, { useState, useCallback, useEffect } from 'react';
import { EventContext } from '../app';
import EventForm from './EventForm';
import { getEvents as fetchEvents, postEvent, putEvent, deleteEvent } from '../services/eventService';
import moment from 'moment';

const Calendar = ({ view }) => {
    const { events, addEvent, editEvent, deleteEvent } = React.useContext(EventContext);
    const [currentDate, setCurrentDate] = useState(moment());
    const [ selectedDate, setSelectedDate] = useState(moment());
    const [filteredEvents, setFilteredEvents] = useState([]);
    const [showEventForm, setShowEventForm] = useState(false);
    const [editingEvent, setEditingEvent] = useState(null);

    const handleDateClick = useCallback((date) => {
        setSelectedDate(date);
        filterEventsByDate(date);
    }, []);

    const filterEventsByDate = useCallback((date) => {
        const filtered = events.filter(event =>
            moment(event.startDate).isSame(date, 'days') ||
            moment(event.endDate).isSame(date, 'days') ||
            (moment(event.startDate).isBefore(date, 'days') && moment(event.endDate).isAfter(date, 'days'))
        );
        setFilteredEvents(filtered);
    }, [events]);

    const handlePrev = useCallback(() => {
        if (view === 'monthly') {
            setCurrentDate(currentDate.clone().subtract(1, 'months'));
        } else if (view === 'weekly') {
            setCurrentDate(currentDate.clone().subtract(1, 'weeks'));
        } else if (view === 'daily') {
            setCurrentDate(currentDate.clone().subtract(1, 'days'));
        }
        filterEventsByDate(selectedDate);
    }, [view, currentDate, filterEventsByDate, selectedDate]);

    const handleNext = useCallback(() => {
        if (view === 'monthly') {
            setCurrentDate(currentDate.clone().add(1, 'months'));
        } else if (view === 'weekly') {
            setCurrentDate(currentDate.clone().add(1, 'weeks'));
        } else if (view === 'daily') {
            setCurrentDate(currentDate.clone().add(1, 'days'));
        }
        filterEventsByDate(selectedDate);
    }, [view, currentDate, filterEventsByDate, selectedDate]);

    const handleEventFormClose = useCallback(() => {
        setShowEventForm(false);
        setEditingEvent(null);
    }, []);

    const handleAddEvent = useCallback(async (newEvent) => {
        try {
            const event = await postEvent(newEvent);
            addEvent(event);
            handleDateClick(selectedDate);
            setShowEventForm(false);
        } catch (err) {
            console.error('Failed to add event:', err.message);
        }
    }, [addEvent, handleDateClick, selectedDate]);

    const handleEditEvent = useCallback(async (id, updatedEvent) => {
        try {
            const event = await putEvent(id, updatedEvent);
            editEvent(id, event);
            handleDateClick(selectedDate);
            setShowEventForm(false);
            setEditingEvent(null);
        } catch (err) {
            console.error('Failed to edit event:', err.message);
        }
    }, [editEvent, handleDateClick, selectedDate]);

    const handleDeleteEvent = useCallback(async (id) => {
        try {
            await deleteEvent(id);
            deleteEvent(id);
            filterEventsByDate(selectedDate);
        } catch (err) {
            console.error('Failed to delete event:', err.message);
        }
    }, [deleteEvent, filterEventsByDate, selectedDate]);

    useEffect(() => {
        const updateCalendar = async () => {
            try {
                const fetchedEvents = await fetchEvents();
                addEvent(fetchedEvents);
                filterEventsByDate(selectedDate);
            } catch (err) {
                console.error('Failed to fetch events:', err.message);
            }
        };

        updateCalendar();
    }, [addEvent, filterEventsByDate, selectedDate]);

    useEffect(() => {
        document.getElementById('current-month').innerText = currentDate.format('MMMM YYYY');
        document.getElementById('task-date-display').innerText = selectedDate.format(view === 'daily' ? 'dddd, MMMM D, YYYY' : 'MMMM YYYY');
    }, [currentDate, selectedDate, view]);

    const renderDates = () => {
        const startOfMonth = currentDate.clone().startOf('month').startOf('week');
        const endOfMonth = currentDate.clone().endOf('month').endOf('week');
        const dates = [];
        let date = startOfMonth;

        while (date <= endOfMonth) {
            dates.push(
                <div
                    key={date.toString()}
                    onClick={() => handleDateClick(date)}
                    className={`calendar-app__date ${date.month() !== currentDate.month() ? 'calendar-app__date--disabled' : ''} ${date.isSame(selectedDate, 'days') ? 'calendar-app__date--selected' : ''}`}
                    disabled={date.month() !== currentDate.month()}
                >
                    {date.format('D')}
                </div>
            );
            date = date.clone().add(1, 'day');
        }

        return dates;
    };

    const renderEvents = () => {
        return filteredEvents.map(event => (
            <li key={event._id} className="calendar-app__task-item" tabIndex="0">
                <span>{event.title}</span>
                <button className="calendar-app__delete-task" onClick={() => handleDeleteEvent(event._id)}>×</button>
            </li>
        ));
    };

    return (
        <>
            <header className="calendar-app__header">
                <h1 className="calendar-app__title">My Calendar</h1>
                <nav className="calendar-app__navigation" aria-label="Main navigation">
                    <ul className="calendar-app__nav-list">
                        <li className="calendar-app__nav-item"><button className="calendar-app__nav-button" id="prev-month" aria-label="Previous month" onClick={handlePrev}>‹</button></li>
                        <li className="calendar-app__nav-item"><span className="calendar-app__current-month" id="current-month"></span></li>
                        <li className="calendar-app__nav-item"><button className="calendar-app__nav-button" id="next-month" aria-label="Next month" onClick={handleNext}>›</button></li>
                    </ul>
                </nav>
            </header>
            <main className="calendar-app__main">
                <section className="calendar-app__section">
                    <div className="calendar-app__weekdays" aria-hidden="true">
                        <div className="calendar-app__weekday">Sun</div>
                        <div className="calendar-app__weekday">Mon</div>
                        <div className="calendar-app__weekday">Tue</div>
                        <div className="calendar-app__weekday">Wed</div>
                        <div className="calendar-app__weekday">Thu</div>
                        <div className="calendar-app__weekday">Fri</div>
                        <div className="calendar-app__weekday">Sat</div>
                    </div>
                    <div className="calendar-app__dates" id="calendar-dates">
                        {renderDates()}
                    </div>
                </section>
                <section className="calendar-app__tasks-section">
                    <h2 className="calendar-app__tasks-title">Tasks for <span id="task-date-display"></span></h2>
                    <form className="calendar-app__task-form" id="task-form" aria-label="Add new task">
                        <label htmlFor="task-input" className="calendar-app__task-label visually-hidden">Task Description</label>
                        <input type="text" id="task-input" className="calendar-app__task-input" placeholder="Add a task..." required />
                        <button type="submit" className="calendar-app__task-submit" aria-label="Add task" onClick={(e) => { e.preventDefault(); setShowEventForm(true); }}>+</button>
                    </form>
                    <ul className="calendar-app__task-list" id="task-list" aria-live="polite">
                        {renderEvents()}
                    </ul>
                </section>
            </main>
            {showEventForm && (
                <EventForm
                    onClose={handleEventFormClose}
                    onSubmit={editingEvent ? (updatedEvent) => handleEditEvent(editingEvent._id, updatedEvent) : handleAddEvent}
                    event={editingEvent}
                />
            )}
        </>
    );
};

export default Calendar;