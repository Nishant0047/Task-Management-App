import { STATUS, PRIORITY, CATEGORIES } from './constants.js';
import { generateId } from './utils.js';

function sampleTasks() {
  const now = Date.now();
  const inDays = (n) => {
    const d = new Date();
    d.setDate(d.getDate() + n);
    return d.toISOString().slice(0, 10);
  };

  return [
    { id: generateId(), title: 'Design landing page mockup', description: 'High-fidelity mockups for the new marketing page in Figma.', priority: PRIORITY.HIGH, category: 'Work', status: STATUS.TODO, dueDate: inDays(2), createdAt: now - 500000, updatedAt: now - 500000, order: 0 },
    { id: generateId(), title: 'Buy groceries', description: 'Milk, eggs, bread, vegetables for the week.', priority: PRIORITY.LOW, category: 'Shopping', status: STATUS.TODO, dueDate: inDays(0), createdAt: now - 400000, updatedAt: now - 400000, order: 1 },
    { id: generateId(), title: 'Fix authentication bug', description: 'Users are getting logged out randomly after ~10 minutes. Check the token refresh logic.', priority: PRIORITY.HIGH, category: 'Work', status: STATUS.IN_PROGRESS, dueDate: inDays(-1), createdAt: now - 300000, updatedAt: now - 100000, order: 0 },
    { id: generateId(), title: 'Morning run', description: '5km around the park.', priority: PRIORITY.MEDIUM, category: 'Health', status: STATUS.IN_PROGRESS, dueDate: inDays(1), createdAt: now - 250000, updatedAt: now - 90000, order: 1 },
    { id: generateId(), title: 'Write unit tests for API', description: 'Cover the new endpoints with Jest tests.', priority: PRIORITY.MEDIUM, category: 'Work', status: STATUS.DONE, dueDate: inDays(-3), createdAt: now - 900000, updatedAt: now - 20000, order: 0 },
    { id: generateId(), title: 'Read "Atomic Habits"', description: 'Finish chapters 4 through 6.', priority: PRIORITY.LOW, category: 'Education', status: STATUS.DONE, dueDate: null, createdAt: now - 800000, updatedAt: now - 10000, order: 1 },
  ];
}

export class TaskManager {
  constructor(storageManager) {
    this.storage = storageManager;
    this.tasks = [];
    this.listeners = new Set();
  }

  init() {
    const saved = this.storage.getTasks();
    this.tasks = Array.isArray(saved) ? saved : sampleTasks();
    if (!Array.isArray(saved)) this._persist();
    return this.tasks;
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  _notify() {
    this.listeners.forEach((listener) => listener(this.getAllTasks()));
  }

  _persist() {
    this.storage.setTasks(this.tasks);
  }

  getAllTasks() {
    return [...this.tasks];
  }

  getTaskById(id) {
    return this.tasks.find((t) => t.id === id) || null;
  }

  getTasksByStatus(status) {
    return this.tasks.filter((t) => t.status === status).sort((a, b) => a.order - b.order);
  }

  addTask(data) {
    const now = Date.now();
    const status = data.status || STATUS.TODO;
    const siblings = this.getTasksByStatus(status);

    const task = {
      id: generateId(),
      title: data.title.trim(),
      description: (data.description || '').trim(),
      priority: data.priority || PRIORITY.MEDIUM,
      category: data.category || CATEGORIES[0],
      status,
      dueDate: data.dueDate || null,
      createdAt: now,
      updatedAt: now,
      order: siblings.length,
    };

    this.tasks.push(task);
    this._persist();
    this._notify();
    return task;
  }

  updateTask(id, data) {
    const task = this.getTaskById(id);
    if (!task) return null;

    const oldStatus = task.status;
    const newStatus = data.status || task.status;
    const statusChanged = newStatus !== oldStatus;

    Object.assign(task, {
      title: data.title.trim(),
      description: (data.description || '').trim(),
      priority: data.priority || task.priority,
      category: data.category || task.category,
      status: newStatus,
      dueDate: data.dueDate || null,
      updatedAt: Date.now(),
    });

    if (statusChanged) {
      const destination = this.getTasksByStatus(newStatus).filter((t) => t.id !== id);
      task.order = destination.length;
      this.getTasksByStatus(oldStatus).forEach((t, i) => { t.order = i; });
    }

    this._persist();
    this._notify();
    return task;
  }

  deleteTask(id) {
    const index = this.tasks.findIndex((t) => t.id === id);
    if (index === -1) return false;
    this.tasks.splice(index, 1);
    this._persist();
    this._notify();
    return true;
  }

  moveTask(id, newStatus, newIndex) {
    const task = this.getTaskById(id);
    if (!task) return;

    const oldStatus = task.status;
    task.status = newStatus;
    task.updatedAt = Date.now();

    const destination = this.getTasksByStatus(newStatus).filter((t) => t.id !== id);
    destination.splice(newIndex, 0, task);
    destination.forEach((t, i) => { t.order = i; });

    if (oldStatus !== newStatus) {
      this.getTasksByStatus(oldStatus).forEach((t, i) => { t.order = i; });
    }

    this._persist();
    this._notify();
  }
}
