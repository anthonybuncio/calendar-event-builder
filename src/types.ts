export interface CalendarEvent {
  title: string;
  startTime: Date | string;
  endTime?: Date | string;
  allDay?: boolean;
  description?: string;
  location?: string;
  url?: string;
  timezone?: string;
}

export type CalendarProvider = 'google' | 'apple' | 'ical' | 'outlook';

export interface AddToCalendarDropdownProps {
  event: CalendarEvent;
  buttonText?: string;
  buttonClassName?: string;
  dropdownClassName?: string;
  providers?: CalendarProvider[];
  onSelect?: (provider: CalendarProvider) => void;
}
