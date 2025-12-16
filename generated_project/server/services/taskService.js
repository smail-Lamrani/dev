const Task = require('../models/Task');

const createTask = async (userId, taskData) => {
    try {
        const task = new Task({ ...taskData, userId });
        return await task.save();
    } catch (error) {
        throw new Error('Failed to create task');
    }
};

const readTasks = async (userId) => {
    try {
        return await Task.find({ userId });
    } catch (error) {
        throw new Error('Failed to read tasks');
    }
};

const updateTask = async (userId, taskId, updateData) => {
    try {
        const task = await Task.findOneAndUpdate(
            { _id: taskId, userId },
            { $set: updateData },
            { new: true }
        );
        if (!task) {
            throw new Error('Task not found or unauthorized');
        }
        return task;
    } catch (error) {
        throw new Error('Failed to update task');
    }
};

const deleteTask = async (userId, taskId) => {
    try {
        const result = await Task.deleteOne({ _id: taskId, userId });
        if (result.deletedCount === 0) {
            throw new Error('Task not found or unauthorized');
        }
        return { message: 'Task deleted successfully' };
    } catch (error) {
        throw new Error('Failed to delete task');
    }
};

module.exports = {
    createTask,
    readTasks,
    updateTask,
    deleteTask,
};