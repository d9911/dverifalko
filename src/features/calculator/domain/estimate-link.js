import { DEFAULT_ORDER, DEFAULT_SPEC, MAX_ITEMS, SWITCHES, normalizeOrder, normalizeSpec } from './estimate.js';
import { DEFAULT_PRICES, normalizePrices } from './prices.js';

const SPEC = Object.keys(DEFAULT_SPEC);
const ORDER = Object.keys(DEFAULT_ORDER);

/**
 * The whole estimate in the part of the address after "#": one `d` for every door, `o` for the works
 * and `p` for the prices that differ from the example ones, so the total is the same for everybody.
 * `look` packs and unpacks the appearance of a door.
 */
export function encodeEstimate({ items, order, prices }, look) {
  const parts = ['mode=calculator'];
  for (const item of items) parts.push(`d=${[look.pack(item), ...SPEC.map((name) => item[name])].join(',')}`);
  parts.push(`o=${ORDER.map((name) => Number(order[name])).join(',')}`);
  const changed = Object.keys(DEFAULT_PRICES).filter((name) => prices[name] !== DEFAULT_PRICES[name]);
  if (changed.length) parts.push(`p=${changed.map((name) => `${name}:${prices[name]}`).join(',')}`);
  return parts.join('&');
}

/** Returns undefined when the text is not an estimate. */
export function decodeEstimate(hash, look) {
  const params = new URLSearchParams(hash.replace(/^#/, ''));
  if (params.get('mode') !== 'calculator') return undefined;
  const items = params.getAll('d').slice(0, MAX_ITEMS).map((text) => {
    const values = text.split(',');
    const spec = values.splice(look.size);
    return { ...look.unpack(values), ...normalizeSpec(Object.fromEntries(SPEC.map((name, index) => [name, spec[index]]))) };
  });
  const order = (params.get('o') ?? '').split(',');
  const works = Object.fromEntries(ORDER.map((name, index) => [name, SWITCHES.includes(name) && order[index] ? order[index] === '1' : order[index]]));
  const prices = Object.fromEntries((params.get('p') ?? '').split(',').map((pair) => pair.split(':')));
  return {
    items: items.length ? items : [{ ...look.unpack([]), ...DEFAULT_SPEC }],
    order: normalizeOrder(works),
    prices: normalizePrices(prices),
  };
}
