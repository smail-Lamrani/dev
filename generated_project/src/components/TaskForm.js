import React, { useState, useEffect } from 'react';
import { taskService } from '../services/taskService';

const TaskForm = ({ onSubmit, taskToEdit }) => {
  const [task, setTask] = useState({
    title: '',
    description: '',
    category: '',
    priority: 'low',
    deadline: '',
    reminder: ''
  });

  useEffect(() => {
    if (taskToEdit) {
      setTask(taskToEdit);
    }
  }, [taskToEdit]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setTask({
      ...task,
      [name]: value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (task.id) {
        await taskService.updateTask(task.id, task);
      } else {
        await taskService.createTask(task);
      }
      onSubmit();
      setTask({
        title: '',
        description: '',
        category: '',
        priority: 'low',
        deadline: '',
        reminder: ''
      });
    } catch (error) {
      console.error('Error submitting task:', error);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div>
        <label htmlFor="title">Title:</label>
        <input
          type="text"
          id="title"
          name="title"
          value={task.title}
          onChange={handleChange}
          required
        />
      </div>
      <div>
        <label htmlFor="description">Description:</label>
        <textarea
          id="description"
          name="description"
          value={task.description}
          onChange={handleChange}
        />
      </div>
      <div>
        <label htmlFor="category">Category:</label>
        <input
          type="text"
          id="category"
          name="category"
          value={task.category}
          onChange={handleChange}
        />
      </div>
      <div>
        <label htmlFor="priority">Priority:</label>
        <select
          id="priority"
          name="priority"
          value={task.priority}
          onChange={handleChange}
        >
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
      </div>
      <div>
        <label htmlFor="deadline">Deadline:</label>
        <input
          type="datetime-local"
          id="deadline"
          name="deadline"
          value={task.deadline}
          onChange={handleChange}
        />
      </div>
      <div>
        <label htmlFor="reminder">Reminder:</label>
        <input
          type="datetime-local"
          id="reminder"
          name="reminder"
          value={task.reminder}
          onChange={handleChange}
        />
      </div>
      <button type="submit">{task.id ? 'Update Task' : 'Create Task'}</button>
    </form>
  );
};

export default TaskForm;