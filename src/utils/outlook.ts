import type { CalendarEvent } from '../types.js';
import { normalizeEventDates } from './format.js';

export function buildOutlookCalendarUrl(event: CalendarEvent): string {
  const { start, end } = normalizeEventDates(event);

  const params = new URLSearchParams({
    subject: event.title,
    startdt: start.toISOString(),
    enddt: end.toISOString(),
  });

  if (event.description) params.set('body', event.description);
  if (event.location) params.set('location', event.location);
  if (event.allDay) params.set('allday', 'true');

  return `https://outlook.live.com/calendar/0/deeplink/compose?${params.toString()}`;
}
