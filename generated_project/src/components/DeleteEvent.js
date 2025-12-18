import React, { useState } from 'react';
import EventService from '../services/EventService';

const DeleteEvent = ({ eventId, onDelete }) => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleDelete = async () => {
        try {
            setLoading(true);
            await EventService.deleteEvent(eventId);
            onDelete(eventId);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div>
            {loading ? (
                <button disabled>Loading...</button>
            ) : error ? (
                <p>Error deleting event: {error}</p>
            ) : (
                <button onClick={handleDelete}>Delete Event</button>
            )}
        </div>
    );
};

export default DeleteEvent;