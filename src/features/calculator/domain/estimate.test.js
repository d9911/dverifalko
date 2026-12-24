import assert from 'node:assert/strict';
import { test } from 'node:test';
import { decodeEstimate, encodeEstimate } from './estimate-link.js';
import { makeTable } from './estimate-table.js';
import { DEFAULT_ORDER, DEFAULT_SPEC, calculateEstimate, getBlock, priceItem } from './estimate.js';
import { DEFAULT_PRICES, normalizePrices } from './prices.js';

const LOOK = { model: 'panels', extras: [] };
const look = { size: 1, pack: ({ model }) => model, unpack: ([model = 'panels']) => ({ model, extras: [] }) };
const item = { ...LOOK, ...DEFAULT_SPEC };

test('the block is smaller than the opening by the gaps', () => {
  assert.deepEqual(getBlock(item, DEFAULT_PRICES), { width: 880, height: 2090 });
  assert.deepEqual(getBlock({ ...item, measured: 'block' }, DEFAULT_PRICES), { width: 900, height: 2100 });
});

test('price of a door 1000 × 2000 mm counted by hand', () => {
  // Leaf 2 m² × 14000, frame 6 m × 1200, paint 2 × 1500, film 2 × 2800, trim 5 m × 450, wall 180 mm: 5 m × 0.1 m × 5000.
  const door = { ...item, measured: 'block', width: 1000, height: 2000, wall: 180 };
  assert.equal(priceItem(door, DEFAULT_PRICES).each, 28000 + 7200 + 3000 + 5600 + 2250 + 2500);
});

test('works depend on the number of doors and leaves; the discount goes before the tax', () => {
  const door = { ...item, measured: 'block', width: 1000, height: 2000, quantity: 2, format: 'double' };
  const order = { ...DEFAULT_ORDER, km: 10, floor: 3, dismantling: true, discount: 10, vat: 20 };
  const result = calculateEstimate({ items: [door], order, prices: DEFAULT_PRICES });
  assert.equal(result.worksSum, 1500 + 2500 + 500 + 3 * 2 * 300 + 2 * 2000 + 4 * 4500);
  const before = result.doorsSum + result.worksSum;
  assert.equal(result.discount, Math.round(before * 0.1));
  assert.equal(result.sum, before - result.discount + result.vat);
  assert.equal(result.vat, Math.round((before - result.discount) * 0.2));
});

test('the estimate survives the trip through a link together with the prices', () => {
  const estimate = {
    items: [item, { ...item, model: 'glass', type: 'wood', width: 1200, quantity: 3 }],
    order: { ...DEFAULT_ORDER, measure: false, floor: 5, vat: 20 },
    prices: normalizePrices({ ...DEFAULT_PRICES, frame: 999 }),
  };
  assert.deepEqual(decodeEstimate(`#${encodeEstimate(estimate, look)}`, look), estimate);
});

test('a broken link gives a valid estimate, a link of the game gives nothing', () => {
  assert.deepEqual(decodeEstimate('#mode=calculator&d=panels,x,y,z,-5&o=&p=frame:x,toString:1', look), {
    items: [{ ...item, width: 500 }],
    order: DEFAULT_ORDER,
    prices: DEFAULT_PRICES,
  });
  assert.equal(decodeEstimate('#paint=green', look), undefined);
});

test('cells of the table are quoted and cannot start a formula', () => {
  assert.equal(makeTable([['a;b', '=1+1', -5]]), '\uFEFF"a;b";\'=1+1;-5\r\n');
});
