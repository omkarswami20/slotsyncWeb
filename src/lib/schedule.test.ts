import { describe, expect, it } from 'vitest';
import {
  addDays,
  groupByDay,
  sortRules,
  toDateInput,
  toMinutes,
  validateRules,
  filterSlots,
} from './schedule';

describe('toMinutes', () => {
  it('parses clock times', () => {
    expect(toMinutes('09:30')).toBe(570);
    expect(toMinutes('24:00')).toBe(1440);
  });
  it('rejects bad input', () => {
    expect(toMinutes('')).toBeNull();
    expect(toMinutes('9:30')).toBeNull();
    expect(toMinutes('12:60')).toBeNull();
    expect(toMinutes('25:00')).toBeNull();
  });
});

describe('validateRules', () => {
  it('accepts a normal week', () => {
    expect(
      validateRules([
        { weekday: 1, start: '09:00', end: '12:00' },
        { weekday: 1, start: '13:00', end: '17:00' },
        { weekday: 2, start: '09:00', end: '12:00' },
      ]),
    ).toBe('');
  });
  it('allows back-to-back ranges and different days at the same time', () => {
    expect(
      validateRules([
        { weekday: 1, start: '09:00', end: '12:00' },
        { weekday: 1, start: '12:00', end: '14:00' },
        { weekday: 3, start: '09:00', end: '12:00' },
      ]),
    ).toBe('');
  });
  it('rejects end before start, empty times and overlaps', () => {
    expect(validateRules([{ weekday: 1, start: '12:00', end: '09:00' }])).toMatch(
      /after the start/,
    );
    expect(validateRules([{ weekday: 1, start: '', end: '09:00' }])).toMatch(/start and an end/);
    expect(
      validateRules([
        { weekday: 5, start: '09:00', end: '12:00' },
        { weekday: 5, start: '11:00', end: '13:00' },
      ]),
    ).toMatch(/Friday: two time ranges overlap/);
  });
});

describe('helpers', () => {
  it('sorts rules by weekday then start', () => {
    const sorted = sortRules([
      { weekday: 3, start: '09:00', end: '10:00' },
      { weekday: 1, start: '14:00', end: '15:00' },
      { weekday: 1, start: '09:00', end: '10:00' },
    ]);
    expect(sorted.map((r) => `${r.weekday}${r.start}`)).toEqual(['109:00', '114:00', '309:00']);
  });

  it('formats and shifts dates in the local calendar', () => {
    expect(toDateInput(new Date(2026, 11, 31))).toBe('2026-12-31');
    expect(toDateInput(addDays(new Date(2026, 11, 31), 1))).toBe('2027-01-01');
  });

  it('groups slots by local day, keeping order', () => {
    const at = (h: number, d = 21) => new Date(2026, 11, d, h).toISOString();
    const groups = groupByDay([
      { startAt: at(9), endAt: at(10) },
      { startAt: at(10), endAt: at(11) },
      { startAt: at(9, 22), endAt: at(10, 22) },
    ]);
    expect(groups.map((g) => g.slots.length)).toEqual([2, 1]);
  });
});

describe('filterSlots', () => {
  // Built from local times, so the test holds in any time zone.
  const at = (day: number, hour: number) => ({
    startAt: new Date(2030, 0, day, hour).toISOString(),
    endAt: new Date(2030, 0, day, hour + 1).toISOString(),
  });
  const slots = [at(1, 10), at(1, 18), at(2, 18)];

  it('keeps the wanted day and part of the day', () => {
    expect(filterSlots(slots, '2030-01-01', 'evening')).toEqual([slots[1]]);
    expect(filterSlots(slots, null, 'evening')).toEqual([slots[1], slots[2]]);
    expect(filterSlots(slots, null, null)).toEqual(slots);
  });
});
