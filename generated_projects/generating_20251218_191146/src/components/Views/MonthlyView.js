import React, { useContext } from 'react';
import { EventContext } from '../../app';
import Calendar from '../Calendar';
import moment from 'moment';

const MonthlyView = () => {
    const { currentDate, setCurrentDate } = useContext(EventContext);

    const handlePrevMonth = () => {
        setCurrentDate(currentDate.clone().subtract(1, 'months'));
    };

    const handleNextMonth = () => {
        setCurrentDate(currentDate.clone().add(1, 'months'));
    };

    useEffect(() => {
        document.getElementById('prev-month').addEventListener('click', handlePrevMonth);
        document.getElementById('next-month').addEventListener('click', handleNextMonth);

        return () => {
            document.getElementById('prev-month').removeEventListener('click', handlePrevMonth);
            document.getElementById('next-month').removeEventListener('click', handleNextMonth);
        };
    }, [currentDate]);

    return (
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
                <Calendar view="monthly" currentDate={currentDate} setCurrentDate={setCurrentDate} />
            </div>
        </section>
    );
};

export default MonthlyView;