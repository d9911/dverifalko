let count = 0;

/**
 * A drop-down list. `root` is an empty element, `labelledby` is the id of its caption.
 * The focus stays on the button; the arrow keys, Home, End and letters move the highlighted option.
 */
export function createDropdown({ root, labelledby, onChange }) {
  const id = `dropdown-${++count}`;
  const button = document.createElement('button');
  const text = document.createElement('span');
  const list = document.createElement('ul');
  let options = [];
  let value;
  let active = 0;
  let typed = '';
  let typedAt = 0;

  root.classList.add('dropdown');
  button.className = 'button dropdown__button';
  button.type = 'button';
  button.id = id;
  text.id = `${id}-value`;
  list.id = `${id}-list`;
  list.className = 'dropdown__list';
  list.hidden = true;
  list.setAttribute('role', 'listbox');
  for (const [name, content] of Object.entries({ role: 'combobox', 'aria-haspopup': 'listbox', 'aria-expanded': 'false', 'aria-controls': list.id })) {
    button.setAttribute(name, content);
  }
  if (labelledby) {
    button.setAttribute('aria-labelledby', `${labelledby} ${text.id}`);
    list.setAttribute('aria-labelledby', labelledby);
  }
  button.append(text);
  root.replaceChildren(button, list);

  const isOpen = () => !list.hidden;

  function highlight(index) {
    active = Math.min(options.length - 1, Math.max(0, index));
    [...list.children].forEach((node, position) => node.classList.toggle('is-active', position === active));
    button.setAttribute('aria-activedescendant', `${id}-${active}`);
    list.children[active]?.scrollIntoView({ block: 'nearest' });
  }

  function open() {
    list.hidden = false;
    button.setAttribute('aria-expanded', 'true');
    // Near the lower edge of the window the list opens upwards.
    const { top, bottom } = button.getBoundingClientRect();
    list.classList.toggle('is-above', bottom + list.offsetHeight + 12 > innerHeight && top > innerHeight - bottom);
    highlight(options.findIndex((option) => option.value === value));
  }

  function close() {
    list.hidden = true;
    button.setAttribute('aria-expanded', 'false');
    button.removeAttribute('aria-activedescendant');
  }

  function choose(index) {
    close();
    const next = options[index]?.value;
    if (next === undefined || next === value) return;
    value = next;
    show();
    onChange(value);
  }

  function show() {
    text.textContent = options.find((option) => option.value === value)?.text ?? '';
    [...list.children].forEach((node, index) => node.setAttribute('aria-selected', String(options[index].value === value)));
  }

  function findByLetters(key, timeStamp) {
    typed = timeStamp - typedAt < 700 ? typed + key : key;
    typedAt = timeStamp;
    const index = options.findIndex((option) => option.text.toLowerCase().startsWith(typed.toLowerCase()));
    if (index < 0) return;
    if (!isOpen()) open();
    highlight(index);
  }

  button.addEventListener('click', () => (isOpen() ? close() : open()));
  button.addEventListener('blur', close);
  button.addEventListener('keydown', (event) => {
    const { key } = event;
    const moves = { ArrowDown: active + 1, ArrowUp: active - 1, Home: 0, End: options.length - 1 };
    if (key === 'Tab') return;
    if (key === 'Escape') {
      if (!isOpen()) return;
      close();
    } else if (key === 'Enter' || (key === ' ' && timeSince(event) > 700)) {
      if (isOpen()) choose(active);
      else open();
    } else if (Object.hasOwn(moves, key)) {
      if (isOpen()) highlight(moves[key]);
      else open();
    } else if (key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) findByLetters(key, event.timeStamp);
    else return;
    event.preventDefault();
  });
  const timeSince = (event) => event.timeStamp - typedAt;
  // A press on the list must not take the focus away from the button.
  list.addEventListener('pointerdown', (event) => event.preventDefault());
  list.addEventListener('mousedown', (event) => event.preventDefault());
  list.addEventListener('pointermove', ({ target }) => {
    const index = [...list.children].indexOf(target.closest('li'));
    if (index >= 0 && index !== active) highlight(index);
  });
  list.addEventListener('click', ({ target }) => {
    const index = [...list.children].indexOf(target.closest('li'));
    if (index >= 0) choose(index);
  });

  return {
    /** `options` is a list of { value, text }. */
    render(nextOptions, nextValue) {
      const isSame = nextOptions.length === options.length && nextOptions.every((option, index) => option.value === options[index].value && option.text === options[index].text);
      if (!isSame) {
        options = nextOptions;
        list.replaceChildren(
          ...options.map((option, index) => {
            const node = document.createElement('li');
            node.id = `${id}-${index}`;
            node.setAttribute('role', 'option');
            node.textContent = option.text;
            return node;
          }),
        );
      }
      value = nextValue;
      show();
    },
  };
}
