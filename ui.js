import { COLUMNS, PRIORITY_LABELS, CATEGORIES, ICONS, THEME } from './constants.js';
import { escapeHtml, truncateText, isOverdue, isDueSoon, formatRelativeDate, capitalize } from './utils.js';

export class UIManager {
  constructor() {
    this.els = {
      statTotal: document.getElementById('statTotal'),
      statTodo: document.getElementById('statTodo'),
      statProgress: document.getElementById('statProgress'),
      statDone: document.getElementById('statDone'),
      statOverdue: document.getElementById('statOverdue'),
      statPercent: document.getElementById('statPercent'),
      progressFill: document.getElementById('progressFill'),

      modalBackdrop: document.getElementById('modalBackdrop'),
      modalTitle: document.getElementById('modalTitle'),
      taskForm: document.getElementById('taskForm'),
      taskId: document.getElementById('taskId'),
      taskTitle: document.getElementById('taskTitle'),
      taskDescription: document.getElementById('taskDescription'),
      taskPriority: document.getElementById('taskPriority'),
      taskCategory: document.getElementById('taskCategory'),
      taskDueDate: document.getElementById('taskDueDate'),
      taskStatus: document.getElementById('taskStatus'),

      confirmBackdrop: document.getElementById('confirmBackdrop'),
      confirmMessage: document.getElementById('confirmMessage'),
      confirmCancelBtn: document.getElementById('confirmCancelBtn'),
      confirmDeleteBtn: document.getElementById('confirmDeleteBtn'),

      filterCategory: document.getElementById('filterCategory'),
      themeToggle: document.getElementById('themeToggle'),
    };

    this._populateCategoryOptions();
    this._populateColumnIcons();
  }

  _populateCategoryOptions() {
    const optionsHtml = CATEGORIES.map((c) => `<option value="${c}">${c}</option>`).join('');
    this.els.taskCategory.innerHTML = optionsHtml;
    this.els.filterCategory.innerHTML = `<option value="">All Categories</option>${optionsHtml}`;
  }

  _populateColumnIcons() {
    COLUMNS.forEach(({ status, icon }) => {
      const el = document.querySelector(`.column-icon[data-status="${status}"]`);
      if (el) el.innerHTML = ICONS[icon];
    });
  }


  renderBoard(tasksByStatus) {
    COLUMNS.forEach(({ status, listId, countId, empty }) => {
      const list = document.getElementById(listId);
      const countEl = document.getElementById(countId);
      const tasks = tasksByStatus[status] || [];

      countEl.textContent = tasks.length;
      list.innerHTML = tasks.length === 0
        ? this._emptyStateHTML(empty)
        : tasks.map((task) => this._taskCardHTML(task)).join('');
    });
  }

  _emptyStateHTML(message) {
    return `<div class="empty-state">${ICONS.inbox}<p>${escapeHtml(message)}</p></div>`;
  }

  _taskCardHTML(task) {
    const overdue = isOverdue(task.dueDate, task.status);
    const dueSoon = isDueSoon(task.dueDate, task.status);
    const dueClass = overdue ? 'due-overdue' : dueSoon ? 'due-soon' : '';

    return `
      <article class="task-card priority-${task.priority}" draggable="true" data-id="${task.id}" tabindex="0">
        <div class="task-card-top">
          <span class="priority-label priority-${task.priority}">${PRIORITY_LABELS[task.priority]}</span>
          <div class="task-card-actions">
            <button class="icon-btn" data-action="edit" data-id="${task.id}" aria-label="Edit task">${ICONS.edit}</button>
            <button class="icon-btn" data-action="delete" data-id="${task.id}" aria-label="Delete task">${ICONS.trash}</button>
          </div>
        </div>
        <h3 class="task-card-title">${escapeHtml(task.title)}</h3>
        ${task.description ? `<p class="task-card-desc">${escapeHtml(truncateText(task.description, 90))}</p>` : ''}
        <div class="task-card-bottom">
          <span class="tag">${escapeHtml(task.category)}</span>
          ${task.dueDate ? `<span class="due-date ${dueClass}">${ICONS.calendar}${formatRelativeDate(task.dueDate)}</span>` : ''}
        </div>
      </article>
    `;
  }


