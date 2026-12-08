import assert from 'node:assert/strict';
import test from 'node:test';
import {
  addDays,
  addMonths,
  compareDates,
  daysInMonth,
  formatDate,
  formatISODate,
  formatTime,
  isLeapYear,
  monthGrid,
  parseISODate,
  startOfWeek,
  weekDates,
  weekStartFromLocale,
  weekday,
} from '../../packages/elements/src/dates.mjs';

test('leap years and month lengths follow the Gregorian rule', () => {
  assert.equal(isLeapYear(2024), true);
  assert.equal(isLeapYear(2000), true);
  assert.equal(isLeapYear(1900), false);
  assert.equal(isLeapYear(2023), false);
  assert.equal(daysInMonth(2024, 2), 29);
  assert.equal(daysInMonth(2023, 2), 28);
  assert.equal(daysInMonth(2026, 12), 31);
  assert.equal(parseISODate('2023-02-29'), null);
  assert.deepEqual(parseISODate('2024-02-29'), { year: 2024, month: 2, day: 29 });
});

test('adding days and months clamps month ends and crosses year boundaries', () => {
  assert.deepEqual(addDays({ year: 2024, month: 2, day: 28 }, 1), { year: 2024, month: 2, day: 29 });
  assert.deepEqual(addDays({ year: 2024, month: 2, day: 29 }, 1), { year: 2024, month: 3, day: 1 });
  assert.deepEqual(addDays({ year: 2023, month: 2, day: 28 }, 1), { year: 2023, month: 3, day: 1 });
  assert.deepEqual(addDays({ year: 2026, month: 12, day: 31 }, 1), { year: 2027, month: 1, day: 1 });
  assert.deepEqual(addMonths({ year: 2024, month: 1, day: 31 }, 1), { year: 2024, month: 2, day: 29 });
  assert.deepEqual(addMonths({ year: 2023, month: 1, day: 31 }, 1), { year: 2023, month: 2, day: 28 });
  assert.deepEqual(addMonths({ year: 2024, month: 2, day: 29 }, 12), { year: 2025, month: 2, day: 28 });
  assert.deepEqual(addMonths({ year: 2026, month: 1, day: 15 }, -1), { year: 2025, month: 12, day: 15 });
  assert.equal(compareDates(addDays({ year: 2026, month: 3, day: 1 }, -1), { year: 2026, month: 2, day: 28 }), 0);
});

test('week grids honor Sunday and Monday starts', () => {
  const sunday = { year: 2026, month: 12, day: 6 };
  assert.equal(weekday(sunday), 0);
  assert.equal(formatISODate(startOfWeek(sunday, 0)), '2026-12-06');
  assert.equal(formatISODate(startOfWeek(sunday, 1)), '2026-11-30');
  const mondayGrid = monthGrid(2026, 12, 1);
  assert.equal(formatISODate(mondayGrid[0]), '2026-11-30');
  assert.equal(mondayGrid.length, 42);
  assert.ok(monthGrid(2024, 2, 0).some((day) => day.month === 2 && day.day === 29));
  assert.equal(monthGrid(2023, 2, 0).some((day) => day.month === 2 && day.day === 29), false);
  assert.equal(weekDates(sunday, 0).map(formatISODate)[0], '2026-12-06');
  assert.equal(weekDates(sunday, 1).map(formatISODate)[0], '2026-11-30');
});

test('ISO dates do not shift when the host timezone is behind UTC', () => {
  const parsed = parseISODate('2026-01-01');
  assert.equal(formatISODate(parsed), '2026-01-01');
  assert.equal(formatDate(parsed, 'en-US', { month: 'long', day: 'numeric', year: 'numeric' }), 'January 1, 2026');
  const naive = new Date('2026-01-01');
  if (naive.getTimezoneOffset() > 0) {
    assert.equal(naive.getDate(), 31);
    assert.equal(parsed.day, 1);
  }
  assert.equal(formatTime('09:30', 'en-US'), '9:30 AM');
});

test('locale week start uses Intl and falls back for an unknown tag', () => {
  assert.equal(weekStartFromLocale('en-US') % 7, 0);
  assert.equal(weekStartFromLocale('fr-FR'), 1);
  assert.equal(weekStartFromLocale('not a locale !!!'), 0);
});
