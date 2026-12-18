/* ==========================================================================
   My Daily Tasks — Vanilla JavaScript Application Logic
   ========================================================================== */

"use strict";

// Key used to store and retrieve tasks in browser LocalStorage
const STORAGE_KEY = "myDailyTasks";

// Application state: array of { id: number, text: string, done: boolean }
let tasks = [];
let currentFilter = "all"; // "all" | "active" | "done"

// DOM element references
const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const formFeedback = document.getElementById("form-feedback");

const totalCountEl = document.getElementById("total-count");
const activeCountEl = document.getElementById("active-count");
const completedCountEl = document.getElementById("completed-count");

const filterButtons = document.querySelectorAll(".filter-btn");
const taskCounterEl = document.getElementById("task-counter");
const clearCompletedBtn = document.getElementById("clear-completed-btn");

const taskListEl = document.getElementById("task-list");
const emptyStateEl = document.getElementById("empty-state");
const emptyTitleEl = document.getElementById("empty-title");
const emptyDescriptionEl = document.getElementById("empty-description");

/**
 * Load tasks safely from browser LocalStorage.
 * Uses JSON.parse() inside try/catch to handle missing or corrupted data.
 * @returns {Array<{id: number, text: string, done: boolean}>}
 */
function load() {
  try {
    const rawData = localStorage.getItem(STORAGE_KEY);
    if (!rawData) {
      return [];
    }

    const parsedData = JSON.parse(rawData);
    if (!Array.isArray(parsedData)) {
      return [];
    }

    // Validate and sanitize each stored task object
    const validTasks = [];
    for (let i = 0; i < parsedData.length; i += 1) {
      const item = parsedData[i];
      if (
        item &&
        typeof item === "object" &&
        typeof item.text === "string" &&
        item.text.trim().length > 0
      ) {
        validTasks.push({
          id: typeof item.id === "number" && Number.isFinite(item.id) ? item.id : Date.now() + i,
          text: item.text.trim(),
          done: Boolean(item.done)
        });
      }
    }

    return validTasks;
  } catch (error) {
    // Gracefully recover if LocalStorage contains corrupted JSON or is blocked
    return [];
  }
}

/**
 * Save the current tasks array into browser LocalStorage using JSON.stringify().
 */
function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (error) {
    // Fail gracefully if storage quota is exceeded or storage is disabled
  }
}

/**
 * Generate a unique numeric ID for a new task.
 * @returns {number}
 */
function generateUniqueId() {
  let newId = Date.now();
  while (tasks.some((task) => task.id === newId)) {
    newId += 1;
  }
  return newId;
}

/**
 * Update the three dashboard summary cards (Total, Active, Completed).
 */
function updateSummaryCards() {
  const totalCount = tasks.length;
  const completedCount = tasks.filter((task) => task.done).length;
  const activeCount = totalCount - completedCount;

  totalCountEl.textContent = String(totalCount);
  activeCountEl.textContent = String(activeCount);
  completedCountEl.textContent = String(completedCount);

  return { totalCount, activeCount, completedCount };
}

/**
 * Update the remaining task counter text and Clear Completed button state.
 * @param {number} totalCount
 * @param {number} activeCount
 * @param {number} completedCount
 */
function updateTaskCounter(totalCount, activeCount, completedCount) {
  if (totalCount > 0 && activeCount === 0) {
    taskCounterEl.textContent = "All tasks completed!";
  } else if (activeCount === 1) {
    taskCounterEl.textContent = "1 task remaining";
  } else {
    taskCounterEl.textContent = activeCount + " tasks remaining";
  }

  // Disable Clear Completed button when there are no completed tasks
  clearCompletedBtn.disabled = completedCount === 0;
}

/**
 * Return tasks matching the currently selected filter.
 * @returns {Array<{id: number, text: string, done: boolean}>}
 */
