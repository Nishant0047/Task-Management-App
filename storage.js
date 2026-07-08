import { STORAGE_KEYS, THEME } from './constants.js';

export class StorageManager {
  isAvailable() {
    try {
      const testKey = '__taskflow_test__';
      localStorage.setItem(testKey, '1');
      localStorage.removeItem(testKey);
      return true;
    } catch (err) {
      return false;
    }
  }

  getTasks() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.TASKS);
      return raw ? JSON.parse(raw) : null;
    } catch (err) {
      console.error('TaskFlow: failed to read tasks from storage', err);
      return null;
    }
  }

  setTasks(tasks) {
    try {
      localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks));
      return true;
    } catch (err) {
      console.error('TaskFlow: failed to save tasks to storage', err);
      return false;
    }
  }

  getTheme() {
    try {
      return localStorage.getItem(STORAGE_KEYS.THEME);
    } catch (err) {
      return null;
    }
  }

  setTheme(theme) {
    try {
      localStorage.setItem(STORAGE_KEYS.THEME, theme);
    } catch (err) {
      console.error('TaskFlow: failed to save theme', err);
    }
  }

  getPreferredTheme() {
    const saved = this.getTheme();
    if (saved === THEME.LIGHT || saved === THEME.DARK) return saved;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
      ? THEME.DARK
      : THEME.LIGHT;
  }

  clearAll() {
    try {
      localStorage.removeItem(STORAGE_KEYS.TASKS);
      localStorage.removeItem(STORAGE_KEYS.THEME);
    } catch (err) {
      console.error('TaskFlow: failed to clear storage', err);
    }
  }
}
