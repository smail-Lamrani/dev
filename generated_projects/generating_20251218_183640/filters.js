import TaskManager from './taskManager.js';

class TasksFilter {
  constructor(taskManager) {
    this.taskManager = taskManager;
    this.tasksContainer = document.querySelector('.tasks__list');
  }

  filterTasks(filterCriteria) {
    const tasks = this.taskManager.getTasks();
    const filteredTasks = tasks.filter(task => filterCriteria(task));
    this.updateUI(filteredTasks);
  }

  showAllTasks() {
    this.filterTasks(() => true);
  }

  showCompletedTasks() {
    this.filterTasks(task => task.completed);
  }

  showIncompleteTasks() {
    this.filterTasks(task => !task.completed);
  }

  updateUI(tasks) {
    this.tasksContainer.innerHTML = '';
    tasks.forEach(task => {
      const taskElement = document.createElement('li');
      taskElement.className = 'tasks__list-item';
      taskElement.innerHTML = `
        <div class="task__details">
          <input type="checkbox" class="task-checkbox" data-id="${task.id}" ${task.completed ? 'checked' : ''}>
          <span class="task__text">${task.description}</span>
        </div>
        <button class="edit-button" data-id="${task.id}">Edit</button>
        <a href="#" class="delete-link" data-id="${task.id}">Delete</a>
      `;
      this.tasksContainer.appendChild(taskElement);
    });
  }

  filterAll() {
    this.showAllTasks();
  }

  filterComplete() {
    this.showCompletedTasks();
  }

  filterIncomplete() {
    this.showIncompleteTasks();
  }
}

export default TasksFilter;