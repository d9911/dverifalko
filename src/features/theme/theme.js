import { storage } from '../../shared/storage.js';

const KEY = 'doors.theme';

/** Day and night. Until the first choice the page follows the system. */
export function createTheme({ button, translate, language }) {
  const system = matchMedia('(prefers-color-scheme: dark)');
  let chosen = storage.get(KEY);
  const current = () => (chosen === 'day' || chosen === 'night' ? chosen : system.matches ? 'night' : 'day');

  function render() {
    document.documentElement.dataset.theme = current();
    button.textContent = translate(current() === 'day' ? 'to_night' : 'to_day');
  }

  button.addEventListener('click', () => {
    chosen = current() === 'day' ? 'night' : 'day';
    storage.set(KEY, chosen);
    render();
  });
  system.addEventListener('change', render);
  language.subscribe(render);
  render();
}
