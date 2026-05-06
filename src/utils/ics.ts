import type { CalendarEvent } from '../types.js';
import {
  normalizeEventDates,
  toICSDate,
  toICSDateOnly,
  addDays,
  escapeICSText,
  foldLine,
} from './format.js';

export function generateICS(event: CalendarEvent): string {
  const { start, end } = normalizeEventDates(event);
  const uid = `${Date.now()}-${Math.random().toString(36).slice(2)}@calendar-event-builder`;
  const now = toICSDate(new Date());

  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//calendar-event-builder//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${now}`,
  ];

  if (event.allDay) {
    lines.push(`DTSTART;VALUE=DATE:${toICSDateOnly(start)}`);
    lines.push(`DTEND;VALUE=DATE:${toICSDateOnly(addDays(end, 1))}`);
  } else if (event.timezone) {
    lines.push(`DTSTART;TZID=${event.timezone}:${toICSDate(start).replace('Z', '')}`);
    lines.push(`DTEND;TZID=${event.timezone}:${toICSDate(end).replace('Z', '')}`);
  } else {
    lines.push(`DTSTART:${toICSDate(start)}`);
    lines.push(`DTEND:${toICSDate(end)}`);
  }

  lines.push(foldLine(`SUMMARY:${escapeICSText(event.title)}`));

  if (event.description) {
    lines.push(foldLine(`DESCRIPTION:${escapeICSText(event.description)}`));
  }
  if (event.location) {
    lines.push(foldLine(`LOCATION:${escapeICSText(event.location)}`));
  }
  if (event.url) {
    lines.push(foldLine(`URL:${event.url}`));
  }

  lines.push('END:VEVENT', 'END:VCALENDAR');

  return lines.join('\r\n') + '\r\n';
}

export function downloadICS(event: CalendarEvent): void {
  if (typeof document === 'undefined') return;

  const content = generateICS(event);
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${event.title.replace(/[^a-z0-9]/gi, '-').toLowerCase()}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
