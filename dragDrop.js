export class DragDropManager {
  /**
   * @param {HTMLElement} boardEl
   * @param {(id: string, newStatus: string, newIndex: number) => void} onDrop
   */
  constructor(boardEl, onDrop) {
    this.board = boardEl;
    this.onDrop = onDrop;
    this.draggedId = null;
    this._bind();
  }

  _bind() {
    this.board.addEventListener('dragstart', (e) => {
      const card = e.target.closest('.task-card');
      if (!card) return;
      this.draggedId = card.dataset.id;
      card.classList.add('dragging');
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', card.dataset.id);
    });

    this.board.addEventListener('dragend', (e) => {
      const card = e.target.closest('.task-card');
      if (card) card.classList.remove('dragging');
      this.board.querySelectorAll('.column-body').forEach((col) => col.classList.remove('drag-over'));
      this.draggedId = null;
    });

    this.board.addEventListener('dragover', (e) => {
      const column = e.target.closest('.column-body');
      if (!column) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      column.classList.add('drag-over');

      const dragging = this.board.querySelector('.task-card.dragging');
      if (!dragging) return;

      const afterElement = this._getDragAfterElement(column, e.clientY);
      if (afterElement == null) {
        column.appendChild(dragging);
      } else {
        column.insertBefore(dragging, afterElement);
      }
    });

    this.board.addEventListener('dragleave', (e) => {
      const column = e.target.closest('.column-body');
      if (column && !column.contains(e.relatedTarget)) {
        column.classList.remove('drag-over');
      }
    });

    this.board.addEventListener('drop', (e) => {
      const column = e.target.closest('.column-body');
      if (!column) return;
      e.preventDefault();
      column.classList.remove('drag-over');

      const id = e.dataTransfer.getData('text/plain') || this.draggedId;
      if (!id) return;

      const newStatus = column.dataset.status;
      const cards = Array.from(column.querySelectorAll('.task-card'));
      const newIndex = cards.findIndex((c) => c.dataset.id === id);

      this.onDrop(id, newStatus, newIndex === -1 ? cards.length : newIndex);
    });
  }

  _getDragAfterElement(column, y) {
    const cards = Array.from(column.querySelectorAll('.task-card:not(.dragging)'));

    return cards.reduce(
      (closest, card) => {
        const box = card.getBoundingClientRect();
        const offset = y - box.top - box.height / 2;
        if (offset < 0 && offset > closest.offset) {
          return { offset, element: card };
        }
        return closest;
      },
      { offset: Number.NEGATIVE_INFINITY, element: null },
    ).element;
  }
}
