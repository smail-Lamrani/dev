import axios from 'axios';

const API_URL = 'http://localhost:5000/api/auth'; // Adjust the URL to your backend server

const register = async (username, password, email) => {
    try {
        const response = await axios.post(`${API_URL}/register`, {
            username,
            password,
            email
        });
        return response.data;
    } catch (error) {
        console.error('Registration failed:', error);
        throw error.response ? error.response.data : error.message;
    }
};

const login = async (username, password) => {
    try {
        const response = await axios.post(`${API_URL}/login`, {
            username,
            password
        });
        if (response.data.token) {
            localStorage.setItem('user', JSON.stringify(response.data));
        }
        return response.data;
    } catch (error) {
        console.error('Login failed:', error);
        throw error.response ? error.response.data : error.message;
    }
};

const logout = () => {
    localStorage.removeItem('user');
};

const getCurrentUser = () => {
    return JSON.parse(localStorage.getItem('user'));
};

export default {
    register,
    login,
    logout,
    getCurrentUser
};