import React, { useState } from 'react';
import { createEvent as saveEvent } from '../services/EventService';

const CreateEvent = () => {
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await saveEvent({ title, date, time });
      alert('Event created successfully!');
      setTitle('');
      setDate('');
      setTime('');
    } catch (error) {
      console.error('Error creating event:', error);
      alert('Failed to create event.
' + error.message);
    }
  };

  return (
    <div>
      <h2>Create Event</h2>
      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="title">Title:</label>
          <input
            type="text"
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="date">Date:</label>
          <input
            type="date"
            id="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="time">Time:</label>
          <input
            type="time"
            id="time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
          />
        </div>
        <button type="submit">Create Event</button>
      </form>
    </div>
  );
};

export default CreateEvent;
```

This file defines a `CreateEvent` component in React that allows users to input an event title, date, and time. It uses React's `useState` hook to manage the state of these inputs. When the form is submitted, it prevents the default form submission behavior, sends an API call to the `saveEvent` function from the `EventService` module, and handles any errors that may occur during the process. Upon successful creation, it clears the form inputs and shows an alert to the user.