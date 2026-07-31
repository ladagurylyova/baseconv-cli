import assert from 'node:assert/strict';
import test from 'node:test';
import { convertInteger, formatInteger, parseInteger } from '../src/convert.ts';

test('parses decimal, negative, and underscored values', () => {
  assert.deepEqual(parseInteger('255', 10), { ok: true, value: 255n });
  assert.deepEqual(parseInteger('-1010', 2), { ok: true, value: -10n });
  assert.deepEqual(parseInteger('1_000', 10), { ok: true, value: 1000n });
});

test('rejects invalid digits, signs, and bases', () => {
  assert.equal(parseInteger('2', 2).ok, false);
  assert.equal(parseInteger('-', 10).ok, false);
  assert.equal(parseInteger('', 10).ok, false);
  assert.equal(parseInteger('10', 37).ok, false);
  assert.equal(parseInteger('_10', 10).ok, false);
  assert.equal(parseInteger('10_', 10).ok, false);
  assert.equal(parseInteger('1__0', 10).ok, false);
});

test('formats lower and upper case digits', () => {
  assert.equal(formatInteger(255n, 16), 'ff');
  assert.equal(formatInteger(255n, 16, { upperCase: true }), 'FF');
  assert.equal(formatInteger(35n, 36), 'z');
});

test('groups output from the right', () => {
  assert.equal(formatInteger(0b10101010n, 2, { groupSize: 4 }), '1010 1010');
  assert.equal(formatInteger(0x123456n, 16, { groupSize: 3, separator: '_' }), '123_456');
});

test('pads before grouping', () => {
  assert.equal(formatInteger(255n, 16, { pad: 6, groupSize: 2 }), '00 00 ff');
  assert.equal(formatInteger(0n, 10, { pad: 3 }), '000');
});

test('converts across bases', () => {
  assert.deepEqual(convertInteger('255', 10, 16), { ok: true, value: 255n, text: 'ff' });
  assert.deepEqual(convertInteger('1111', 2, 10, { groupSize: 0 }), { ok: true, value: 15n, text: '15' });
  assert.deepEqual(convertInteger('-101', 2, 10), { ok: true, value: -5n, text: '-5' });
});

test('keeps zero stable across bases', () => {
  assert.equal(formatInteger(0n, 2), '0');
  assert.equal(formatInteger(0n, 36), '0');
  assert.equal(formatInteger(0n, 10, { upperCase: true }), '0');
});
