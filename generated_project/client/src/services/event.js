import axios from 'axios';

const EVENT_API_URL = 'http://localhost:5000/api/events';

export const createEvent = async (eventData) => {
  try {
    const response = await axios.post(EVENT_API_URL, eventData);
    return response.data;
  } catch (error) {
    throw new Error('Failed to create event');
  }
};

export const updateEvent = async (eventId, eventData) => {
  try {
    const response = await axios.put(`${EVENT_API_URL}/${eventId}`, eventData);
    return response.data;
  } catch (error) {
    throw new Error('Failed to update event');
  }
};

export const deleteEvent = async (eventId) => {
  try {
    const response = await axios.delete(`${EVENT_API_URL}/${eventId}`);
    return response.data;
  } catch (error) {
    throw new Error('Failed to delete event');
  }
};

export const getEvents = async () => {
  try {
    const response = await axios.get(EVENT_API_URL);
    return response.data;
  } catch (error) {
    throw new Error('Failed to fetch events');
  }
};