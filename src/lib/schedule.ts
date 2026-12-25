import type { PartOfDay, Rule, Slot } from '../types';

export const WEEKDAYS = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
] as const;

/** "HH:MM" -> minutes after midnight, or null if it is not a valid clock time. */
export function toMinutes(clock: string): number | null {
  const m = /^(\d{2}):(\d{2})$/.exec(clock);
  if (!m) return null;
  const minutes = Number(m[1]) * 60 + Number(m[2]);
  return Number(m[2]) < 60 && minutes <= 1440 ? minutes : null;
}

/** First problem found in a weekly schedule, or '' when it is valid. Mirrors the API rules. */
export function validateRules(rules: Rule[]): string {
  const seen: { weekday: number; start: number; end: number }[] = [];
  for (const r of rules) {
    const day = WEEKDAYS[r.weekday] ?? 'Unknown day';
    const start = toMinutes(r.start);
    const end = toMinutes(r.end);
    if (start === null || end === null) return `${day}: enter both a start and an end time.`;
    if (end <= start) return `${day}: the end time must be after the start time.`;
    if (seen.some((o) => o.weekday === r.weekday && o.start < end && o.end > start)) {
      return `${day}: two time ranges overlap.`;
    }
    seen.push({ weekday: r.weekday, start, end });
  }
  return '';
}

export function sortRules(rules: Rule[]): Rule[] {
  return [...rules].sort((a, b) => a.weekday - b.weekday || a.start.localeCompare(b.start));
}

const pad = (n: number) => String(n).padStart(2, '0');

/** A Date as YYYY-MM-DD in the browser's local calendar. */
export function toDateInput(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function addDays(d: Date, days: number): Date {
  const next = new Date(d);
  next.setDate(next.getDate() + days);
  return next;
}

export function formatTime(iso: string, timeZone?: string): string {
  return new Date(iso).toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
    ...(timeZone ? { timeZone } : {}),
  });
}

export function formatDay(iso: string, timeZone?: string): string {
  return new Date(iso).toLocaleDateString(undefined, {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
    ...(timeZone ? { timeZone } : {}),
  });
}

export function formatDateTime(iso: string): string {
  return `${formatDay(iso)}, ${formatTime(iso)}`;
}

/** Group slots by the day they fall on in the viewer's own time zone. Input order is kept. */
export function groupByDay(slots: Slot[]): { day: string; slots: Slot[] }[] {
  const groups: { day: string; slots: Slot[] }[] = [];
  for (const slot of slots) {
    const day = formatDay(slot.startAt);
    const last = groups[groups.length - 1];
    if (last && last.day === day) last.slots.push(slot);
    else groups.push({ day, slots: [slot] });
  }
  return groups;
}

export function allTimeZones(): string[] {
  const supported = (
    Intl as unknown as { supportedValuesOf?: (key: string) => string[] }
  ).supportedValuesOf?.('timeZone');
  return supported && supported.length > 0 ? supported : ['UTC'];
}

export function browserTimeZone(): string {
  return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
}

/** Keeps the slots on that day and part of the day, both in the viewer's own time zone. */
export function filterSlots(
  slots: Slot[],
  date: string | null,
  partOfDay: PartOfDay | null,
): Slot[] {
  return slots.filter((slot) => {
    const start = new Date(slot.startAt);
    const hour = start.getHours();
    const part = hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : 'evening';
    return (!date || toDateInput(start) === date) && (!partOfDay || part === partOfDay);
  });
}
