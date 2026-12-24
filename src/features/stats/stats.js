import { storage } from '../../shared/storage.js';
import { addGuest, addTo, getFavourite, isEmpty, parseStats } from './domain/stats.js';

const KEY = 'doors.stats';
const CONFIRM_MS = 4000;

/** Counters of this browser on small house plates. `onReset` is called when the visitor clears them. */
export function createStats({ root, names, translate, onReset }) {
  const find = (name) => root.querySelector(`[data-stats="${name}"]`);
  const resetButton = find('reset');
  let stats = parseStats(storage.get(KEY), names);
  let confirmTimer;

  function render() {
    for (const name of ['knocks', 'random', 'files']) find(name).textContent = stats[name];
    const favourite = getFavourite(stats);
    find('favourite').textContent = favourite ? translate('stats_favourite', { name: translate(`guest_${favourite.name}`), count: favourite.count }) : translate('stats_nobody');
    resetButton.hidden = isEmpty(stats);
    resetButton.textContent = translate(confirmTimer ? 'stats_confirm' : 'stats_reset');
  }

  function change(next) {
    stats = next;
    storage.set(KEY, JSON.stringify(stats));
    render();
  }

  function stopConfirming() {
    clearTimeout(confirmTimer);
    confirmTimer = undefined;
  }

  // The first press asks, the second one clears.
  resetButton.addEventListener('click', () => {
    if (!confirmTimer) {
      confirmTimer = setTimeout(() => {
        stopConfirming();
        render();
      }, CONFIRM_MS);
      render();
      return;
    }
    stopConfirming();
    change(parseStats(null, names));
    find('title').focus();
    onReset();
  });

  return {
    render,
    add: (counter) => change(addTo(stats, counter)),
    meet: (name) => change(addGuest(stats, name)),
  };
}
