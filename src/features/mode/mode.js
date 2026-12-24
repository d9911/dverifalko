import { storage } from '../../shared/storage.js';

const KEY = 'doors.mode';
const MODES = ['game', 'calculator'];

/** The game and the calculator share one page: every block says in `data-only` where it belongs. */
export function createMode({ root, initial, onChange }) {
  const saved = storage.get(KEY);
  let current = initial ?? (MODES.includes(saved) ? saved : 'game');

  function apply() {
    document.documentElement.dataset.mode = current;
    for (const node of document.querySelectorAll('[data-only]')) node.hidden = node.dataset.only !== current;
    root.querySelector(`[value="${current}"]`).checked = true;
  }

  root.addEventListener('change', ({ target }) => {
    current = target.value;
    storage.set(KEY, current);
    apply();
    onChange(current);
  });
  apply();
  return {
    get: () => current,
    set(mode) {
      current = mode;
      apply();
    },
  };
}
