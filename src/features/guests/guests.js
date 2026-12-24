import { storage } from '../../shared/storage.js';
import { nextGuest } from './domain/next-guest.js';

const KEY = 'doors.guests';

/** Everyone who has opened the door. A stranger is a silhouette. */
export function createGuests({ root, residents, translate }) {
  const names = Object.keys(residents);
  const status = root.querySelector('[data-guests-status]');
  let met = (storage.get(KEY) ?? '').split(',').filter((name) => names.includes(name));
  let last;

  const items = names.map((name) => {
    const item = document.createElement('li');
    item.innerHTML = `<svg viewBox="-30 -72 60 76" role="img">${residents[name]}</svg>`;
    root.querySelector('[data-guests]').append(item);
    return [name, item];
  });

  function render() {
    for (const [name, item] of items) {
      const isMet = met.includes(name);
      item.classList.toggle('is-met', isMet);
      item.classList.toggle('is-last', name === last);
      item.firstElementChild.setAttribute('aria-label', translate(isMet ? `guest_${name}` : 'guest_unknown'));
    }
    root.querySelector('[data-guests-count]').textContent = translate('guests_count', { met: met.length, all: names.length });
    const news = last ? translate('guest_opened', { name: translate(`guest_${last}`).toLowerCase() }) + (met.length === names.length ? ` ${translate('guests_all')}` : '') : '';
    // The same words again would be read aloud again.
    if (status.textContent !== news) status.textContent = news;
  }

  return {
    next: () => nextGuest(names, met, last),
    meet(name) {
      last = name;
      if (!met.includes(name)) met = [...met, name];
      storage.set(KEY, met.join(','));
      render();
    },
    forget() {
      met = [];
      last = undefined;
      storage.set(KEY, '');
      render();
    },
    render,
  };
}
