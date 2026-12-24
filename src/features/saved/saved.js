import { storage } from '../../shared/storage.js';
import { addDoor, parseList } from './domain/saved-list.js';

const KEY = 'doors.saved';

/** Doors kept in this browser. `describe` turns a saved link into colours and a caption. */
export function createSaved({ root, translate, describe, getCurrent }) {
  const list = root.querySelector('[data-saved]');
  const saveButton = root.querySelector('[data-save-door]');
  let doors = parseList(storage.get(KEY));

  function render() {
    root.querySelector('[data-saved-empty]').hidden = doors.length > 0;
    list.replaceChildren(
      ...doors.map((door) => {
        const { film, paint, size, price } = describe(door);
        const item = document.createElement('li');
        const link = document.createElement('a');
        const dab = document.createElement('span');
        const caption = document.createElement('span');
        const cost = document.createElement('strong');
        const remove = document.createElement('button');
        link.href = `#${door}`;
        dab.className = 'saved__dab';
        dab.style.setProperty('--dab', film);
        dab.style.setProperty('--edge', paint);
        caption.textContent = size;
        cost.textContent = price;
        link.append(dab, caption, cost);
        remove.className = 'button';
        remove.type = 'button';
        remove.textContent = '×';
        remove.setAttribute('aria-label', `${translate('delete')}: ${size}, ${price}`);
        remove.addEventListener('click', () => {
          change(doors.filter((other) => other !== door));
          saveButton.focus();
        });
        item.append(link, remove);
        return item;
      }),
    );
  }

  function change(next) {
    doors = next;
    storage.set(KEY, JSON.stringify(doors));
    render();
  }

  const add = () => change(addDoor(doors, getCurrent()));
  saveButton.addEventListener('click', add);
  return { add, render };
}
