import UserAuth from './UserAuth.js';
import TaskManager from './TaskManager.js';
import TasksFilter from './TasksFilter.js';

class App {
    constructor() {
        this.taskManager = new TaskManager();
        this.tasksFilter = new TasksFilter(this.taskManager);
        this.userAuthenticated = false;
    }

    async init() {
        try {
            this.userAuthenticated = await UserAuth.isAuthenticated();
            if (!this.userAuthenticated) {
                this.renderLoginRegisterForms();
            } else {
                this.loadAndRenderTasks();
                this.setupEventListeners();
            }
        } catch (error) {
            console.error('Error initializing app:', error);
            this.userAuthenticated = false;
            this.renderLoginRegisterForms();
        }
    }

    renderLoginRegisterForms() {
        const loginForm = document.querySelector('.auth__form--login');
        const registerForm = document.querySelector('.auth__form--register');
        const taskContainer = document.getElementById('tasks');

        loginForm.style.display = 'block';
        registerForm.style.display = 'block';
        taskContainer.style.display = 'none';

        document.querySelector('.auth__form--login .auth__button').addEventListener('click', this.handleLogin.bind(this));
        document.querySelector('.auth__form--register .auth__button').addEventListener('click', this.handleRegistration.bind(this));
    }

    async handleLogin(event) {
        event.preventDefault();
        const formData = new FormData(document.querySelector('.auth__form--login'));
        const username = formData.get('username');
        const password = formData.get('password');

        try {
            await UserAuth.login(username, password);
            this.userAuthenticated = true;
            this.loadAndRenderTasks();
            this.setupEventListeners();
        } catch (error) {
            console.error('Login error:', error);
            alert('Invalid username or password.');
        }
    }

    async handleRegistration(event) {
        event.preventDefault();
        const formData = new FormData(document.querySelector('.auth__form--register'));
        const username = formData.get('username');
        const password = formData.get('password');

        try {
            await UserAuth.register(username, password);
            alert('Registration successful. Please log in.');
        } catch (error) {
            console.error('Registration error:', error);
            alert('Registration failed. Please try again.');
        }
    }

    loadAndRenderTasks() {
        this.taskManager.loadTasksFromLocalStorage();
        this.tasksFilter.renderTasks(this.taskManager.tasks);
    }

    setupEventListeners() {
        document.getElementById('task-form').addEventListener('submit', this.handleTaskFormSubmission.bind(this));
        document.addEventListener('click', (event) => {
            if (event.target.classList.contains('edit-button')) {
                this.handleEditButtonClick(event);
            } else if (event.target.classList.contains('delete-link')) {
                this.handleDeleteLinkClick(event);
            }
        });
        document.addEventListener('change', (event) => {
            if (event.target.classList.contains('task-checkbox')) {
                this.handleCheckboxChange(event);
            }
        });
        document.querySelector('[data-filter="all"]').addEventListener('click', this.filterAllTasks.bind(this));
        document.querySelector('[data-filter="complete"]').addEventListener('click', this.filterCompleteTasks.bind(this));
        document.querySelector('[data-filter="incomplete"]').addEventListener('click', this.filterIncompleteTasks.bind(this));
    }

    handleTaskFormSubmission(event) {
        event.preventDefault();
        const formData = new FormData(document.getElementById('task-form'));
        const taskDescription = formData.get('description');

        if (taskDescription.trim()) {
            const newTask = this.taskManager.addTask(taskDescription.trim());
            this.tasksFilter.renderTasks(this.taskManager.tasks);
            document.getElementById('task-form').reset();
        } else {
            alert('Please enter a task description.');
        }
    }

    handleEditButtonClick(event) {
        const taskId = event.target.getAttribute('data-id');
        const updatedTaskDescription = prompt('Enter the updated task description:');
        if (updatedTaskDescription && updatedTaskDescription.trim()) {
            this.taskManager.editTask(taskId, updatedTaskDescription.trim());
            this.tasksFilter.renderTasks(this.taskManager.tasks);
        }
    }

    handleDeleteLinkClick(event) {
        event.preventDefault();
        const taskId = event.target.getAttribute('data-id');
        if (confirm('Are you sure you want to delete this task?')) {
            this.taskManager.deleteTask(taskId);
            this.tasksFilter.renderTasks(this.taskManager.tasks);
        }
    }

    handleCheckboxChange(event) {
        const taskId = event.target.getAttribute('data-id');
        this.taskManager.toggleCompletion(taskId, event.target.checked);
        this.tasksFilter.renderTasks(this.taskManager.tasks);
    }

    filterAllTasks() {
        this.tasksFilter.filterAll();
        this.tasksFilter.renderTasks(this.taskManager.tasks);
    }

    filterCompleteTasks() {
        this.tasksFilter.filterComplete();
        this.tasksFilter.renderTasks(this.taskManager.tasks);
    }

    filterIncompleteTasks() {
        this.tasksFilter.filterIncomplete();
        this.tasksFilter.renderTasks(this.taskManager.tasks);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const app = new App();
    app.init();
});