function getFilteredTasks() {
  if (currentFilter === "active") {
    return tasks.filter((task) => !task.done);
  }
  if (currentFilter === "done") {
    return tasks.filter((task) => task.done);
  }
  return tasks;
}

/**
 * Build an individual task card DOM element safely without innerHTML for user data.
 * @param {{id: number, text: string, done: boolean}} task
 * @returns {HTMLLIElement}
 */
function createTaskCard(task) {
  const li = document.createElement("li");
  li.className = task.done ? "task-card is-completed" : "task-card";
  li.dataset.id = String(task.id);

  // Left side: status indicator + task text & status label
  const taskMain = document.createElement("div");
  taskMain.className = "task-main";

  const statusIndicator = document.createElement("span");
  statusIndicator.className = "status-indicator";
  statusIndicator.setAttribute("aria-hidden", "true");

  if (task.done) {
    // Trusted static SVG checkmark icon
    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("width", "14");
    svg.setAttribute("height", "14");
    svg.setAttribute("viewBox", "0 0 16 16");
    svg.setAttribute("fill", "none");

    const path = document.createElementNS(svgNS, "path");
    path.setAttribute("d", "M3.5 8.5L6.5 11.5L12.5 5");
    path.setAttribute("stroke", "currentColor");
    path.setAttribute("stroke-width", "2.2");
    path.setAttribute("stroke-linecap", "round");
    path.setAttribute("stroke-linejoin", "round");

    svg.appendChild(path);
    statusIndicator.appendChild(svg);
  }

  const taskBody = document.createElement("div");
  taskBody.className = "task-body";

  // Display user-provided task text strictly with textContent to prevent XSS
  const taskTextEl = document.createElement("span");
  taskTextEl.className = "task-text";
  taskTextEl.textContent = task.text;

  const taskStatusEl = document.createElement("span");
  taskStatusEl.className = "task-status";
  taskStatusEl.textContent = task.done ? "Completed" : "Active";

  taskBody.appendChild(taskTextEl);
  taskBody.appendChild(taskStatusEl);

  taskMain.appendChild(statusIndicator);
  taskMain.appendChild(taskBody);

  // Right side: Done/Undo button + Delete button
  const taskActions = document.createElement("div");
  taskActions.className = "task-actions";

  const toggleBtn = document.createElement("button");
  toggleBtn.type = "button";
  toggleBtn.className = "btn-action btn-toggle";
  toggleBtn.dataset.action = "toggle";
  toggleBtn.textContent = task.done ? "Undo" : "Done";
  toggleBtn.setAttribute(
    "aria-label",
    task.done ? "Undo task: " + task.text : "Mark task as done: " + task.text
  );

  const deleteBtn = document.createElement("button");
  deleteBtn.type = "button";
  deleteBtn.className = "btn-action btn-delete";
  deleteBtn.dataset.action = "delete";
  deleteBtn.textContent = "Delete";
  deleteBtn.setAttribute("aria-label", "Delete task: " + task.text);

  taskActions.appendChild(toggleBtn);
  taskActions.appendChild(deleteBtn);

  li.appendChild(taskMain);
  li.appendChild(taskActions);

  return li;
}

/**
 * Show an appropriate empty state message when no tasks match the current view.
 */
function updateEmptyState(visibleCount) {
  if (visibleCount > 0) {
    emptyStateEl.hidden = true;
    return;
  }

  emptyStateEl.hidden = false;

  if (tasks.length === 0) {
    emptyTitleEl.textContent = "No tasks yet!";
    emptyDescriptionEl.textContent =
      "Start organizing your day by adding your first task.";
  } else if (currentFilter === "active") {
    emptyTitleEl.textContent = "No active tasks!";
    emptyDescriptionEl.textContent =
      "Every task on your list is completed. Add a new task or switch to All.";
  } else if (currentFilter === "done") {
    emptyTitleEl.textContent = "No completed tasks yet!";
    emptyDescriptionEl.textContent =
      "Mark a task as Done when you finish it to see it here.";
  }
}

