import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addDoor, parseList } from './saved-list.js';

test('a repeated door moves to the top, the list keeps 12 doors', () => {
  assert.deepEqual(addDoor(['a', 'b'], 'b'), ['b', 'a']);
  assert.equal(addDoor(Array.from({ length: 12 }, (_, index) => `${index}`), 'new').length, 12);
});

test('broken storage gives an empty list', () => {
  assert.deepEqual([parseList(null), parseList('{'), parseList('{}'), parseList('[1,"a"]')], [[], [], [], ['a']]);
});
