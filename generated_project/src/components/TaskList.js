import React, { useEffect, useState } from 'react';
import TaskItem from './TaskItem';
import taskService from '../services/taskService';

const TaskList = () => {
    const [tasks, setTasks] = useState([]);
    const [filteredTasks, setFilteredTasks] = useState([]);
    const [filterCriteria, setFilterCriteria] = useState({
        category: '',
        priority: '',
        deadline: ''
    });

    useEffect(() => {
        const fetchTasks = async () => {
            try {
                const tasksData = await taskService.readTasks();
                setTasks(tasksData);
                setFilteredTasks(tasksData);
            } catch (error) {
                console.error('Error fetching tasks:', error);
            }
        };

        fetchTasks();
    }, []);

    useEffect(() => {
        let filtered = tasks;

        if (filterCriteria.category) {
            filtered = filtered.filter(task => task.category === filterCriteria.category);
        }

        if (filterCriteria.priority) {
            filtered = filtered.filter(task => task.priority === filterCriteria.priority);
        }

        if (filterCriteria.deadline) {
            const deadlineDate = new Date(filterCriteria.deadline);
            filtered = filtered.filter(task => new Date(task.deadline) <= deadlineDate);
        }

        setFilteredTasks(filtered);
    }, [tasks, filterCriteria]);

    const handleDeleteTask = (taskId) => {
        const updatedTasks = tasks.filter(task => task.id !== taskId);
        setTasks(updatedTasks);
    };

    const handleUpdateTask = (updatedTask) => {
        const updatedTasks = tasks.map(task => (task.id === updatedTask.id ? updatedTask : task));
        setTasks(updatedTasks);
    };

    return (
        <div>
            <h2>Task List</h2>
            <div>
                <label>
                    Category:
                    <input
                        type="text"
                        value={filterCriteria.category}
                        onChange={(e) => setFilterCriteria({ ...filterCriteria, category: e.target.value })}
                    />
                </label>
                <label>
                    Priority:
                    <input
                        type="text"
                        value={filterCriteria.priority}
                        onChange={(e) => setFilterCriteria({ ...filterCriteria, priority: e.target.value })}
                    />
                </label>
                <label>
                    Deadline:
                    <input
                        type="date"
                        value={filterCriteria.deadline}
                        onChange={(e) => setFilterCriteria({ ...filterCriteria, deadline: e.target.value })}
                    />
                </label>
            </div>
            <ul>
                {filteredTasks.map(task => (
                    <TaskItem
                        key={task.id}
                        task={task}
                        onDelete={handleDeleteTask}
                        onUpdate={handleUpdateTask}
                    />
                ))}
            </ul>
        </div>
    );
};

export default TaskList;