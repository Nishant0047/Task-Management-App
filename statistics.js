import { STATUS, PRIORITY } from './constants.js';
import { isOverdue } from './utils.js';

export function calculateStatistics(tasks) {
  const total = tasks.length;
  const todo = tasks.filter((t) => t.status === STATUS.TODO).length;
  const inProgress = tasks.filter((t) => t.status === STATUS.IN_PROGRESS).length;
  const done = tasks.filter((t) => t.status === STATUS.DONE).length;
  const overdue = tasks.filter((t) => isOverdue(t.dueDate, t.status)).length;
  const completionRate = total === 0 ? 0 : Math.round((done / total) * 100);

  const byPriority = {
    [PRIORITY.LOW]: tasks.filter((t) => t.priority === PRIORITY.LOW).length,
    [PRIORITY.MEDIUM]: tasks.filter((t) => t.priority === PRIORITY.MEDIUM).length,
    [PRIORITY.HIGH]: tasks.filter((t) => t.priority === PRIORITY.HIGH).length,
  };

  return { total, todo, inProgress, done, overdue, completionRate, byPriority };
}
