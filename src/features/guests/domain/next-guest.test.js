import assert from 'node:assert/strict';
import { test } from 'node:test';
import { nextGuest } from './next-guest.js';

const NAMES = ['cat', 'goose', 'owl'];

test('everyone is met in as many knocks as there are residents', () => {
  const met = [];
  for (const _ of NAMES) met.push(nextGuest(NAMES, met, met.at(-1)));
  assert.deepEqual(met.toSorted(), NAMES);
});

test('the same resident does not open twice in a row', () => {
  assert.equal(nextGuest(NAMES, NAMES, 'cat', () => 0), 'goose');
});
