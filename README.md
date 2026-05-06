<div align="center">

<img src="icon.png" alt="calendar-event-builder" width="100" />

# calendar-event-builder

</div>

A lightweight React dropdown component that lets users add an event to their calendar of choice — Google Calendar, Apple Calendar, Outlook, or a generic `.ics` file download.

Zero runtime dependencies. Ships ESM + CJS with full TypeScript support.

---

## Installation

```bash
npm install calendar-event-builder
```

React 17 or later is required as a peer dependency.

```bash
npm install react react-dom
```

---

## Usage

```tsx
import { AddToCalendarDropdown } from "calendar-event-builder";

function App() {
  return (
    <AddToCalendarDropdown
      event={{
        title: "Team Meeting",
        description: "Weekly sync with the product team",
        location: "Zoom",
        startTime: new Date("2026-05-10T14:00:00Z"),
        endTime: new Date("2026-05-10T15:00:00Z"),
      }}
    />
  );
}
```

Clicking the button opens a dropdown with options for Google Calendar, Apple Calendar, Outlook, and iCal. Google and Outlook open in a new tab with the event pre-filled; Apple Calendar and iCal trigger an `.ics` file download.

---

## Props

### `event` (required)

| Field         | Type             | Required | Description                                               |
| ------------- | ---------------- | -------- | --------------------------------------------------------- |
| `title`       | `string`         | Yes      | Event title / summary                                     |
| `startTime`   | `Date \| string` | Yes      | Start time — `Date` object or ISO 8601 string             |
| `endTime`     | `Date \| string` | No       | End time — defaults to 1 hour after `startTime`           |
| `allDay`      | `boolean`        | No       | All-day event — omits time from calendar entries          |
| `description` | `string`         | No       | Event description / notes                                 |
| `location`    | `string`         | No       | Physical address or meeting room                          |
| `url`         | `string`         | No       | URL attached to the event (included in `.ics`)            |
| `timezone`    | `string`         | No       | IANA timezone, e.g. `"America/New_York"`. Defaults to UTC |

### Component props

| Prop                | Type                                   | Default             | Description                                |
| ------------------- | -------------------------------------- | ------------------- | ------------------------------------------ |
| `event`             | `CalendarEvent`                        | —                   | The event object (see above)               |
| `buttonText`        | `string`                               | `"Add to Calendar"` | Label on the trigger button                |
| `buttonClassName`   | `string`                               | —                   | Extra CSS class on the trigger button      |
| `dropdownClassName` | `string`                               | —                   | Extra CSS class on the dropdown panel      |
| `providers`         | `CalendarProvider[]`                   | All four            | Subset of providers to display             |
| `onSelect`          | `(provider: CalendarProvider) => void` | —                   | Callback fired when a provider is selected |

`CalendarProvider` is `'google' | 'apple' | 'ical' | 'outlook'`.

---

## Examples

### All-day event

```tsx
<AddToCalendarDropdown
  event={{
    title: "Company Offsite",
    startTime: "2026-09-14",
    endTime: "2026-09-16",
    allDay: true,
    location: "Austin, TX",
  }}
/>
```

### Specific providers only

```tsx
<AddToCalendarDropdown event={event} providers={["google", "outlook"]} />
```

### Custom button text and callback

```tsx
<AddToCalendarDropdown
  event={event}
  buttonText="Save to Calendar"
  onSelect={(provider) => console.log(`Added via ${provider}`)}
/>
```

### Custom styling

```tsx
<AddToCalendarDropdown
  event={event}
  buttonClassName="my-button"
  dropdownClassName="my-dropdown"
/>
```

The component ships with minimal default styles. Override with your own classes or use the utility functions below to build a fully custom UI.

---

## Utility functions

All URL builders and `.ics` generators are exported individually so you can build your own UI without using the dropdown component.

```ts
import {
  buildGoogleCalendarUrl,
  buildOutlookCalendarUrl,
  generateICS,
  downloadICS,
} from "calendar-event-builder";

const event = {
  title: "Standup",
  startTime: new Date("2026-05-10T09:00:00Z"),
};

// Returns a Google Calendar URL string
const googleUrl = buildGoogleCalendarUrl(event);

// Returns an Outlook.com URL string
const outlookUrl = buildOutlookCalendarUrl(event);

// Returns RFC 5545-compliant .ics file content as a string
const icsContent = generateICS(event);

// Triggers a .ics file download in the browser
downloadICS(event);
```

---

## TypeScript

All types are exported from the package root.

```ts
import type {
  CalendarEvent,
  CalendarProvider,
  AddToCalendarDropdownProps,
} from "calendar-event-builder";
```

---

## License

ISC © [Anthony Buncio](https://github.com/anthonybuncio)
