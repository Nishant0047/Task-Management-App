import { PRIORITY, SORT_OPTIONS } from './constants.js';

export function filterTasks(tasks, { priority, category } = {}) {
  return tasks.filter((task) => {
    if (priority && task.priority !== priority) return false;
    if (category && task.category !== category) return false;
    return true;
  });
}

const PRIORITY_WEIGHT = {
  [PRIORITY.HIGH]: 3,
  [PRIORITY.MEDIUM]: 2,
  [PRIORITY.LOW]: 1,
};

export function sortTasks(tasks, sortBy) {
  const sorted = [...tasks];

  switch (sortBy) {
    case SORT_OPTIONS.CREATED_ASC:
      return sorted.sort((a, b) => a.createdAt - b.createdAt);
    case SORT_OPTIONS.DUE_ASC:
      return sorted.sort((a, b) => (
        (a.dueDate ? new Date(a.dueDate).getTime() : Infinity)
        - (b.dueDate ? new Date(b.dueDate).getTime() : Infinity)
      ));
    case SORT_OPTIONS.DUE_DESC:
      return sorted.sort((a, b) => (
        (b.dueDate ? new Date(b.dueDate).getTime() : -Infinity)
        - (a.dueDate ? new Date(a.dueDate).getTime() : -Infinity)
      ));
    case SORT_OPTIONS.PRIORITY_DESC:
      return sorted.sort((a, b) => PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority]);
    case SORT_OPTIONS.TITLE_ASC:
      return sorted.sort((a, b) => a.title.localeCompare(b.title));
    case SORT_OPTIONS.CREATED_DESC:
      return sorted.sort((a, b) => b.createdAt - a.createdAt);
    case SORT_OPTIONS.MANUAL:
    default:
      return sorted;
  }
}
