import React, { useState, createContext, useEffect } from 'react';
import ReactDOM from 'react-dom';
import { BrowserRouter as Router, Route, Switch } from 'react-router-dom';
import MonthlyView from './components/MonthlyView';
import DailyView from './components/DailyView';
import WeeklyView from './components/WeeklyView';
import styles from './styles.css';

export const EventContext = createContext();

const EventProvider = ({ children }) => {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchEvents();
    }, []);

    const fetchEvents = async () => {
        try {
            setLoading(true);
            const response = await fetch('/api/events');
            if (!response.ok) {
                throw new Error('Failed to fetch events.');
            }
            const data = await response.json();
            setEvents(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const addEvent = async (newEvent) => {
        try {
            setLoading(true);
            const response = await fetch('/api/events', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newEvent),
            });
            if (!response.ok) {
                throw new Error('Failed to add event.');
            }
            const data = await response.json();
            setEvents([...events, data]);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const editEvent = async (id, updatedEvent) => {
        try {
            setLoading(true);
            const response = await fetch(`/api/events/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updatedEvent),
            });
            if (!response.ok) {
                throw new Error('Failed to update event.');
            }
            const data = await response.json();
            setEvents(events.map(event => (event._id === id ? data : event)));
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const deleteEvent = async (id) => {
        try {
            setLoading(true);
            const response = await fetch(`/api/events/${id}`, {
                method: 'DELETE',
            });
            if (!response.ok) {
                throw new Error('Failed to delete event.');
            }
            setEvents(events.filter(event => event._id !== id));
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <EventContext.Provider value={{ events, loading, error, addEvent, editEvent, deleteEvent }}>
            {children}
        </EventContext.Provider>
    );
};

const App = () => {
    return (
        <Router>
            <EventProvider>
                <div className="calendar-app">
                    <header className="calendar-app__header">
                        <h1 className="calendar-app__title">My Calendar</h1>
                        <nav className="calendar-app__navigation" aria-label="Main navigation">
                            <ul className="calendar-app__nav-list">
                                <li className="calendar-app__nav-item"><button className="calendar-app__nav-button" id="prev-month" aria-label="Previous month">‹</button></li>
                                <li className="calendar-app__nav-item"><span className="calendar-app__current-month" id="current-month"></span></li>
                                <li className="calendar-app__nav-item"><button className="calendar-app__nav-button" id="next-month" aria-label="Next month">›</button></li>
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
                            <div className="calendar-app__dates" id="calendar-dates"></div>
                            <Switch>
                                <Route path="/monthly">
                                    <MonthlyView />
                                </Route>
                                <Route path="/daily">
                                    <DailyView />
                                </Route>
                                <Route path="/weekly">
                                    <WeeklyView />
                                </Route>
                                <Route path="/">
                                    <MonthlyView />
                                </Route>
                            </Switch>
                        </section>
                        <section className="calendar-app__tasks-section">
                            <h2 className="calendar-app__tasks-title">Tasks for <span id="task-date-display"></span></h2>
                            <form className="calendar-app__task-form" id="task-form" aria-label="Add new task">
                                <label htmlFor="task-input" className="calendar-app__task-label visually-hidden">Task Description</label>
                                <input type="text" id="task-input" className="calendar-app__task-input" placeholder="Add a task..." required />
                                <button type="submit" className="calendar-app__task-submit" aria-label="Add task">+</button>
                            </form>
                            <ul className="calendar-app__task-list" id="task-list" aria-live="polite"></ul>
                        </section>
                    </main>
                    <footer className="calendar-app__footer">
                        <p className="calendar-app__footer-text">&copy; 2023 Calendar App</p>
                    </footer>
                </div>
            </EventProvider>
        </Router>
    );
};

ReactDOM.render(<App />, document.body);