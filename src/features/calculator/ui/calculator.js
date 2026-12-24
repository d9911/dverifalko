import { createDropdown } from '../../../shared/ui/dropdown.js';
import { createTakeAway } from '../../../shared/take-away.js';
import { DEFAULT_ORDER, DEFAULT_SPEC, MAX_ITEMS, OPTIONS, ORDER_LIMITS, SPEC_LIMITS, SWITCHES } from '../domain/estimate.js';
import { PRICE_GROUPS } from '../domain/prices.js';

/** Texts of the drop-down lists are shared by both sides of the door. */
const optionKey = (name, value) => `${name === 'outside' || name === 'inside' ? 'finish' : name}_${value}`;

function element(tag, properties = {}, ...children) {
  const node = Object.assign(document.createElement(tag), properties);
  node.append(...children);
  return node;
}

/**
 * The controls of the estimate. `actions` change the estimate: select, add, remove, setSpec, setOrder, setPrice,
 * resetPrices, setClient; `files` make the PDF and the table, `getText` and `getLink` give the words to copy.
 * `onTake` is called when a file has been downloaded or sent.
 */
export function createCalculator({ root, translate, actions, files, onTake }) {
  const find = (name) => root.querySelector(`[data-calc="${name}"]`);
  const labels = [];
  const label = (key, tag = 'span', properties) => {
    const node = element(tag, properties);
    labels.push([node, key]);
    return node;
  };
  const takeAway = createTakeAway({ status: find('status'), translate });

  const dropdowns = Object.fromEntries(
    [...root.querySelectorAll('[data-dropdown]')].map((node) => {
      const name = node.dataset.dropdown;
      return [name, createDropdown({ root: node, labelledby: node.dataset.caption, onChange: (value) => actions.setSpec({ [name]: value }) })];
    }),
  );
  for (const group of root.querySelectorAll('[data-choice]')) {
    const name = group.dataset.choice;
    for (const value of OPTIONS[name]) {
      group.append(element('label', { className: 'side' }, element('input', { type: 'radio', name, value }), label(optionKey(name, value))));
    }
  }

  for (const [name, [min, max]] of Object.entries({ ...SPEC_LIMITS, ...ORDER_LIMITS })) {
    for (const input of root.querySelectorAll(`[data-spec="${name}"], [data-order="${name}"]`)) Object.assign(input, { min, max, step: 1 });
  }
  const workPrices = [];
  for (const name of SWITCHES) {
    const price = element('span', { className: 'switch-row__price' });
    const input = element('input', { type: 'checkbox', className: 'switch' });
    input.setAttribute('role', 'switch');
    input.dataset.order = name;
    workPrices.push([price, name]);
    find('works').append(element('label', { className: 'switch-row' }, label(`work_${name}`), price, input));
  }
  for (const [group, prices] of Object.entries(PRICE_GROUPS)) {
    const rows = Object.entries(prices).map(([name, unit]) => {
      const input = element('input', { type: 'number', className: 'number-field', inputMode: 'numeric', min: 0, step: 1 });
      input.dataset.price = name;
      return element('label', { className: 'price-row' }, label(`price_${name}`), input, label(`unit_${unit}`, 'span', { className: 'price-row__unit' }));
    });
    find('prices').append(element('fieldset', {}, label(`prices_${group}`, 'legend'), ...rows));
  }

  /** Sends the value as it is being typed when it is allowed, and corrects it when the field is left. */
  function send(input, isFinal) {
    const { spec, order, price } = input.dataset;
    if (!spec && !order && !price) return;
    if (input.type === 'number') {
      if (!isFinal && !(input.value && input.checkValidity())) return;
      if (isFinal) input.dataset.isDone = '';
    }
    const value = input.type === 'checkbox' ? input.checked : input.value;
    if (spec) actions.setSpec({ [spec]: value === '' ? DEFAULT_SPEC[spec] : value });
    else if (order) actions.setOrder({ [order]: value === '' ? DEFAULT_ORDER[order] : value });
    else actions.setPrice(price, value);
  }
  root.addEventListener('submit', (event) => event.preventDefault());
  root.addEventListener('input', ({ target }) => {
    if (target.type === 'number') send(target, false);
    else if (target.matches('[data-calc="client"]')) actions.setClient(target.value);
  });
  root.addEventListener('change', ({ target }) => {
    if (target.type === 'radio' && target.closest('[data-choice]')) actions.setSpec({ [target.name]: target.value });
    else send(target, true);
  });
  for (const button of root.querySelectorAll('[data-step]')) button.addEventListener('click', () => actions.stepQuantity(Number(button.dataset.step)));
  find('add').addEventListener('click', actions.add);
  find('reset').addEventListener('click', actions.resetPrices);

  takeAway.connectPdf({ downloadButton: find('pdf'), shareButton: find('share'), makePdf: files.makePdf, onTake });
  find('table').addEventListener('click', () => {
    takeAway.download(files.makeTable());
    takeAway.say('table_done');
    onTake();
  });
  find('copy-text').addEventListener('click', () => takeAway.copy(files.getText(), 'estimate_copied'));
  find('copy-link').addEventListener('click', () => takeAway.copy(files.getLink(), 'link_copied'));

  function setNumber(input, value) {
    const isTyping = document.activeElement === input && !('isDone' in input.dataset);
    delete input.dataset.isDone;
    if (!isTyping && input.value !== String(value)) input.value = value;
  }

  function fill(list, rows) {
    list.replaceChildren(
      ...rows.map(({ name, note, value, isStrong }) =>
        element(
          'div',
          { className: isStrong ? 'is-strong' : '' },
          element('dt', {}, name, ...(note ? [element('small', {}, note)] : [])),
          element('dd', {}, value),
        ),
      ),
    );
  }

  return {
    /** `view` has ready texts; the numbers come from the estimate. */
    render({ items, selected, order, prices, client }, view) {
      for (const [node, key] of labels) node.textContent = translate(key);
      const item = items[selected];

      const hadFocus = find('doors').contains(document.activeElement);
      find('doors').replaceChildren(
        ...view.doors.map(({ film, paint, title, size, price }, index) => {
          const dab = element('span', { className: 'calc-door__dab' });
          dab.style.setProperty('--dab', film);
          dab.style.setProperty('--edge', paint);
          const open = element(
            'button',
            { type: 'button', className: 'calc-door__open', onclick: () => actions.select(index) },
            dab,
            element('span', {}, element('strong', {}, title), element('small', {}, size)),
            element('span', { className: 'calc-door__price' }, price),
          );
          if (index === selected) open.setAttribute('aria-current', 'true');
          const remove = element('button', { type: 'button', className: 'button calc-door__remove', disabled: items.length === 1, onclick: () => actions.remove(index) }, '×');
          remove.setAttribute('aria-label', `${translate('delete')}: ${title}`);
          return element('li', {}, open, remove);
        }),
      );
      if (hadFocus) find('doors').querySelector('[aria-current]').focus({ preventScroll: true });
      find('add').disabled = items.length >= MAX_ITEMS;

      for (const [name, dropdown] of Object.entries(dropdowns)) {
        dropdown.render(
          OPTIONS[name].map((value) => ({ value, text: translate(optionKey(name, value)) })),
          item[name],
        );
      }
      for (const input of root.querySelectorAll('[data-choice] input')) input.checked = item[input.name] === input.value;
      for (const input of root.querySelectorAll('[data-spec]')) setNumber(input, item[input.dataset.spec]);
      for (const input of root.querySelectorAll('[data-order]')) {
        if (input.type === 'checkbox') input.checked = order[input.dataset.order];
        else setNumber(input, order[input.dataset.order]);
      }
      find('delivery-details').hidden = !order.delivery;
      for (const input of root.querySelectorAll('[data-price]')) setNumber(input, prices[input.dataset.price]);
      for (const [node, name] of workPrices) node.textContent = view.workPrice(name);
      if (document.activeElement !== find('client')) find('client').value = client;

      find('block').textContent = view.block;
      find('door-title').textContent = view.doors[selected].title;
      fill(find('door-lines'), view.doorLines);
      fill(find('totals'), view.totals);
      find('sum').textContent = view.sum;
      find('example').hidden = !view.isExample;
      find('reset').disabled = view.isExample;
    },
  };
}
