import type { CalendarEvent } from '../types.js';

export function normalizeEventDates(event: CalendarEvent): { start: Date; end: Date } {
  const start = event.startTime instanceof Date ? event.startTime : new Date(event.startTime);
  let end: Date;
  if (event.endTime) {
    end = event.endTime instanceof Date ? event.endTime : new Date(event.endTime);
  } else {
    end = new Date(start.getTime() + 60 * 60 * 1000);
  }
  return { start, end };
}

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

export function toICSDate(date: Date): string {
  return (
    date.getUTCFullYear() +
    pad(date.getUTCMonth() + 1) +
    pad(date.getUTCDate()) +
    'T' +
    pad(date.getUTCHours()) +
    pad(date.getUTCMinutes()) +
    pad(date.getUTCSeconds()) +
    'Z'
  );
}

export function toICSDateOnly(date: Date): string {
  return (
    date.getUTCFullYear() +
    pad(date.getUTCMonth() + 1) +
    pad(date.getUTCDate())
  );
}

export function toGoogleDate(date: Date): string {
  return (
    date.getUTCFullYear() +
    pad(date.getUTCMonth() + 1) +
    pad(date.getUTCDate()) +
    'T' +
    pad(date.getUTCHours()) +
    pad(date.getUTCMinutes()) +
    pad(date.getUTCSeconds())
  );
}

export function toGoogleDateOnly(date: Date): string {
  return (
    date.getUTCFullYear() +
    pad(date.getUTCMonth() + 1) +
    pad(date.getUTCDate())
  );
}

export function addDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * 24 * 60 * 60 * 1000);
}

export function escapeICSText(text: string): string {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\n/g, '\\n');
}

export function foldLine(line: string): string {
  const bytes = new TextEncoder().encode(line);
  if (bytes.length <= 75) return line;

  const chunks: string[] = [];
  let current = '';
  let byteCount = 0;

  for (const char of line) {
    const charBytes = new TextEncoder().encode(char).length;
    if (byteCount + charBytes > 75) {
      chunks.push(current);
      current = ' ' + char;
      byteCount = 1 + charBytes;
    } else {
      current += char;
      byteCount += charBytes;
    }
  }
  if (current) chunks.push(current);

  return chunks.join('\r\n');
}
