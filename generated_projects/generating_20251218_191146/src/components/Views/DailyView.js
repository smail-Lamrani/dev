import React, { useState, useContext, useCallback, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { EventContext } from '../../app';
import Calendar from '../Calendar';
import moment from 'moment';

const DailyView = () => {
    const { currentDate, setCurrentDate } = useContext(EventContext);
    const { date } = useParams();
    const [selectedDate, setSelectedDate] = useState(date ? moment(date) : currentDate);
    const [allDayEvents, setAllDayEvents] = useState([]);
    const [timedEvents, setTimedEvents] = useState([]);

    const { events, addEvent, editEvent, deleteEvent } = useContext(EventContext);

    useEffect(() => {
        if (date) {
            setSelectedDate(moment(date));
        } else {
            setSelectedDate(currentDate);
        }
    }, [date, currentDate]);

    useEffect(() => {
        document.getElementById('task-date-display').innerText = selectedDate.format('dddd, MMMM D, YYYY');
    }, [selectedDate]);

    useEffect(() => {
        const filteredAllDay = events.filter(event => 
            moment(event.startDate).isSame(selectedDate, 'days') && 
            moment(event.endDate).isSame(selectedDate, 'days') &&
            event.allDay === true
        );
        const filteredTimed = events.filter(event => 
            (moment(event.startDate).isSame(selectedDate, 'days') || moment(event.endDate).isSame(selectedDate, 'days')) &&
            event.allDay !== true
        );
        setAllDayEvents(filteredAllDay);
        setTimedEvents(filteredTimed);
    }, [events, selectedDate]);

    const handlePrevDay = useCallback(() => {
        const newDate = selectedDate.clone().subtract(1, 'days');
        setSelectedDate(newDate);
        const path = `/daily/${newDate.format('YYYY-MM-DD')}`;
        window.history.pushState({}, '', path);
    }, [selectedDate]);

    const handleNextDay = useCallback(() => {
        const newDate = selectedDate.clone().add(1, 'days');
        setSelectedDate(newDate);
        const path = `/daily/${newDate.format('YYYY-MM-DD')}`;
        window.history.pushState({}, '', path);
    }, [selectedDate]);

    const renderEvents = (events) => {
        return events.map(event => (
            <li key={event._id} className="calendar-app__task-item" tabIndex="0">
                <span>{moment(event.startDate).format('hh:mm A')} - {moment(event.endDate).format('hh:mm A')}</span>
                <span>{event.title}</span>
                <button className="calendar-app__delete-task" onClick={() => handleDeleteEvent(event._id)}>×</button>
            </li>
        ));
    };

    const renderAllDayEvents = (events) => {
        return events.map(event => (
            <li key={event._id} className="calendar-app__task-item" tabIndex="0">
                <span>All Day - {event.title}</span>
                <button className="calendar-app__delete-task" onClick={() => handleDeleteEvent(event._id)}>×</button>
            </li>
        ));
    };

    const handleDeleteEvent = useCallback(async (id) => {
        try {
            await deleteEvent(id);
            filterEventsByDate(selectedDate);
        } catch (err) {
            console.error('Failed to delete event:', err.message);
        }
    }, [deleteEvent, selectedDate]);

    const filterEventsByDate = useCallback((date) => {
        const filteredAllDay = events.filter(event =>
            moment(event.startDate).isSame(date, 'days') &&
            moment(event.endDate).isSame(date, 'days') &&
            event.allDay === true
        );
        const filteredTimed = events.filter(event =>
            (moment(event.startDate).isSame(date, 'days') || moment(event.endDate).isSame(date, 'days')) &&
            event.allDay !== true
        );
        setAllDayEvents(filteredAllDay);
        setTimedEvents(filteredTimed);
    }, [events]);

    return (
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
                    <Calendar view="daily" currentDate={selectedDate} setCurrentDate={setSelectedDate} />
                </div>
                <nav className="calendar-app__navigation" aria-label="Day navigation">
                    <ul className="calendar-app__nav-list">
                        <li className="calendar-app__nav-item"><button className="calendar-app__nav-button" id="prev-month" aria-label="Previous day" onClick={handlePrevDay}>‹</button></li>
                        <li className="calendar-app__nav-item"><span className="calendar-app__current-month" id="current-month">{selectedDate.format('MMMM YYYY')}</span></li>
                        <li className="calendar-app__nav-item"><button className="calendar-app__nav-button" id="next-month" aria-label="Next day" onClick={handleNextDay}>›</button></li>
                    </ul>
                </nav>
            </section>
            <section className="calendar-app__tasks-section">
                <h2 className="calendar-app__tasks-title">All Day Events for <span id="task-date-display"></span></h2>
                <ul className="calendar-app__task-list" id="task-list" aria-live="polite">
                    {allDayEvents.length > 0 ? renderAllDayEvents(allDayEvents) : <li className="empty-state">No all-day events today.</li>}
                </ul>
                <h2 className="calendar-app__tasks-title">Timed Events for <span id="task-date-display"></span></h2>
                <form className="calendar-app__task-form" id="task-form" aria-label="Add new task">
                    <label htmlFor="task-input" className="calendar-app__task-label visually-hidden">Task Description</label>
                    <input type="text" id="task-input" className="calendar-app__task-input" placeholder="Add a task..." required />
                    <button type="submit" className="calendar-app__task-submit" aria-label="Add task" onClick={(e) => { e.preventDefault(); setShowEventForm(true); }}>+</button>
                </form>
                <ul className="calendar-app__task-list" id="task-list" aria-live="polite">
                    {timedEvents.length > 0 ? renderEvents(timedEvents) : <li className="empty-state">No timed events today.</li>}
                </ul>
            </section>
        </main>
    );
};

export default DailyView;