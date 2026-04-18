// DOM Elements
const taskInput = document.getElementById("taskInput");
const addBtn = document.getElementById("addBtn");
const taskList = document.getElementById("taskList");
const emptyState = document.getElementById("emptyState");
const stats = document.getElementById("stats");
const totalTasksEl = document.getElementById("totalTasks");
const completedTasksEl = document.getElementById("completedTasks");
const remainingTasksEl = document.getElementById("remainingTasks");
const clearCompletedBtn = document.getElementById("clearCompletedBtn");
const darkModeToggle = document.getElementById("darkModeToggle");
const filterBtns = document.querySelectorAll(".filter-btn");

// Local Storage Keys
const STORAGE_KEY = "todoList_tasks";
const DARK_MODE_KEY = "todoList_darkMode";
const FILTER_KEY = "todoList_filter";
const TASK_ACCENTS = ["sage", "rose", "blue", "lilac", "ochre"];

// Current filter state
let currentFilter = localStorage.getItem(FILTER_KEY) || "all";

// Load tasks from local storage on page load
document.addEventListener("DOMContentLoaded", () => {
  loadDarkMode();
  setActiveFilter();
  loadTasks();
  taskInput.focus();
});

// Add task on button click
addBtn.addEventListener("click", addTask);

// Add task on Enter key
taskInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") {
    addTask();
  }
});

// Clear completed tasks
clearCompletedBtn.addEventListener("click", clearCompletedTasks);

// Dark mode toggle
darkModeToggle.addEventListener("click", toggleDarkMode);

// Filter buttons
filterBtns.forEach((btn) => {
  btn.addEventListener("click", (e) => {
    currentFilter = e.target.dataset.filter;
    localStorage.setItem(FILTER_KEY, currentFilter);
    setActiveFilter();
    renderTasks();
  });
});

// Delete key to remove tasks
document.addEventListener("keydown", (e) => {
  if (e.key === "Delete" && document.activeElement !== taskInput) {
    const focusedTask = document.querySelector(".task-item:focus");
    if (focusedTask) {
      const taskId = parseInt(focusedTask.dataset.id);
      deleteTask(taskId);
    }
  }
});

// Add a new task
function addTask() {
  const taskText = taskInput.value.trim();

  if (taskText === "") {
    alert("Please enter a task!");
    return;
  }

  const task = {
    id: Date.now(),
    text: taskText,
    completed: false,
    accent: getRandomAccent(),
  };

  // Get existing tasks
  let tasks = getTasks();
  tasks.push(task);

  // Save to local storage
  saveTasks(tasks);

  // Clear input
  taskInput.value = "";
  taskInput.focus();

  // Render tasks
  renderTasks();
}

// Delete a task
function deleteTask(id) {
  let tasks = getTasks();
  tasks = tasks.filter((task) => task.id !== id);
  saveTasks(tasks);
  renderTasks();
}

// Toggle task completion
function toggleTask(id) {
  let tasks = getTasks();
  tasks = tasks.map((task) =>
    task.id === id ? { ...task, completed: !task.completed } : task,
  );
  saveTasks(tasks);
  renderTasks();
}

// Clear all completed tasks
function clearCompletedTasks() {
  if (confirm("Are you sure you want to delete all completed tasks?")) {
    let tasks = getTasks();
    tasks = tasks.filter((task) => !task.completed);
    saveTasks(tasks);
    renderTasks();
  }
}

// Get tasks from local storage
function getTasks() {
  const tasksJSON = localStorage.getItem(STORAGE_KEY);
  return tasksJSON ? JSON.parse(tasksJSON) : [];
}

// Save tasks to local storage
function saveTasks(tasks) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

// Load tasks from local storage
function loadTasks() {
  renderTasks();
}

// Render all tasks
function renderTasks() {
  const tasks = ensureTaskAccents(getTasks());
  taskList.innerHTML = "";

  // Filter tasks based on current filter
  let filteredTasks = tasks;
  if (currentFilter === "active") {
    filteredTasks = tasks.filter((task) => !task.completed);
  } else if (currentFilter === "completed") {
    filteredTasks = tasks.filter((task) => task.completed);
  }

  if (filteredTasks.length === 0) {
    emptyState.style.display = "block";
    stats.style.display = "none";
    clearCompletedBtn.disabled = true;
    return;
  }

  emptyState.style.display = "none";
  stats.style.display = "flex";

  filteredTasks.forEach((task) => {
    const taskItem = document.createElement("li");
    taskItem.className = `task-item accent-${task.accent || "sage"} ${task.completed ? "completed" : ""}`;
    taskItem.dataset.id = task.id;
    taskItem.tabindex = "0";

    taskItem.innerHTML = `
      <input
        type="checkbox"
        class="checkbox"
        ${task.completed ? "checked" : ""}
        onchange="toggleTask(${task.id})"
      >
      <span class="task-text">${escapeHtml(task.text)}</span>
      <button class="delete-btn" onclick="deleteTask(${task.id})">Delete</button>
    `;

    taskList.appendChild(taskItem);
  });

  // Update stats with all tasks (not filtered)
  updateStats(tasks);
}

function getRandomAccent() {
  const randomIndex = Math.floor(Math.random() * TASK_ACCENTS.length);
  return TASK_ACCENTS[randomIndex];
}

function ensureTaskAccents(tasks) {
  let changed = false;
  const updatedTasks = tasks.map((task) => {
    if (!task.accent) {
      changed = true;
      return { ...task, accent: getRandomAccent() };
    }
    return task;
  });

  if (changed) {
    saveTasks(updatedTasks);
  }

  return updatedTasks;
}

// Update statistics
function updateStats(tasks) {
  const total = tasks.length;
  const completed = tasks.filter((task) => task.completed).length;
  const remaining = total - completed;

  totalTasksEl.textContent = total;
  completedTasksEl.textContent = completed;
  remainingTasksEl.textContent = remaining;

  // Enable/disable clear completed button
  clearCompletedBtn.disabled = completed === 0;
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
  const map = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;",
  };
  return text.replace(/[&<>"']/g, (m) => map[m]);
}

// Dark mode toggle
function toggleDarkMode() {
  document.body.classList.toggle("dark-mode");
  const isDarkMode = document.body.classList.contains("dark-mode");
  localStorage.setItem(DARK_MODE_KEY, isDarkMode);

  // Update button emoji
  darkModeToggle.textContent = isDarkMode ? "☀️" : "🌙";
}

// Load dark mode from local storage
function loadDarkMode() {
  const isDarkMode = localStorage.getItem(DARK_MODE_KEY) === "true";
  if (isDarkMode) {
    document.body.classList.add("dark-mode");
    darkModeToggle.textContent = "☀️";
  } else {
    darkModeToggle.textContent = "🌙";
  }
}

// Set active filter button
function setActiveFilter() {
  filterBtns.forEach((btn) => {
    btn.classList.remove("active");
    if (btn.dataset.filter === currentFilter) {
      btn.classList.add("active");
    }
  });
}
