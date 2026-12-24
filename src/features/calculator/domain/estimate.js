// The estimate: doors, works, discount and tax. All sizes are millimetres, all sums are whole roubles. No browser APIs here.
export const OPTIONS = {
  type: ['steel', 'wood', 'glass'],
  format: ['single', 'half', 'double'],
  measured: ['opening', 'block'],
  outside: ['paint', 'film', 'veneer', 'none'],
  inside: ['film', 'paint', 'veneer', 'none'],
  trim: ['none', 'one', 'both'],
};
export const SPEC_LIMITS = { width: [500, 3000], height: [1000, 3000], wall: [50, 1000], quantity: [1, 99] };
export const ORDER_LIMITS = { km: [0, 5000], floor: [0, 100], discount: [0, 100], vat: [0, 100] };
export const SWITCHES = ['measure', 'delivery', 'dismantling', 'installation'];
export const MAX_ITEMS = 20;
export const DEFAULT_SPEC = Object.freeze({
  type: 'steel',
  format: 'single',
  measured: 'opening',
  width: 900,
  height: 2100,
  wall: 80,
  outside: 'paint',
  inside: 'film',
  trim: 'one',
  quantity: 1,
});
export const DEFAULT_ORDER = Object.freeze({ measure: true, delivery: true, dismantling: false, installation: true, km: 10, floor: 0, discount: 0, vat: 0 });

/** Parts of the width that belong to the leaf with the handle. */
export const MAIN_LEAF = { single: 1, half: 2 / 3, double: 1 / 2 };

function whole(value, [min, max], fallback) {
  const number = Number.parseInt(value, 10);
  return Number.isNaN(number) ? fallback : Math.min(max, Math.max(min, number));
}

export function normalizeSpec(input = {}) {
  const spec = {};
  for (const [name, values] of Object.entries(OPTIONS)) spec[name] = values.includes(input[name]) ? input[name] : DEFAULT_SPEC[name];
  for (const [name, limits] of Object.entries(SPEC_LIMITS)) spec[name] = whole(input[name], limits, DEFAULT_SPEC[name]);
  return spec;
}

export function normalizeOrder(input = {}) {
  const order = {};
  for (const name of SWITCHES) order[name] = typeof input[name] === 'boolean' ? input[name] : DEFAULT_ORDER[name];
  for (const [name, limits] of Object.entries(ORDER_LIMITS)) order[name] = whole(input[name], limits, DEFAULT_ORDER[name]);
  return order;
}

/** The door block is smaller than the opening: a gap for the foam at both sides and at the top. */
export function getBlock({ measured, width, height }, { gap }) {
  return measured === 'opening' ? { width: width - 2 * gap, height: height - gap } : { width, height };
}

const line = (name, quantity, rate, unit) => ({ name, quantity, rate, unit, sum: Math.round(quantity * rate) });
const total = (lines) => lines.reduce((sum, item) => sum + item.sum, 0);

/** `item` is a specification together with the look of the door: its model and extras have a price as well. */
export function priceItem(item, prices) {
  const block = getBlock(item, prices);
  const area = (block.width * block.height) / 1e6;
  const around = (2 * block.height + block.width) / 1000;
  const lines = [line(`type-${item.type}`, area, prices[`type-${item.type}`], 'm2')];
  // An entrance door stands on a threshold, so its frame goes all the way round.
  lines.push(line('frame', around + (item.type === 'steel' ? block.width / 1000 : 0), prices.frame, 'm'));
  if (item.format !== 'single') lines.push(line('second-leaf', 1, prices['second-leaf'], 'piece'));
  for (const side of ['outside', 'inside']) {
    if (item[side] !== 'none') lines.push({ ...line(`finish-${item[side]}`, area, prices[`finish-${item[side]}`], 'm2'), side });
  }
  if (item.model !== 'panels') lines.push(line(`model-${item.model}`, 1, prices[`model-${item.model}`], 'piece'));
  if (item.wall > prices.depth) lines.push(line('extension', (around * (item.wall - prices.depth)) / 1000, prices.extension, 'm2'));
  if (item.trim !== 'none') lines.push(line('trim', around * (item.trim === 'both' ? 2 : 1), prices.trim, 'm'));
  for (const extra of item.extras) lines.push(line(`extra-${extra}`, 1, prices[`extra-${extra}`], 'piece'));
  const each = total(lines);
  return { block, area, lines, each, sum: each * item.quantity };
}

export function calculateEstimate({ items, order, prices }) {
  const doors = items.map((item) => priceItem(item, prices));
  const count = items.reduce((sum, { quantity }) => sum + quantity, 0);
  const leaves = items.reduce((sum, { quantity, format }) => sum + quantity * (format === 'single' ? 1 : 2), 0);
  const works = [];
  if (order.measure) works.push(line('measure', 1, prices.measure, 'order'));
  if (order.delivery) {
    works.push(line('delivery', 1, prices.delivery, 'order'));
    if (order.km) works.push(line('km', order.km, prices.km, 'km'));
    if (order.floor) works.push(line('lift', order.floor * count, prices.lift, 'floor'));
  }
  if (order.dismantling) works.push(line('dismantling', count, prices.dismantling, 'piece'));
  if (order.installation) works.push(line('installation', leaves, prices.installation, 'leaf'));

  const doorsSum = total(doors);
  const worksSum = total(works);
  const discount = Math.round(((doorsSum + worksSum) * order.discount) / 100);
  const vat = Math.round(((doorsSum + worksSum - discount) * order.vat) / 100);
  const sum = doorsSum + worksSum - discount + vat;
  return { doors, works, count, doorsSum, worksSum, discount, vat, sum, dealer: Math.round((sum * prices.dealer) / 100) };
}
