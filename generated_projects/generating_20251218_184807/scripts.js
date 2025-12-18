class TaskItem {
    constructor(id, name, category, isComplete = false) {
        this.id = id;
        this.name = name;
        this.category = category;
        this.isComplete = isComplete;
    }
}

class TaskManager {
    constructor() {
        this.tasks = JSON.parse(localStorage.getItem('tasks')) || [];
        this.bindEvents();
        this.renderTasks();
    }

    bindEvents() {
        document.getElementById('task-form').addEventListener('submit', this.handleAddTask.bind(this));
        document.getElementById('task-list').addEventListener('click', this.handleTaskAction.bind(this));
        document.getElementById('edit-form').addEventListener('submit', this.handleUpdateTask.bind(this));
        document.getElementById('modal-close').addEventListener('click', this.closeModal.bind(this));
        document.getElementById('task-list').addEventListener('dragstart', this.handleDragStart.bind(this));
        document.getElementById('task-list').addEventListener('dragover', this.handleDragOver.bind(this));
        document.getElementById('task-list').addEventListener('drop', this.handleDrop.bind(this));
    }

    handleAddTask(event) {
        event.preventDefault();
        const nameInput = document.getElementById('task-input');
        const name = nameInput.value.trim();

        if (!name) {
            this.showError('Task name cannot be empty.');
            return;
        }

        const newTask = new TaskItem(Date.now(), name, 'General');
        this.tasks.push(newTask);
        this.saveTasks();
        this.renderTasks();
        nameInput.value = '';
        nameInput.focus();
    }

    handleTaskAction(event) {
        const target = event.target;
        if (target.classList.contains('todo-app__task-edit')) {
            this.editTask(target.dataset.id);
        } else if (target.classList.contains('todo-app__task-delete')) {
            this.deleteTask(target.dataset.id);
        } else if (target.classList.contains('todo-app__task-complete')) {
            this.markTaskCompleted(target.dataset.id);
        }
    }

    editTask(id) {
        const task = this.tasks.find(task => task.id === parseInt(id));
        document.getElementById('edit-task-input').value = task.name;
        document.getElementById('modal').setAttribute('aria-hidden', 'false');
        document.getElementById('edit-form').dataset.id = id;
    }

    handleUpdateTask(event) {
        event.preventDefault();
        const id = event.target.dataset.id;
        const newName = document.getElementById('edit-task-input').value.trim();

        if (!newName) {
            this.showError('Updated task name cannot be empty.');
            return;
        }

        this.updateTask(id, newName, 'General', false);
        this.closeModal();
    }

    closeModal() {
        document.getElementById('modal').setAttribute('aria-hidden', 'true');
        document.getElementById('edit-task-input').value = '';
    }

    deleteTask(id) {
        this.tasks = this.tasks.filter(task => task.id !== parseInt(id));
        this.saveTasks();
        this.renderTasks();
    }

    markTaskCompleted(id) {
        this.updateTask(id, null, null, true);
    }

    updateTask(id, name, category, isComplete) {
        this.tasks = this.tasks.map(task => 
            task.id === parseInt(id) ? { ...task, name: name ?? task.name, category: category ?? task.category, isComplete: isComplete ?? task.isComplete } : task
        );
        this.saveTasks();
        this.renderTasks();
    }

    saveTasks() {
        localStorage.setItem('tasks', JSON.stringify(this.tasks));
    }

    renderTasks() {
        const taskList = document.getElementById('task-list');
        taskList.innerHTML = '';
        if (this.tasks.length === 0) {
            taskList.classList.add('empty-state');
            taskList.textContent = 'No tasks to display.';
        } else {
            taskList.classList.remove('empty-state');
            this.tasks.forEach(task => {
                const taskElement = document.createElement('li');
                taskElement.className = 'task-item';
                taskElement.draggable = 'true';
                taskElement.setAttribute('data-id', task.id);

                const taskContent = document.createElement('div');
                taskContent.className = 'task-info';

                const taskName = document.createElement('span');
                taskName.textContent = task.name;
                taskName.style.textDecoration = task.isComplete ? 'line-through' : 'none';
                taskName.classList.add('task-name');

                const taskActions = document.createElement('div');
                taskActions.className = 'task-actions';

                const taskCompleteButton = document.createElement('button');
                taskCompleteButton.className = `todo-app__button todo-app__button--${task.isComplete ? 'secondary' : 'primary'}`;
                taskCompleteButton.textContent = task.isComplete ? 'Undo' : 'Complete';
                taskCompleteButton.setAttribute('data-id', task.id);
                taskCompleteButton.classList.add('todo-app__task-complete');

                const taskEditButton = document.createElement('button');
                taskEditButton.className = 'todo-app__button todo-app__button--secondary';
                taskEditButton.textContent = 'Edit';
                taskEditButton.setAttribute('data-id', task.id);
                taskEditButton.classList.add('todo-app__task-edit');

                const taskDeleteButton = document.createElement('button');
                taskDeleteButton.className = 'todo-app__button todo-app__button--negative';
                taskDeleteButton.textContent = 'Delete';
                taskDeleteButton.setAttribute('data-id', task.id);
                taskDeleteButton.classList.add('todo-app__task-delete');

                taskElement.appendChild(taskContent);
                taskContent.appendChild(taskName);
                taskElement.appendChild(taskActions);
                taskActions.appendChild(taskCompleteButton);
                taskActions.appendChild(taskEditButton);
                taskActions.appendChild(taskDeleteButton);

                taskList.appendChild(taskElement);
            });
        }
    }

    handleDragStart(event) {
        event.dataTransfer.setData('text/plain', event.target.getAttribute('data-id'));
    }

    handleDragOver(event) {
        event.preventDefault();
        event.dataTransfer.dropEffect = 'move';
    }

    handleDrop(event) {
        event.preventDefault();
        const id = event.dataTransfer.getData('text/plain');
        const dragIndex = this.tasks.findIndex(task => task.id === parseInt(id));
        const dropIndex = Array.from(event.target.closest('ul').children).indexOf(event.target.closest('li'));

        if (dragIndex !== dropIndex) {
            this.tasks.splice(dropIndex, 0, this.tasks.splice(dragIndex, 1)[0]);
            this.saveTasks();
            this.renderTasks();
        }
    }

    showError(message) {
        const errorMessage = document.createElement('div');
        errorMessage.className = 'error-message';
        errorMessage.textContent = message;
        errorMessage.style.color = 'var(--color-error)';
        errorMessage.style.marginTop = 'var(--spacing-md)';
        document.getElementById('task-form').appendChild(errorMessage);

        setTimeout(() => {
            errorMessage.remove();
        }, 3000);
    }
}

const app = new TaskManager();