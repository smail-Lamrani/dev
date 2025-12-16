import axios from 'axios';
import AuthService from './AuthService';

const API_URL = 'http://localhost:3000/api/tasks';

const taskService = {
  getTasks: async () => {
    try {
      const response = await axios.get(API_URL, {
        headers: AuthService.getAuthHeader()
      });
      return response.data;
    } catch (error) {
      if (error.response) {
        console.error('Server responded with an error:', error.response.status, error.response.data);
        throw new Error(`Failed to fetch tasks: ${error.response.statusText}`);
      } else if (error.request) {
        console.error('No response received for the request:', error.request);
        throw new Error('No response received from the server');
      } else {
        console.error('Error setting up the request:', error.message);
        throw new Error('Failed to set up the request');
      }
    }
  },

  createTask: async (taskData) => {
    try {
      const response = await axios.post(API_URL, taskData, {
        headers: AuthService.getAuthHeader()
      });
      return response.data;
    } catch (error) {
      if (error.response) {
        console.error('Server responded with an error:', error.response.status, error.response.data);
        throw new Error(`Failed to create task: ${error.response.statusText}`);
      } else if (error.request) {
        console.error('No response received for the request:', error.request);
        throw new Error('No response received from the server');
      } else {
        console.error('Error setting up the request:', error.message);
        throw new Error('Failed to set up the request');
      }
    }
  },

  updateTask: async (taskId, updatedData) => {
    try {
      const response = await axios.put(`${API_URL}/${taskId}`, updatedData, {
        headers: AuthService.getAuthHeader()
      });
      return response.data;
    } catch (error) {
      if (error.response) {
        console.error('Server responded with an error:', error.response.status, error.response.data);
        throw new Error(`Failed to update task: ${error.response.statusText}`);
      } else if (error.request) {
        console.error('No response received for the request:', error.request);
        throw new Error('No response received from the server');
      } else {
        console.error('Error setting up the request:', error.message);
        throw new Error('Failed to set up the request');
      }
    }
  },

  deleteTask: async (taskId) => {
    try {
      const response = await axios.delete(`${API_URL}/${taskId}`, {
        headers: AuthService.getAuthHeader()
      });
      return response.data;
    } catch (error) {
      if (error.response) {
        console.error('Server responded with an error:', error.response.status, error.response.data);
        throw new Error(`Failed to delete task: ${error.response.statusText}`);
      } else if (error.request) {
        console.error('No response received for the request:', error.request);
        throw new Error('No response received from the server');
      } else {
        console.error('Error setting up the request:', error.message);
        throw new Error('Failed to set up the request');
      }
    }
  }
};

export default taskService;