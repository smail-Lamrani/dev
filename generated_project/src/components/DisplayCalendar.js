import React from 'react';
import EventService from '../services/EventService';
import DayView from './DayView';
import WeekView from './WeekView';
import MonthView from './MonthView';

class DisplayCalendar extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      view: 'month', // default view
      date: new Date(),
      events: []
    };
    this.fetchEvents = this.fetchEvents.bind(this);
    this.changeView = this.changeView.bind(this);
    this.prevMonth = this.prevMonth.bind(this);
    this.nextMonth = this.nextMonth.bind(this);
    this.setSelectedDate = this.setSelectedDate.bind(this);
  }

  componentDidMount() {
    this.fetchEvents(this.state.date);
  }

  async fetchEvents(date) {
    try {
      const response = await EventService.getEventsForDate(date);
      this.setState({ events: response.data });
    } catch (error) {
      console.error('Error fetching events:', error);
    }
  }

  changeView(newView) {
    this.setState({ view: newView });
  }

  prevMonth() {
    this.setState((prevState) => ({
      date: new Date(prevState.date.getFullYear(), prevState.date.getMonth() - 1, prevState.date.getDate())
    }), () => this.fetchEvents(this.state.date));
  }

  nextMonth() {
    this.setState((prevState) => ({
      date: new Date(prevState.date.getFullYear(), prevState.date.getMonth() + 1, prevState.date.getDate())
    }), () => this.fetchEvents(this.state.date));
  }

  setSelectedDate(selectedDate) {
    this.setState({ date: selectedDate });
    this.fetchEvents(selectedDate);
  }

  renderDayView() {
    return <DayView date={this.state.date} onDateChange={this.setSelectedDate} events={this.state.events} />;
  }

  renderWeekView() {
    return <WeekView date={this.state.date} onDateChange={this.setSelectedDate} events={this.state.events} />;
  }

  renderMonthView() {
    return <MonthView date={this.state.date} onDateChange={this.setSelectedDate} events={this.state.events} />;
  }

  renderView() {
    switch (this.state.view) {
      case 'day':
        return this.renderDayView();
      case 'week':
        return this.renderWeekView();
      case 'month':
        return this.renderMonthView();
      default:
        return null;
    }
  }

  render() {
    return (
      <div className=".calendar-container">
        <div className="calendar-header">
          <button onClick={this.prevMonth}>Previous</button>
          <span>{this.state.date.toDateString()}</span>
          <button onClick={this.nextMonth}>Next</button>
        </div>
        <div className="view-selector">
          <button onClick={() => this.changeView('month')}>Month</button>
          <button onClick={() => this.changeView('week')}>Week</button>
          <button onClick={() => this.changeView('day')}>Day</button>
        </div>
        {this.renderView()}
      </div>
    );
  }
}

export default DisplayCalendar;