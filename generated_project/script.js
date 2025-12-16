const formatDate = (date) => {
    const options = { year: 'numeric', month: '2-digit', day: '2-digit' };
    return new Intl.DateTimeFormat('en-US', options).format(new Date(date));
};

const validateInput = (input, type) => {
    if (type === 'string') {
        return typeof input === 'string' && input.trim().length > 0;
    } else if (type === 'date') {
        return input instanceof Date && !isNaN(input);
    } else if (type === 'number') {
        return typeof input === 'number' && !isNaN(input);
    } else if (type === 'percentage') {
        return typeof input === 'number' && input >= 0 && input <= 100;
    }
    return false;
};

class Task {
    constructor(id, description, category, priority, completed) {
        this.id = id;
        this.description = description;
        this.category = category;
        this.priority = priority;
        this.completed = completed;
        this.startDate = new Date();
        this.endDate = new Date();
        this.status = completed ? 'completed' : 'in-progress';
        this.percentageComplete = completed ? 100 : 0;
    }
}

let tasks = [];

const createTask = (description, category, priority, completed = false) => {
    const id = tasks.length + 1;

    if (validateInput(description, 'string') &&
        validateInput(category, 'string') &&
        validateInput(priority, 'number')) {

        const newTask = new Task(id, description, category, priority, completed);
        tasks.push(newTask);
        console.log('Task added:', newTask);
        sortTasks();
        displayTasks(tasks);
    } else {
        console.error('Invalid input provided.');
    }
};

const editTask = (taskId, taskDetails) => {
    const taskIndex = tasks.findIndex(task => task.id === taskId);
    if (taskIndex !== -1) {
        const task = tasks[taskIndex];

        if (validateInput(taskDetails.description, 'string')) {
            task.description = taskDetails.description;
        }

        if (validateInput(taskDetails.category, 'string')) {
            task.category = taskDetails.category;
        }

        if (validateInput(taskDetails.priority, 'number')) {
            task.priority = taskDetails.priority;
        }

        console.log('Task updated:', task);
        sortTasks();
        displayTasks(tasks);
        updateCalendarWithTasks();
    } else {
        console.error('Task not found with ID:', taskId);
    }
};

const deleteTask = (taskId) => {
    tasks = tasks.filter(task => task.id !== taskId);
    console.log('Task deleted with ID:', taskId);
    displayTasks(tasks);
    updateCalendarWithTasks();
};

const toggleCompletion = (event) => {
    const taskId = parseInt(event.target.getAttribute('data-taskid'), 10);
    const taskIndex = tasks.findIndex(task => task.id === taskId);
    if (taskIndex !== -1) {
        const task = tasks[taskIndex];
        task.completed = !task.completed;
        task.percentageComplete = task.completed ? 100 : 0;
        task.status = task.completed ? 'completed' : 'in-progress';
        console.log('Task completion toggled:', task);
        sortTasks();
        updateTaskUI(task);
        updateCalendarWithTasks();
    } else {
        console.error('Task not found with ID:', taskId);
    }
};

const updateTaskUI = (task) => {
    const taskDiv = document.getElementById(`task-${task.id}`);

    if (taskDiv) {
        taskDiv.innerHTML = `
            <h3>${task.description}</h3>
            <p><strong>ID:</strong> ${task.id}</p>
            <p><strong>Category:</strong> ${task.category}</p>
            <p><strong>Priority:</strong> ${task.priority}</p>
            <p><strong>Status:</strong> ${task.completed ? 'Completed' : 'In-Progress'}</p>
            <p><strong>Progress:</strong> \u{1F876} ${task.percentageComplete}%</p>
            <button onclick="deleteTask(${task.id})">Delete</button>
            <button id="editTaskButton" data-taskid="${task.id}">Edit</button>
            <button id="toggleStatusButton" data-taskid="${task.id}">Toggle Completion</button>
            <button onclick="setPercentageComplete(${task.id}, 50)">Set 50%</button>
            <button onclick="setPercentageComplete(${task.id}, 100)">Set 100%</button>
        `;
    }
};

const sortTasks = () => {
    tasks.sort((a, b) => {
        if (a.priority !== b.priority) {
            return b.priority - a.priority;
        }
        return a.category.localeCompare(b.category);
    });
};

