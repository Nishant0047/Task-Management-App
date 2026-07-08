import { VALIDATION_RULES, PRIORITY, STATUS } from './constants.js';

export function validateTask(data) {
  const errors = {};
  const title = (data.title || '').trim();

  if (!title) {
    errors.title = 'Title is required.';
  } else if (title.length < VALIDATION_RULES.TITLE_MIN) {
    errors.title = `Title must be at least ${VALIDATION_RULES.TITLE_MIN} characters.`;
  } else if (title.length > VALIDATION_RULES.TITLE_MAX) {
    errors.title = `Title must be under ${VALIDATION_RULES.TITLE_MAX} characters.`;
  }

  if (data.description && data.description.length > VALIDATION_RULES.DESCRIPTION_MAX) {
    errors.description = `Description must be under ${VALIDATION_RULES.DESCRIPTION_MAX} characters.`;
  }

  if (!Object.values(PRIORITY).includes(data.priority)) {
    errors.priority = 'Choose a priority.';
  }

  if (!Object.values(STATUS).includes(data.status)) {
    errors.status = 'Choose a status.';
  }

  if (data.dueDate && Number.isNaN(new Date(data.dueDate).getTime())) {
    errors.dueDate = 'Enter a valid date.';
  }

  return { isValid: Object.keys(errors).length === 0, errors };
}