/**
 * Render the entire application UI from the tasks array and active filter.
 */
function render() {
  const { totalCount, activeCount, completedCount } = updateSummaryCards();
  updateTaskCounter(totalCount, activeCount, completedCount);

  const visibleTasks = getFilteredTasks();

  // Clear existing list markup safely before rebuilding from state
  taskListEl.innerHTML = "";

  const fragment = document.createDocumentFragment();
  for (let i = 0; i < visibleTasks.length; i += 1) {
    fragment.appendChild(createTaskCard(visibleTasks[i]));
  }
  taskListEl.appendChild(fragment);

  updateEmptyState(visibleTasks.length);
}

/**
 * Add a new task after validating and trimming input text.
 * @param {string} rawText
 */
function addTask(rawText) {
  const trimmedText = rawText.trim();

  if (trimmedText.length === 0) {
    formFeedback.textContent = "Please enter a task before adding.";
    taskInput.focus();
    return;
  }

  formFeedback.textContent = "";

  const newTask = {
    id: generateUniqueId(),
    text: trimmedText,
    done: false
  };

  tasks.unshift(newTask);
  save();
  render();

  taskInput.value = "";
  taskInput.focus();
}

/**
 * Toggle a task between active and completed states.
 * @param {number} taskId
 */
function toggleTask(taskId) {
  for (let i = 0; i < tasks.length; i += 1) {
    if (tasks[i].id === taskId) {
      tasks[i].done = !tasks[i].done;
      break;
    }
  }
  save();
  render();
}

/**
 * Delete a single task by ID.
 * @param {number} taskId
 */
function deleteTask(taskId) {
  tasks = tasks.filter((task) => task.id !== taskId);
  save();
  render();
}

/**
 * Remove all completed tasks while keeping active tasks intact.
 */
function clearCompletedTasks() {
  const hasCompleted = tasks.some((task) => task.done);
  if (!hasCompleted) {
    return;
  }

  tasks = tasks.filter((task) => !task.done);
  save();
  render();
}

/**
 * Update the active filter and highlight the selected filter button.
 * @param {string} selectedFilter
 */
function setFilter(selectedFilter) {
  currentFilter = selectedFilter;

  filterButtons.forEach((button) => {
    const isSelected = button.dataset.filter === selectedFilter;
    button.classList.toggle("active", isSelected);
    button.setAttribute("aria-pressed", String(isSelected));
  });

  render();
}

/* ==========================================================================
   Event Listeners
   ========================================================================== */

// Handle adding tasks via Add Task button or pressing Enter in the input field
taskForm.addEventListener("submit", function (event) {
  event.preventDefault();
  addTask(taskInput.value);
});

// Clear validation warning as soon as the user types valid text
taskInput.addEventListener("input", function () {
  if (formFeedback.textContent && taskInput.value.trim().length > 0) {
    formFeedback.textContent = "";
  }
});

// Use event delegation on the task list for Done/Undo and Delete actions
taskListEl.addEventListener("click", function (event) {
  const actionButton = event.target.closest("button[data-action]");
  if (!actionButton) {
    return;
  }

  const taskCard = actionButton.closest(".task-card");
  if (!taskCard) {
    return;
  }

  const taskId = Number(taskCard.dataset.id);
  const action = actionButton.dataset.action;

  if (action === "toggle") {
    toggleTask(taskId);
  } else if (action === "delete") {
    deleteTask(taskId);
  }
});

// Handle filter button clicks (All / Active / Done)
filterButtons.forEach((button) => {
  button.addEventListener("click", function () {
    const selectedFilter = button.dataset.filter || "all";
    setFilter(selectedFilter);
  });
});

// Handle Clear Completed button click
clearCompletedBtn.addEventListener("click", clearCompletedTasks);

/* ==========================================================================
   Application Initialization
   ========================================================================== */

tasks = load();
render();
