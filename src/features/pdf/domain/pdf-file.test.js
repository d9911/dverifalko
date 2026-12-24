import assert from 'node:assert/strict';
import { test } from 'node:test';
import { makePdf } from './pdf-file.js';

test('every object of the file is where the table says', () => {
  const page = { jpeg: Uint8Array.of(0xff, 0xd8, 0x00, 0x80, 0xff, 0xd9), width: 1, height: 1 };
  const link = { url: 'https://doors.d9911.org/#width=90', box: [0, 0.9, 1, 1] };
  const text = Buffer.from(makePdf({ title: 'Дверь', pages: [{ ...page, link }, page] })).toString('latin1');
  assert.ok(text.startsWith('%PDF-1.4'));
  const offsets = [...text.matchAll(/^(\d{10}) 00000 n $/gm)].map(([, offset]) => Number(offset));
  assert.equal(offsets.length, 3 + 4 + 3);
  offsets.forEach((offset, index) => assert.ok(text.startsWith(`${index + 1} 0 obj`, offset)));
  assert.ok(text.startsWith('xref', Number(text.match(/startxref\n(\d+)/)[1])));
  assert.match(text, /\/Kids \[7 0 R 10 0 R\] \/Count 2/);
});
