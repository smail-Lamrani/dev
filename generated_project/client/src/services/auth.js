import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api/auth';

export const registerUser = async ({ username, email, password }) => {
  try {
    const response = await axios.post(`${API_URL}/register`, { username, email, password });
    return response.data;
  } catch (error) {
    if (error.response && error.response.data.message) {
      throw Error(error.response.data.message);
    }
    throw Error('Register failed');
  }
};

export const loginUser = async ({ email, password }) => {
  try {
    const response = await axios.post(`${API_URL}/login`, { email, password });
    return response.data;
  } catch (error) {
    if (error.response && error.response.data.message) {
      throw Error(error.response.data.message);
    }
    throw Error('Login failed');
  }
};

export const validateToken = async (token) => {
  try {
    const response = await axios.get(`${API_URL}/validate`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    return response.data;
  } catch (error) {
    if (error.response && error.response.status === 401) {
      throw Error('Invalid token');
    }
    throw Error('Validation failed');
  }
};