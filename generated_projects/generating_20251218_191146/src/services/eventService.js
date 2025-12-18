import { getToken } from './authUtils';

const BASE_URL = '/api';

const getHeaders = () => ({
    'Content-Type': 'application/json',
    Authorization: `Bearer ${getToken()}`,
});

const fetchWithErrorHandling = async (url, options) => {
    const response = await fetch(url, options);
    if (!response.ok) {
        const errorData = await response.json();
        let errorMessage = errorData.message || 'An error occurred.';
        if (errorData.errors && Array.isArray(errorData.errors)) {
            errorMessage = errorData.errors.map(err => err.message).join('\n');
        }
        throw new Error(errorMessage);
    }
    return response;
};

export const getEvents = async () => {
    try {
        const response = await fetchWithErrorHandling(`${BASE_URL}/events`, {
            method: 'GET',
            headers: getHeaders(),
        });
        const data = await response.json();
        return data;
    } catch (error) {
        throw new Error(error.message);
    }
};

export const postEvent = async (event) => {
    try {
        const response = await fetchWithErrorHandling(`${BASE_URL}/events`, {
            method: 'POST',
            headers: getHeaders(),
            body: JSON.stringify(event),
        });
        const data = await response.json();
        return data;
    } catch (error) {
        throw new Error(error.message);
    }
};

export const putEvent = async (id, event) => {
    try {
        const response = await fetchWithErrorHandling(`${BASE_URL}/events/${id}`, {
            method: 'PUT',
            headers: getHeaders(),
            body: JSON.stringify(event),
        });
        const data = await response.json();
        return data;
    } catch (error) {
        throw new Error(error.message);
    }
};

export const deleteEvent = async (id) => {
    try {
        const response = await fetchWithErrorHandling(`${BASE_URL}/events/${id}`, {
            method: 'DELETE',
            headers: getHeaders(),
        });
        const data = await response.json();
        return data;
    } catch (error) {
        throw new Error(error.message);
    }
};