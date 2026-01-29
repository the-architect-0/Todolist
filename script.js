let tasks = JSON.parse(localStorage.getItem('lumina-tasks')) || [];
let isDarkMode = localStorage.getItem('lumina-dark-mode') === 'true' ||
  (window.matchMedia('(prefers-color-scheme: dark)').matches && localStorage.getItem('lumina-dark-mode') !== 'false');

// DOM Elements
const taskInput = document.getElementById('taskInput');
const addBtn = document.getElementById('addBtn');
const taskList = document.getElementById('taskList');
const emptyState = document.getElementById('emptyState');
const statsText = document.getElementById('statsText');
const clearCompletedBtn = document.getElementById('clearCompleted');
const progressBar = document.getElementById('progressBar');
const themeToggle = document.getElementById('themeToggle');
const themeIcon = themeToggle.querySelector('i');

// Initialize
function init() {
  applyTheme();
  renderTasks();
  updateStats();
  setupEventListeners();
}

// Theme Management
function applyTheme() {
  if (isDarkMode) {
    document.body.classList.add('dark-mode');
    themeIcon.className = 'fas fa-sun';
    themeToggle.setAttribute('aria-label', 'Switch to light mode');
  } else {
    document.body.classList.remove('dark-mode');
    themeIcon.className = 'fas fa-moon';
    themeToggle.setAttribute('aria-label', 'Switch to dark mode');
  }
  localStorage.setItem('lumina-dark-mode', isDarkMode);
}

function toggleTheme() {
  isDarkMode = !isDarkMode;
  applyTheme();
}

// Task CRUD Operations
function addTask(text) {
  if (!text.trim()) {
    taskInput.placeholder = "Task cannot be empty!";
    taskInput.classList.add('error');
    setTimeout(() => {
      taskInput.placeholder = "What needs to be done?";
      taskInput.classList.remove('error');
    }, 1500);
    return;
  }
  
  const newTask = {
    id: Date.now(),
    text: text.trim(),
    completed: false,
    createdAt: new Date().toISOString()
  };
  
  tasks.unshift(newTask);
  saveAndRender();
  taskInput.value = '';
  taskInput.focus();
}

function toggleTask(id) {
  const task = tasks.find(t => t.id === id);
  if (task) {
    task.completed = !task.completed;
    saveAndRender();
  }
}

function deleteTask(id) {
  const taskElement = document.querySelector(`[data-id="${id}"]`);
  if (taskElement) {
    taskElement.classList.add('removing');
    setTimeout(() => {
      tasks = tasks.filter(t => t.id !== id);
      saveAndRender();
    }, 300);
  }
}

function editTask(id, newText) {
  const task = tasks.find(t => t.id === id);
  if (task && newText.trim()) {
    task.text = newText.trim();
    saveAndRender();
  }
}

function clearCompletedTasks() {
  tasks = tasks.filter(t => !t.completed);
  saveAndRender();
}

// Save to localStorage and re-render
function saveAndRender() {
  localStorage.setItem('lumina-tasks', JSON.stringify(tasks));
  renderTasks();
  updateStats();
}

// Render Task List
function renderTasks() {
  taskList.innerHTML = '';
  
  if (tasks.length === 0) {
    emptyState.style.display = 'block';
    return;
  }
  
  emptyState.style.display = 'none';
  
  tasks.forEach(task => {
    const taskItem = document.createElement('li');
    taskItem.className = 'task-item';
    taskItem.dataset.id = task.id;
    
    const checkbox = document.createElement('div');
    checkbox.className = `task-checkbox ${task.completed ? 'completed' : ''}`;
    checkbox.setAttribute('role', 'checkbox');
    checkbox.setAttribute('aria-checked', task.completed);
    checkbox.innerHTML = '<i class="fas fa-check"></i>';
    
    const taskText = document.createElement('div');
    taskText.className = `task-text ${task.completed ? 'completed' : ''}`;
    taskText.textContent = task.text;
    
    const actionsDiv = document.createElement('div');
    actionsDiv.className = 'task-actions';
    
    const editBtn = document.createElement('button');
    editBtn.className = 'task-btn';
    editBtn.innerHTML = '<i class="fas fa-edit"></i>';
    editBtn.setAttribute('aria-label', 'Edit task');
    
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'task-btn delete';
    deleteBtn.innerHTML = '<i class="fas fa-trash"></i>';
    deleteBtn.setAttribute('aria-label', 'Delete task');
    
    // Event Listeners for this task
    checkbox.addEventListener('click', () => toggleTask(task.id));
    
    taskText.addEventListener('dblclick', () => {
      const input = document.createElement('input');
      input.type = 'text';
      input.className = 'task-edit-input';
      input.value = task.text;
      
      taskItem.replaceChild(input, taskText);
      input.focus();
      input.select();
      
      const saveEdit = () => {
        editTask(task.id, input.value);
      };
      
      const cancelEdit = () => {
        taskItem.replaceChild(taskText, input);
      };
      
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') saveEdit();
        if (e.key === 'Escape') cancelEdit();
      });
      
      input.addEventListener('blur', saveEdit);
    });
    
    editBtn.addEventListener('click', () => taskText.dispatchEvent(new Event('dblclick')));
    deleteBtn.addEventListener('click', () => deleteTask(task.id));
    
    // Assemble
    actionsDiv.appendChild(editBtn);
    actionsDiv.appendChild(deleteBtn);
    taskItem.appendChild(checkbox);
    taskItem.appendChild(taskText);
    taskItem.appendChild(actionsDiv);
    taskList.appendChild(taskItem);
  });
}

// Update Statistics
function updateStats() {
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.completed).length;
  const remainingTasks = totalTasks - completedTasks;
  
  // Update text
  statsText.textContent = `${remainingTasks} ${remainingTasks === 1 ? 'task' : 'tasks'} remaining`;
  
  // Update progress bar
  const progressPercent = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;
  progressBar.style.width = `${progressPercent}%`;
  
  // Show/hide clear completed button
  if (completedTasks > 0) {
    clearCompletedBtn.classList.add('visible');
    clearCompletedBtn.textContent = `Clear Completed (${completedTasks})`;
  } else {
    clearCompletedBtn.classList.remove('visible');
  }
}

// Event Listeners Setup
function setupEventListeners() {
  // Add task events
  addBtn.addEventListener('click', () => addTask(taskInput.value));
  
  taskInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') addTask(taskInput.value);
  });
  
  // Clear completed
  clearCompletedBtn.addEventListener('click', clearCompletedTasks);
  
  // Theme toggle
  themeToggle.addEventListener('click', toggleTheme);
  
  // Add some micro-interaction to input
  taskInput.addEventListener('focus', () => {
    taskInput.parentElement.classList.add('focused');
  });
  
  taskInput.addEventListener('blur', () => {
    taskInput.parentElement.classList.remove('focused');
  });
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', init);