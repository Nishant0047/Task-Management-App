import { DUE_SOON_DAYS, STATUS } from './constants.js';

export function generateId() {
  return `t_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 9)}`;
}

export function escapeHtml(str = '') {
  const div = document.createElement('div');
  div.textContent = String(str);
  return div.innerHTML;
}

export function truncateText(text = '', maxLength = 100) {
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength).trimEnd()}…`;
}

export function capitalize(str = '') {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

export function debounce(fn, delay = 300) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

export function parseLocalDate(dateStr) {
  if (!dateStr) return null;
  const [year, month, day] = dateStr.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function startOfToday() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

export function isOverdue(dueDate, status) {
  if (!dueDate || status === STATUS.DONE) return false;
  return parseLocalDate(dueDate) < startOfToday();
}

export function isDueSoon(dueDate, status) {
  if (!dueDate || status === STATUS.DONE) return false;
  const diffDays = Math.round((parseLocalDate(dueDate) - startOfToday()) / 86400000);
  return diffDays >= 0 && diffDays <= DUE_SOON_DAYS;
}

export function formatRelativeDate(dueDate) {
  if (!dueDate) return '';
  const due = parseLocalDate(dueDate);
  const today = startOfToday();
  const diffDays = Math.round((due - today) / 86400000);

  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Tomorrow';
  if (diffDays === -1) return 'Yesterday';
  if (diffDays > 1 && diffDays <= 7) return `In ${diffDays} days`;
  if (diffDays < -1 && diffDays >= -7) return `${Math.abs(diffDays)} days overdue`;

  return due.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: due.getFullYear() !== today.getFullYear() ? 'numeric' : undefined,
  });
}
