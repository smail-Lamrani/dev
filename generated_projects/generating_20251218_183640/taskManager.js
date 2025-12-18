class TaskManager {
    constructor() {
        this.tasks = [];
        this.currentId = 1;
        this.loadTasksFromLocalStorage();
    }

    addTask(taskDescription) {
        const task = {
            id: this.currentId++,
            description: taskDescription,
            completed: false
        };
        this.tasks.push(task);
        this.saveTasksToLocalStorage();
    }

    editTask(taskId, newDescription) {
        const task = this.tasks.find(t => t.id === taskId);
        if (task) {
            task.description = newDescription;
            this.saveTasksToLocalStorage();
        }
    }

    deleteTask(taskId) {
        this.tasks = this.tasks.filter(t => t.id !== taskId);
        this.saveTasksToLocalStorage();
    }

    toggleCompletion(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (task) {
            task.completed = !task.completed;
            this.saveTasksToLocalStorage();
        }
    }

    getTasks() {
        return this.tasks;
    }

    saveTasksToLocalStorage() {
        localStorage.setItem('tasks', JSON.stringify(this.tasks));
    }

    loadTasksFromLocalStorage() {
        const tasksJson = localStorage.getItem('tasks');
        if (tasksJson) {
            this.tasks = JSON.parse(tasksJson);
            if (this.tasks.length > 0) {
                this.currentId = this.tasks[this.tasks.length - 1].id + 1;
            }
        }
    }
}

export default TaskManager;