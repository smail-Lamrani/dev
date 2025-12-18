import React, { useState, useEffect } from 'react';
import moment from 'moment';
import { useParams, useHistory } from 'react-router-dom';
import EventService from '../services/EventService';

const EditEvent = () => {
  const [eventTitle, setEventTitle] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [eventTime, setEventTime] = useState('');

  const { id } = useParams();
  const history = useHistory();

  useEffect(() => {
    const fetchEventData = async () => {
      try {
        const response = await EventService.getEventById(id);
        setEventTitle(response.title);
        setEventDate(moment(response.date).format('YYYY-MM-DD'));
        setEventTime(moment(response.time).format('HH:mm'));
      } catch (error) {
        console.error('Error fetching event data:', error);
      }
    };

    fetchEventData();
  }, [id]);

  const handleTitleChange = (e) => {
    setEventTitle(e.target.value);
  };

  const handleDateChange = (e) => {
    setEventDate(e.target.value);
  };

  const handleTimeChange = (e) => {
    setEventTime(e.target.value);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const eventData = {
        title: eventTitle,
        date: eventDate,
        time: eventTime,
      };

      await EventService.updateEvent(id, eventData);
      history.push('/events');
    } catch (error) {
      console.error('Error updating event data:', error);
    }
  };

  return (
    <div>
      <h1>Edit Event</h1>
      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="title">Title:</label>
          <input
            type="text"
            id="title"
            name="title"
            value={eventTitle}
            onChange={handleTitleChange}
            required
          />
        </div>
        <div>
          <label htmlFor="date">Date:</label>
          <input
            type="date"
            id="date"
            name="date"
            value={eventDate}
            onChange={handleDateChange}
            required
          />
        </div>
        <div>
          <label htmlFor="time">Time:</label>
          <input
            type="time"
            id="time"
            name="time"
            value={eventTime}
            onChange={handleTimeChange}
            required
          />
        </div>
        <button type="submit">Save Changes</button>
      </form>
    </div>
  );
};

export default EditEvent;