import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addGuest, addTo, getFavourite, isEmpty, parseStats } from './stats.js';

const NAMES = ['cat', 'owl'];

test('visits are counted and survive saving', () => {
  let stats = parseStats(null, NAMES);
  assert.ok(isEmpty(stats));
  assert.equal(getFavourite(stats), undefined);
  stats = addTo(['cat', 'owl', 'owl'].reduce(addGuest, stats), 'files');
  assert.deepEqual(parseStats(JSON.stringify(stats), NAMES), { knocks: 3, random: 0, files: 1, guests: { cat: 1, owl: 2 } });
  assert.deepEqual(getFavourite(stats), { name: 'owl', count: 2 });
});

test('broken storage gives empty statistics', () => {
  for (const text of ['{', 'null', '[]', '{"knocks":-1,"random":"5","files":1.5,"guests":{"cat":"x","toString":4}}']) {
    assert.deepEqual(parseStats(text, NAMES), { knocks: 0, random: 0, files: 0, guests: { cat: 0, owl: 0 } });
  }
});
