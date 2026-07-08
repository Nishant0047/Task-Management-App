import { NOTIFICATION_TYPES, NOTIFICATION_DURATION, ICONS } from './constants.js';

const TYPE_ICON = {
  [NOTIFICATION_TYPES.SUCCESS]: ICONS.check,
  [NOTIFICATION_TYPES.ERROR]: ICONS.alertCircle,
  [NOTIFICATION_TYPES.WARNING]: ICONS.alertCircle,
  [NOTIFICATION_TYPES.INFO]: ICONS.info,
};

export class NotificationManager {
  constructor(containerEl) {
    this.container = containerEl;
  }

  show(message, type = NOTIFICATION_TYPES.INFO, duration = NOTIFICATION_DURATION) {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.setAttribute('role', 'status');
    toast.innerHTML = `
      <span class="toast-icon">${TYPE_ICON[type] || ICONS.info}</span>
      <span class="toast-message"></span>
      <button class="toast-close" aria-label="Dismiss notification">${ICONS.close}</button>
    `;
    toast.querySelector('.toast-message').textContent = message;

    const remove = () => {
      toast.classList.add('toast-leaving');
      toast.addEventListener('animationend', () => toast.remove(), { once: true });
    };

    toast.querySelector('.toast-close').addEventListener('click', remove);
    this.container.appendChild(toast);

    if (duration > 0) setTimeout(remove, duration);
    return toast;
  }

  success(message, duration) { return this.show(message, NOTIFICATION_TYPES.SUCCESS, duration); }
  error(message, duration) { return this.show(message, NOTIFICATION_TYPES.ERROR, duration); }
  warning(message, duration) { return this.show(message, NOTIFICATION_TYPES.WARNING, duration); }
  info(message, duration) { return this.show(message, NOTIFICATION_TYPES.INFO, duration); }
}
