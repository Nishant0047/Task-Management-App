import { StorageManager } from './storage.js';
import { TaskManager } from './taskManager.js';
import { UIManager } from './ui.js';
import { NotificationManager } from './notification.js';
import { DragDropManager } from './dragDrop.js';
import { validateTask } from './validation.js';
import { searchTasks } from './search.js';
import { filterTasks, sortTasks } from './filter.js';
import { calculateStatistics } from './statistics.js';
import { COLUMNS, STATUS, THEME } from './constants.js';
import { debounce } from './utils.js';

class App {
  constructor() {
    this.storage = new StorageManager();
    this.taskManager = new TaskManager(this.storage);
    this.ui = new UIManager();
    this.notifications = new NotificationManager(document.getElementById('notificationContainer'));
    this.dragDrop = new DragDropManager(document.getElementById('board'), (id, status, index) => {
      const wasDone = this.taskManager.getTaskById(id)?.status === STATUS.DONE;
      this.taskManager.moveTask(id, status, index);
      if (status === STATUS.DONE && !wasDone) this.ui.celebrateCard(id);
    });
  }

  init() {
    if (!this.storage.isAvailable()) {
      this.notifications.warning("Local storage is unavailable — your changes won't be saved.", 6000);
    }

    this.ui.applyTheme(this.storage.getPreferredTheme());
    this.taskManager.init();
    this.taskManager.subscribe(() => this.render());
    this.render();
    this._bindEvents();
  }

  render() {
    const state = this.ui.getFilterState();
    const all = this.taskManager.getAllTasks();

    let visible = searchTasks(all, state.query);
    visible = filterTasks(visible, { priority: state.priority, category: state.category });

    const grouped = {};
    COLUMNS.forEach(({ status }) => {
      grouped[status] = sortTasks(visible.filter((t) => t.status === status), state.sortBy);
    });

    this.ui.renderBoard(grouped);
    this.ui.renderStats(calculateStatistics(all));
  }

  _bindEvents() {
    document.getElementById('addTaskBtn').addEventListener('click', () => {
      this.ui.openModal(null, 'todo');
    });

    document.querySelectorAll('.column-add').forEach((btn) => {
      btn.addEventListener('click', () => this.ui.openModal(null, btn.dataset.status));
    });

    document.getElementById('modalCloseBtn').addEventListener('click', () => this.ui.closeModal());
    document.getElementById('modalCancelBtn').addEventListener('click', () => this.ui.closeModal());
    document.getElementById('modalBackdrop').addEventListener('click', (e) => {
      if (e.target.id === 'modalBackdrop') this.ui.closeModal();
    });

    document.getElementById('taskForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const data = this.ui.getFormData();
      const { isValid, errors } = validateTask(data);
      if (!isValid) {
        this.ui.showFieldErrors(errors);
        return;
      }

      if (data.id) {
        const wasDone = this.taskManager.getTaskById(data.id)?.status === STATUS.DONE;
        this.taskManager.updateTask(data.id, data);
        this.notifications.success('Task updated');
        if (data.status === STATUS.DONE && !wasDone) this.ui.celebrateCard(data.id);
      } else {
        this.taskManager.addTask(data);
        this.notifications.success('Task added');
      }
      this.ui.closeModal();
    });

    document.getElementById('board').addEventListener('click', async (e) => {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      const { action, id } = btn.dataset;
      const task = this.taskManager.getTaskById(id);
      if (!task) return;

      if (action === 'edit') {
        this.ui.openModal(task);
      } else if (action === 'delete') {
        const confirmed = await this.ui.showConfirm(`Delete "${task.title}"? This can't be undone.`);
        if (confirmed) {
          this.taskManager.deleteTask(id);
          this.notifications.info('Task deleted');
        }
      }
    });

    document.getElementById('searchInput').addEventListener('input', debounce(() => this.render(), 250));

    ['filterPriority', 'filterCategory', 'sortBy'].forEach((id) => {
      document.getElementById(id).addEventListener('change', () => this.render());
    });

    document.getElementById('clearFiltersBtn').addEventListener('click', () => {
      this.ui.resetFilters();
      this.render();
    });

    document.getElementById('themeToggle').addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme');
      const next = current === THEME.DARK ? THEME.LIGHT : THEME.DARK;
      this.ui.applyTheme(next);
      this.storage.setTheme(next);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.ui.isModalOpen()) {
        this.ui.closeModal();
      }
      if ((e.key === 'n' || e.key === 'N') && !this._isTyping(e.target) && !this.ui.isModalOpen()) {
        this.ui.openModal(null, 'todo');
      }
    });
  }

  _isTyping(target) {
    return ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const app = new App();
  app.init();
});
