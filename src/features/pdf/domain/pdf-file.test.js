import assert from 'node:assert/strict';
import { test } from 'node:test';
import { makePdf } from './pdf-file.js';

test('every object of the file is where the table says', () => {
  const file = makePdf({
    jpeg: Uint8Array.of(0xff, 0xd8, 0x00, 0x80, 0xff, 0xd9),
    width: 1,
    height: 1,
    title: 'Дверь',
    link: { url: 'https://doors.d9911.org/#width=90', box: [0, 0.9, 1, 1] },
  });
  const text = Buffer.from(file).toString('latin1');
  assert.ok(text.startsWith('%PDF-1.4'));
  const offsets = [...text.matchAll(/^(\d{10}) 00000 n $/gm)].map(([, offset]) => Number(offset));
  assert.equal(offsets.length, 7);
  offsets.forEach((offset, index) => assert.ok(text.startsWith(`${index + 1} 0 obj`, offset)));
  assert.ok(text.startsWith('xref', Number(text.match(/startxref\n(\d+)/)[1])));
});
