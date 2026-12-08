(() => {
  "use strict";

  const STORAGE_KEY = "simple-todo-list-v1";
  const form = document.getElementById("todo-form");
  const todoInput = document.getElementById("todo-input");
  const allTodos = document.getElementById("all-todos");
  const emptyState = document.getElementById("empty-state");
  const taskSummary = document.getElementById("task-summary");
  const deleteSelectedButton = document.getElementById("delete-selected");
  const deleteAllButton = document.getElementById("delete-all");
  const filterButtons = [...document.querySelectorAll(".filter-btn")];

  let todoList = loadTasks();
  let currentFilter = "all";

  function loadTasks() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      return Array.isArray(saved)
        ? saved.filter(task => task && typeof task.id === "string" &&
            typeof task.text === "string" && typeof task.completed === "boolean")
        : [];
    } catch {
      return [];
    }
  }

  function saveTasks() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todoList));
  }

  function addTask(text) {
    const cleanText = text.trim();
    if (!cleanText) {
      todoInput.focus();
      todoInput.setCustomValidity("Please enter a task.");
      todoInput.reportValidity();
      todoInput.setCustomValidity("");
      return;
    }

    todoList.unshift({
      id: (window.crypto && crypto.randomUUID)
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      text: cleanText,
      completed: false,
      selected: false,
      createdAt: Date.now()
    });

    todoInput.value = "";
    currentFilter = "all";
    saveTasks();
    render();
    todoInput.focus();
  }

  function updateTask(id, changes) {
    todoList = todoList.map(task =>
      task.id === id ? { ...task, ...changes } : task
    );
    saveTasks();
    render();
  }

  function deleteTask(id) {
    todoList = todoList.filter(task => task.id !== id);
    saveTasks();
    render();
  }

  function render() {
    const completedCount = todoList.filter(task => task.completed).length;
    const pendingCount = todoList.length - completedCount;
    const selectedCount = todoList.filter(task => task.selected).length;

    document.getElementById("all-count").textContent = todoList.length;
    document.getElementById("pending-count").textContent = pendingCount;
    document.getElementById("completed-count").textContent = completedCount;

    taskSummary.textContent = todoList.length === 0
      ? "No tasks yet. Add your first task above."
      : `${pendingCount} pending · ${completedCount} completed`;

    deleteSelectedButton.disabled = selectedCount === 0;
    deleteAllButton.disabled = todoList.length === 0;

    filterButtons.forEach(button => {
      const active = button.dataset.filter === currentFilter;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    });

    const visibleTasks = todoList.filter(task => {
      if (currentFilter === "pending") return !task.completed;
      if (currentFilter === "completed") return task.completed;
      return true;
    });

    allTodos.replaceChildren();
    emptyState.hidden = visibleTasks.length !== 0;

    visibleTasks.forEach(task => {
      const li = document.createElement("li");
      li.className = `todo-item${task.completed ? " is-completed" : ""}`;
      li.dataset.id = task.id;

      const selectLabel = document.createElement("label");
      selectLabel.className = "select-control";
      selectLabel.title = "Select task";
      const selectCheckbox = document.createElement("input");
      selectCheckbox.type = "checkbox";
      selectCheckbox.className = "select-task";
      selectCheckbox.checked = Boolean(task.selected);
      selectCheckbox.setAttribute("aria-label", `Select ${task.text}`);
      selectLabel.append(selectCheckbox);

      const completeButton = document.createElement("button");
      completeButton.type = "button";
      completeButton.className = "complete-button";
      completeButton.setAttribute("aria-label", task.completed ? "Mark as pending" : "Mark as completed");
      completeButton.title = task.completed ? "Mark as pending" : "Mark as completed";
      completeButton.textContent = task.completed ? "✓" : "";

      const text = document.createElement("span");
      text.className = "task-text";
      text.textContent = task.text;

      const actions = document.createElement("div");
      actions.className = "task-actions";
      const deleteButton = document.createElement("button");
      deleteButton.type = "button";
      deleteButton.className = "delete-button";
      deleteButton.setAttribute("aria-label", `Delete ${task.text}`);
      deleteButton.title = "Delete task";
      deleteButton.textContent = "×";

      actions.append(deleteButton);
      li.append(selectLabel, completeButton, text, actions);
      allTodos.append(li);
    });
  }

  form.addEventListener("submit", event => {
    event.preventDefault();
    addTask(todoInput.value);
  });

  allTodos.addEventListener("click", event => {
    const item = event.target.closest(".todo-item");
    if (!item) return;
    const id = item.dataset.id;
    if (event.target.closest(".complete-button")) {
      const task = todoList.find(entry => entry.id === id);
      if (task) updateTask(id, { completed: !task.completed, selected: false });
    } else if (event.target.closest(".delete-button")) {
      deleteTask(id);
    }
  });

  allTodos.addEventListener("change", event => {
    if (!event.target.matches(".select-task")) return;
    const item = event.target.closest(".todo-item");
    if (item) updateTask(item.dataset.id, { selected: event.target.checked });
  });

  filterButtons.forEach(button => {
    button.addEventListener("click", () => {
      currentFilter = button.dataset.filter;
      render();
    });
  });

  deleteSelectedButton.addEventListener("click", () => {
    todoList = todoList.filter(task => !task.selected);
    saveTasks();
    render();
  });

  deleteAllButton.addEventListener("click", () => {
    if (todoList.length === 0) return;
    if (!window.confirm("Delete all tasks? This cannot be undone.")) return;
    todoList = [];
    saveTasks();
    render();
  });

  render();
})();
