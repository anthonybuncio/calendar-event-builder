import type { CalendarEvent } from '../types.js';
import { normalizeEventDates, toGoogleDate, toGoogleDateOnly } from './format.js';

export function buildGoogleCalendarUrl(event: CalendarEvent): string {
  const { start, end } = normalizeEventDates(event);

  let dates: string;
  if (event.allDay) {
    dates = `${toGoogleDateOnly(start)}/${toGoogleDateOnly(end)}`;
  } else {
    dates = `${toGoogleDate(start)}/${toGoogleDate(end)}`;
  }

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: event.title,
    dates,
  });

  if (event.description) params.set('details', event.description);
  if (event.location) params.set('location', event.location);
  if (event.timezone) params.set('ctz', event.timezone);

  return `https://www.google.com/calendar/render?${params.toString()}`;
}
