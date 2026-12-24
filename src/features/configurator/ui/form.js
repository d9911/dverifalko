import { EXTRAS, FILMS, HANDLES, LIMITS, MODELS, OPENINGS, PAINTS, clampSize } from '../domain/door.js';

const CHOICES = { paint: PAINTS, film: FILMS, handle: HANDLES };

function element(tag, properties = {}, ...children) {
  const node = Object.assign(document.createElement(tag), properties);
  node.append(...children);
  return node;
}

/** Fills the empty groups of the form and reports every change of the door. */
export function createForm({ root, onChange }) {
  const group = (name) => root.querySelector(`[data-group="${name}"]`);
  const texts = [];
  const text = (key) => {
    const node = element('span');
    texts.push([node, key]);
    return node;
  };

  for (const [name, colors] of Object.entries(CHOICES)) {
    for (const [value, color] of Object.entries(colors)) {
      const dab = element('span', { className: 'swatch__dab' });
      dab.style.setProperty('--dab', color);
      const label = text(`${name}_${value}`);
      label.className = 'sr-only';
      group(name).append(element('label', { className: 'swatch' }, element('input', { type: 'radio', name, value }), dab, label));
    }
  }
  const prices = [];
  for (const value of Object.keys(MODELS)) {
    const node = element('span', { className: 'side__price' });
    prices.push([node, `model-${value}`]);
    group('model').append(element('label', { className: 'side' }, element('input', { type: 'radio', name: 'model', value }), text(`model_${value}`), node));
  }
  for (const value of OPENINGS) {
    group('opening').append(element('label', { className: 'side' }, element('input', { type: 'radio', name: 'opening', value }), text(`opening_${value}`)));
  }
  for (const value of Object.keys(EXTRAS)) {
    const node = element('span', { className: 'switch-row__price' });
    const input = element('input', { type: 'checkbox', className: 'switch', name: 'extras', value });
    input.setAttribute('role', 'switch');
    prices.push([node, `extra-${value}`]);
    group('extras').append(element('label', { className: 'switch-row' }, text(`extra_${value}`), node, input));
  }
  for (const [name, { min, max }] of Object.entries(LIMITS)) {
    for (const input of root.querySelectorAll(`[data-size="${name}"]`)) Object.assign(input, { min, max, step: 1 });
  }

  root.addEventListener('submit', (event) => event.preventDefault());
  root.addEventListener('input', ({ target }) => {
    if (target.type === 'range') onChange({ [target.dataset.size]: target.value });
  });
  root.addEventListener('change', ({ target }) => {
    if (target.type === 'number') {
      const value = clampSize(target.dataset.size, target.value);
      target.value = value;
      onChange({ [target.dataset.size]: value });
    } else if (target.type === 'radio') onChange({ [target.name]: target.value });
    else if (target.type === 'checkbox') onChange({ extras: [...root.querySelectorAll('[name="extras"]:checked')].map(({ value }) => value) });
  });

  return {
    /** `getPrice` gives the price of `model-…` and `extra-…`: the game and the calculator have different ones. */
    render(door, { translate, formatPrice, getPrice }) {
      for (const [node, key] of texts) node.textContent = translate(key);
      for (const [node, name] of prices) node.textContent = getPrice(name) ? `+${formatPrice(getPrice(name))}` : '';
      for (const name of Object.keys(CHOICES)) root.querySelector(`[data-chosen="${name}"]`).textContent = translate(`${name}_${door[name]}`);
      for (const input of root.querySelectorAll('input')) {
        if (input.type === 'radio') input.checked = door[input.name] === input.value;
        else if (input.type === 'checkbox') input.checked = door.extras.includes(input.value);
        else if (door[input.dataset.size] && Number(input.value) !== door[input.dataset.size]) input.value = door[input.dataset.size];
      }
    },
  };
}