  renderStats(stats) {
    this.els.statTotal.textContent = stats.total;
    this.els.statTodo.textContent = stats.todo;
    this.els.statProgress.textContent = stats.inProgress;
    this.els.statDone.textContent = stats.done;
    this.els.statOverdue.textContent = stats.overdue;
    this.els.statPercent.textContent = `${stats.completionRate}%`;
    this.els.progressFill.style.width = `${stats.completionRate}%`;
  }


  openModal(task = null, defaultStatus = 'todo') {
    this.clearFieldErrors();
    if (task) {
      this.els.modalTitle.textContent = 'Edit task';
      this.els.taskId.value = task.id;
      this.els.taskTitle.value = task.title;
      this.els.taskDescription.value = task.description || '';
      this.els.taskPriority.value = task.priority;
      this.els.taskCategory.value = task.category;
      this.els.taskDueDate.value = task.dueDate || '';
      this.els.taskStatus.value = task.status;
    } else {
      this.els.modalTitle.textContent = 'Add new task';
      this.els.taskForm.reset();
      this.els.taskId.value = '';
      this.els.taskPriority.value = 'medium';
      this.els.taskStatus.value = defaultStatus;
    }
    this.els.modalBackdrop.hidden = false;
    document.body.classList.add('no-scroll');
    setTimeout(() => this.els.taskTitle.focus(), 50);
  }

  closeModal() {
    this.els.modalBackdrop.hidden = true;
    document.body.classList.remove('no-scroll');
    this.els.taskForm.reset();
    this.clearFieldErrors();
  }

  isModalOpen() {
    return !this.els.modalBackdrop.hidden;
  }

  getFormData() {
    return {
      id: this.els.taskId.value || null,
      title: this.els.taskTitle.value,
      description: this.els.taskDescription.value,
      priority: this.els.taskPriority.value,
      category: this.els.taskCategory.value,
      dueDate: this.els.taskDueDate.value || null,
      status: this.els.taskStatus.value,
    };
  }

  showFieldErrors(errors) {
    this.clearFieldErrors();
    Object.entries(errors).forEach(([field, message]) => {
      const errorEl = document.getElementById(`${field}Error`);
      const inputEl = document.getElementById(`task${capitalize(field)}`);
      if (errorEl) errorEl.textContent = message;
      if (inputEl) inputEl.classList.add('input-error');
    });
  }

  clearFieldErrors() {
    document.querySelectorAll('.form-error').forEach((el) => { el.textContent = ''; });
    document.querySelectorAll('.input-error').forEach((el) => el.classList.remove('input-error'));
  }

  showConfirm(message) {
    this.els.confirmMessage.textContent = message;
    this.els.confirmBackdrop.hidden = false;

    return new Promise((resolve) => {
      const cleanup = (result) => {
        this.els.confirmBackdrop.hidden = true;
        this.els.confirmDeleteBtn.removeEventListener('click', onConfirm);
        this.els.confirmCancelBtn.removeEventListener('click', onCancel);
        resolve(result);
      };
      const onConfirm = () => cleanup(true);
      const onCancel = () => cleanup(false);
      this.els.confirmDeleteBtn.addEventListener('click', onConfirm);
      this.els.confirmCancelBtn.addEventListener('click', onCancel);
    });
  }


  getFilterState() {
    return {
      query: document.getElementById('searchInput').value,
      priority: document.getElementById('filterPriority').value,
      category: this.els.filterCategory.value,
      sortBy: document.getElementById('sortBy').value,
    };
  }

  resetFilters() {
    document.getElementById('searchInput').value = '';
    document.getElementById('filterPriority').value = '';
    this.els.filterCategory.value = '';
    document.getElementById('sortBy').value = 'manual';
  }


  applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    this.els.themeToggle.innerHTML = theme === THEME.DARK ? ICONS.sun : ICONS.moon;
    this.els.themeToggle.setAttribute(
      'aria-label',
      theme === THEME.DARK ? 'Switch to light mode' : 'Switch to dark mode',
    );
  }

  celebrateCard(id) {
    requestAnimationFrame(() => {
      const card = document.querySelector(`.task-card[data-id="${id}"]`);
      if (!card) return;
      card.classList.add('just-completed');
      card.addEventListener('animationend', () => card.classList.remove('just-completed'), { once: true });
    });
  }
}
