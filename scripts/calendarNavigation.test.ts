import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getKeyboardNavigationDate } from '../src/components/analytics/calendarNavigation';

test('arrow keys move by a day or a week across month boundaries', () => {
  const date = new Date(2026, 9, 31);

  assert.deepEqual(getKeyboardNavigationDate(date, 'ArrowLeft'), new Date(2026, 9, 30));
  assert.deepEqual(getKeyboardNavigationDate(date, 'ArrowRight'), new Date(2026, 10, 1));
  assert.deepEqual(getKeyboardNavigationDate(date, 'ArrowUp'), new Date(2026, 9, 24));
  assert.deepEqual(getKeyboardNavigationDate(date, 'ArrowDown'), new Date(2026, 10, 7));
});

test('PageUp and PageDown change months and clamp to the last valid day', () => {
  const date = new Date(2026, 0, 31);

  assert.deepEqual(getKeyboardNavigationDate(date, 'PageUp'), new Date(2025, 11, 31));
  assert.deepEqual(getKeyboardNavigationDate(date, 'PageDown'), new Date(2026, 1, 28));
});

test('unhandled keys do not change the date', () => {
  assert.equal(getKeyboardNavigationDate(new Date(2026, 9, 18), 'Enter'), null);
});
