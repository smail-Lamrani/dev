import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEdit, faTrash } from '@fortawesome/free-solid-svg-icons';
import taskService from '../../services/taskService';

const TaskItem = ({ task, onTaskUpdated, onTaskDeleted }) => {

  const handleEditClick = () => {
    taskService.editTask(task.id)
      .then(updatedTask => {
        onTaskUpdated(updatedTask);
      })
      .catch(error => {
        console.error('Error editing task:', error);
      });
  };

  const handleDeleteClick = () => {
    taskService.deleteTask(task.id)
      .then(() => {
        onTaskDeleted(task.id);
      })
      .catch(error => {
        console.error('Error deleting task:', error);
      });
  };

  return (
    <div className="task-item">
      <span>{task.title}</span>
      <span>{task.description}</span>
      <button onClick={handleEditClick}>
        <FontAwesomeIcon icon={faEdit} />
      </button>
      <button onClick={handleDeleteClick}>
        <FontAwesomeIcon icon={faTrash} />
      </button>
    </div>
  );
};

export default TaskItem;