import assert from 'node:assert/strict';
import { test } from 'node:test';
import { decodeDoor, encodeDoor } from './door-link.js';
import { calculatePrice, DEFAULT_DOOR, handleSide, normalizeDoor } from './door.js';

test('price: 5000 + (60 + 110) + (200 + 80) * 1.2', () => {
  assert.equal(calculatePrice(DEFAULT_DOOR).total, 5506);
});

test('extras are added to the price', () => {
  const extras = ['lock', 'handle-set', 'peephole', 'doorbell', 'hinges'];
  assert.equal(calculatePrice({ ...DEFAULT_DOOR, extras }).total, 5506 + 11300);
});

test('the parts of the price add up to the total for every size', () => {
  for (let height = 100; height <= 300; height++) {
    const { base, size, total } = calculatePrice({ width: 77, height, extras: ['lock'] });
    assert.equal(base + size + 3000, total);
  }
});

test('the model adds its price, the dealer price is 85% of the total', () => {
  const price = calculatePrice({ ...DEFAULT_DOOR, model: 'glass' });
  assert.equal(price.total, 5506 + 2500);
  assert.equal(price.dealer, Math.round(8006 * 0.85));
});

test('the handle is mirrored in the room', () => {
  assert.deepEqual([handleSide('left', false), handleSide('left', true)], ['left', 'right']);
  assert.deepEqual([handleSide('right', false), handleSide('right', true)], ['right', 'left']);
});

test('a door survives the trip through a link', () => {
  const door = normalizeDoor({ paint: 'blue', film: 'gold', model: 'planks', handle: 'brass', width: 90, height: 210, opening: 'right', extras: ['hinges', 'lock'] });
  assert.deepEqual(decodeDoor(`#${encodeDoor(door)}`), door);
});

test('a broken link gives a valid door', () => {
  assert.deepEqual(decodeDoor('#paint=constructor&width=9999&height=x&opening=up&extras=toString.lock'), { ...DEFAULT_DOOR, width: 300, extras: ['lock'] });
  assert.deepEqual(decodeDoor(''), { ...DEFAULT_DOOR, extras: [] });
});
