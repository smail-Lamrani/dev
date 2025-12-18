import React, { useState, useEffect } from 'react';
import { useParams, useHistory } from 'react-router-dom';
import moment from 'moment';
import Calendar from '../Calendar';

const WeeklyView = () => {
    const { startDate, endDate } = useParams();
    const history = useHistory();
    const [currentStartDate, setCurrentStartDate] = useState(startDate ? moment(startDate) : moment().startOf('week'));
    const [currentEndDate, setCurrentEndDate] = useState(endDate ? moment(endDate) : moment().endOf('week'));

    useEffect(() => {
        if (startDate && endDate) {
            setCurrentStartDate(moment(startDate));
            setCurrentEndDate(moment(endDate));
        } else {
            const startOfCurrentWeek = moment().startOf('week');
            const endOfCurrentWeek = moment().endOf('week');
            const path = `/weekly/${startOfCurrentWeek.format('YYYY-MM-DD')}/${endOfCurrentWeek.format('YYYY-MM-DD')}`;
            history.push(path);
        }
    }, [startDate, endDate, history]);

    const handlePrevWeek = () => {
        const newStartDate = currentStartDate.clone().subtract(1, 'weeks').startOf('week');
        const newEndDate = newStartDate.clone().endOf('week');
        setCurrentStartDate(newStartDate);
        setCurrentEndDate(newEndDate);
        const path = `/weekly/${newStartDate.format('YYYY-MM-DD')}/${newEndDate.format('YYYY-MM-DD')}`;
        history.push(path);
    };

    const handleNextWeek = () => {
        const newStartDate = currentStartDate.clone().add(1, 'weeks').startOf('week');
        const newEndDate = newStartDate.clone().endOf('week');
        setCurrentStartDate(newStartDate);
        setCurrentEndDate(newEndDate);
        const path = `/weekly/${newStartDate.format('YYYY-MM-DD')}/${newEndDate.format('YYYY-MM-DD')}`;
        history.push(path);
    };

    useEffect(() => {
        document.getElementById('prev-month').setAttribute('aria-label', 'Previous week');
        document.getElementById('next-month').setAttribute('aria-label', 'Next week');
        document.getElementById('current-month').innerText = `${currentStartDate.format('MMMM D, YYYY')} - ${currentEndDate.format('MMMM D, YYYY')}`;

        return () => {
            document.getElementById('prev-month').setAttribute('aria-label', 'Previous month');
            document.getElementById('next-month').setAttribute('aria-label', 'Next month');
        };
    }, [currentStartDate, currentEndDate]);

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
                    <Calendar view="weekly" startDate={currentStartDate} endDate={currentEndDate} />
                </div>
                <nav className="calendar-app__navigation" aria-label="Day navigation">
                    <ul className="calendar-app__nav-list">
                        <li className="calendar-app__nav-item"><button className="calendar-app__nav-button" id="prev-month" onClick={handlePrevWeek}>‹</button></li>
                        <li className="calendar-app__nav-item"><span className="calendar-app__current-month" id="current-month">{currentStartDate.format('MMMM D, YYYY')} - {currentEndDate.format('MMMM D, YYYY')}</span></li>
                        <li className="calendar-app__nav-item"><button className="calendar-app__nav-button" id="next-month" onClick={handleNextWeek}>›</button></li>
                    </ul>
                </nav>
            </section>
            <section className="calendar-app__tasks-section">
                <h2 className="calendar-app__tasks-title">Tasks for <span id="task-date-display"></span></h2>
                <form className="calendar-app__task-form" id="task-form" aria-label="Add new task">
                    <label htmlFor="task-input" className="calendar-app__task-label visually-hidden">Task Description</label>
                    <input type="text" id="task-input" className="calendar-app__task-input" placeholder="Add a task..." required />
                    <button type="submit" className="calendar-app__task-submit" aria-label="Add task" onClick={(e) => { e.preventDefault(); setShowEventForm(true); }}>+</button>
                </form>
                <ul className="calendar-app__task-list" id="task-list" aria-live="polite"></ul>
            </section>
        </main>
    );
};

export default WeeklyView;