const setupEventListeners = () => {
    document.getElementById('taskName').addEventListener('input', function(event) {
        if (!validateInput(event.target.value, 'string')) {
            event.target.setCustomValidity('Task name must be a valid string.');
        } else {
            event.target.setCustomValidity('');
        }
    });

    document.getElementById('category').addEventListener('input', function(event) {
        if (!validateInput(event.target.value, 'string')) {
            event.target.setCustomValidity('Category must be a valid string.');
        } else {
            event.target.setCustomValidity('');
        }
    });

    document.getElementById('priority').addEventListener('input', function(event) {
        const priorityValue = parseFloat(event.target.value);
        if (!validateInput(priorityValue, 'number')) {
            event.target.setCustomValidity('Priority must be a valid number.');
        } else {
            event.target.setCustomValidity('');
        }
    });

    document.getElementById('createTaskButton').addEventListener('click', function(event) {
        event.preventDefault();
        const description = document.getElementById('taskName').value.trim();
        const category = document.getElementById('category').value.trim();
        const priority = parseFloat(document.getElementById('priority').value);

        createTask(description, category, priority);
    });

    document.addEventListener('click', function(event) {
        if (event.target && event.target.id === 'editTaskButton') {
            const taskId = parseInt(event.target.getAttribute('data-taskid'), 10);
            const description = prompt('Enter new task description:', tasks.find(task => task.id === taskId).description);
            const category = prompt('Enter new category:', tasks.find(task => task.id === taskId).category);
            const priority = parseFloat(prompt('Enter new priority:', tasks.find(task => task.id === taskId).priority));

            if (taskId && description && category && priority) {
                const taskDetails = {
                    description: description.trim(),
                    category: category.trim(),
                    priority: priority
                };
                editTask(taskId, taskDetails);
            }
        }

        if (event.target && event.target.id === 'toggleStatusButton') {
            toggleCompletion(event);
        }

        if (event.target && event.target.id.includes('setProgressButton-')) {
            const taskId = event.target.id.split('-')[1];
            const percentageComplete = parseFloat(promt('Enter new percentage complete (0-100):', tasks.find(task => task.id === parseInt(taskId)).percentageComplete));

            if (isValidPercentage(percentageComplete)) {
                setPercentageComplete(parseInt(taskId), percentageComplete);
            }
        }
    });
};

const setPercentageComplete = (taskId, percentageComplete) => {
    const taskIndex = tasks.findIndex(task => task.id === taskId);
    if (taskIndex !== -1) {
        const task = tasks[taskIndex];
        task.percentageComplete = percentageComplete;
        task.completed = percentageComplete === 100;
        task.status = task.completed ? 'completed' : 'in-progress';
        console.log('Task percentage complete updated:', task);
        sortTasks();
        updateTaskUI(task);
        updateCalendarWithTasks();
    } else {
        console.error('Task not found with ID:', taskId);
    }
};

const addTaskUI = (task) => {
    const tasksContainer = document.getElementById('tasks-container');

    const taskDiv = document.createElement('div');
    taskDiv.classList.add('task');
    taskDiv.id = `task-${task.id}`;

    const taskTemplate = `
        <h3>${task.description}</h3>
        <p><strong>ID:</strong> ${task.id}</p>
        <p><strong>Category:</strong> ${task.category}</p>
        <p><strong>Priority:</strong> ${task.priority}</p>
        <p><strong>Status:</strong> ${task.completed ? 'Completed' : 'In-Progress'}</p>
        <p><strong>Progress:</strong> \u{1F876} ${task.percentageComplete}%</p>
        <button onclick="deleteTask(${task.id})">Delete</button>
        <button id="editTaskButton" data-taskid="${task.id}">Edit</button>
        <button id="toggleStatusButton" data-taskid="${task.id}">Toggle Completion</button>
        <button id="setProgressButton-${task.id}" data-percentage="50">Set 50%</button>
        <button id="setProgressButton-${task.id}" data-percentage="100">Set 100%</button>
    `;

    taskDiv.innerHTML = taskTemplate;
    tasksContainer.appendChild(taskDiv);
};

const displayTasks = (tasks) => {
    const tasksContainer = document.getElementById('tasks-container');
    tasksContainer.innerHTML = '';

    tasks.forEach(addTaskUI);
};

const syncTaskDataWithCalendar = (tasks) => {
    clearCalendarEvents();
    tasks.forEach((task) => {
        // Actual implementation depends on available calendar libraries
        console.log(`Event added to calendar: ID=${task.id}, Description=${task.description}, Start=${task.startDate}, End=${task.endDate}`);
    });
};

const updateCalendarWithTasks = () => {
    syncTaskDataWithCalendar(tasks);
};

const clearCalendarEvents = () => {
    console.log('Calendar events cleared.');
};

const isValidPercentage = (percentage) => {
    return percentage >= 0 && percentage <= 100;
};

document.addEventListener('DOMContentLoaded', () => {
    setupEventListeners();
    displayTasks(tasks);
    updateCalendarWithTasks();
});