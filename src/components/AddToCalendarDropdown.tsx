import { useState, useRef, useEffect, useCallback } from 'react';
import type { AddToCalendarDropdownProps, CalendarEvent, CalendarProvider } from '../types.js';
import { buildGoogleCalendarUrl } from '../utils/google.js';
import { buildOutlookCalendarUrl } from '../utils/outlook.js';
import { downloadICS } from '../utils/ics.js';

if (typeof document !== 'undefined') {
  const STYLE_ID = 'ceb-styles';
  if (!document.getElementById(STYLE_ID)) {
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      .ceb-container { position: relative; display: inline-block; font-family: inherit; }
      .ceb-button {
        display: inline-flex; align-items: center; gap: 6px;
        padding: 8px 14px; border: 1px solid #d1d5db; border-radius: 6px;
        background: #fff; color: #374151; font-size: 14px; font-weight: 500;
        cursor: pointer; white-space: nowrap; line-height: 1.4;
        transition: background 0.15s, border-color 0.15s;
      }
      .ceb-button:hover { background: #f9fafb; border-color: #9ca3af; }
      .ceb-button:focus-visible { outline: 2px solid #2563eb; outline-offset: 2px; }
      .ceb-chevron { width: 12px; height: 12px; transition: transform 0.15s; }
      .ceb-chevron--open { transform: rotate(180deg); }
      .ceb-dropdown {
        position: absolute; top: calc(100% + 4px); left: 0; z-index: 9999;
        min-width: 180px; background: #fff; border: 1px solid #e5e7eb;
        border-radius: 6px; box-shadow: 0 4px 12px rgba(0,0,0,0.12);
        padding: 4px; list-style: none; margin: 0;
      }
      .ceb-option {
        display: flex; align-items: center; gap: 10px;
        width: 100%; padding: 8px 12px; border: none; background: none;
        color: #374151; font-size: 14px; text-align: left; cursor: pointer;
        border-radius: 4px; transition: background 0.1s;
      }
      .ceb-option:hover, .ceb-option:focus-visible { background: #f3f4f6; outline: none; }
      .ceb-option-icon { width: 16px; height: 16px; flex-shrink: 0; }
    `;
    document.head.appendChild(style);
  }
}

const PROVIDER_ICONS: Record<CalendarProvider, string> = {
  google: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>`,
  apple: `<svg viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg"><path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.7 9.05 7.42c1.32.07 2.22.74 3.01.8.98-.2 1.93-.87 3.05-.78 1.28.12 2.28.67 2.9 1.69-2.65 1.52-2.02 4.8.3 5.73-.44 1.16-.99 2.3-1.26 1.42zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/></svg>`,
  ical: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" xmlns="http://www.w3.org/2000/svg"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`,
  outlook: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M14 2H6C4.9 2 4 2.9 4 4v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8l-6-6z" fill="#0078D4"/><path d="M14 2v6h6" fill="none" stroke="#fff" stroke-width="1.5"/><rect x="7" y="13" width="10" height="1.5" rx=".75" fill="#fff"/><rect x="7" y="16" width="7" height="1.5" rx=".75" fill="#fff"/></svg>`,
};

const PROVIDER_LABELS: Record<CalendarProvider, string> = {
  google: 'Google Calendar',
  apple: 'Apple Calendar',
  ical: 'iCal (.ics)',
  outlook: 'Outlook',
};

const DEFAULT_PROVIDERS: CalendarProvider[] = ['google', 'apple', 'ical', 'outlook'];

function handleProviderAction(provider: CalendarProvider, event: CalendarEvent): void {
  switch (provider) {
    case 'google':
      window.open(buildGoogleCalendarUrl(event), '_blank', 'noopener,noreferrer');
      break;
    case 'outlook':
      window.open(buildOutlookCalendarUrl(event), '_blank', 'noopener,noreferrer');
      break;
    case 'apple':
    case 'ical':
      downloadICS(event);
      break;
  }
}

export function AddToCalendarDropdown({
  event,
  buttonText = 'Add to Calendar',
  buttonClassName,
  dropdownClassName,
  providers = DEFAULT_PROVIDERS,
  onSelect,
}: AddToCalendarDropdownProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const firstOptionRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    firstOptionRef.current?.focus();

    const onMouseDown = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };

    document.addEventListener('mousedown', onMouseDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onMouseDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const handleOptionKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        const next = containerRef.current?.querySelectorAll<HTMLButtonElement>('.ceb-option')[index + 1];
        next?.focus();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        const prev = containerRef.current?.querySelectorAll<HTMLButtonElement>('.ceb-option')[index - 1];
        prev?.focus();
      }
    },
    []
  );

  const handleSelect = useCallback(
    (provider: CalendarProvider) => {
      handleProviderAction(provider, event);
      onSelect?.(provider);
      setOpen(false);
    },
    [event, onSelect]
  );

  return (
    <div className="ceb-container" ref={containerRef}>
      <button
        type="button"
        className={`ceb-button${buttonClassName ? ` ${buttonClassName}` : ''}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        {buttonText}
        <svg
          className={`ceb-chevron${open ? ' ceb-chevron--open' : ''}`}
          viewBox="0 0 12 12"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <path d="M2 4l4 4 4-4" />
        </svg>
      </button>

      {open && (
        <ul
          role="listbox"
          aria-label="Add to calendar options"
          className={`ceb-dropdown${dropdownClassName ? ` ${dropdownClassName}` : ''}`}
        >
          {providers.map((provider, index) => (
            <li key={provider} role="none">
              <button
                ref={index === 0 ? firstOptionRef : undefined}
                type="button"
                role="option"
                aria-selected={false}
                tabIndex={0}
                className="ceb-option"
                onClick={() => handleSelect(provider)}
                onKeyDown={(e) => handleOptionKeyDown(e, index)}
                dangerouslySetInnerHTML={undefined}
              >
                <span
                  className="ceb-option-icon"
                  aria-hidden="true"
                  dangerouslySetInnerHTML={{ __html: PROVIDER_ICONS[provider] }}
                />
                {PROVIDER_LABELS[provider]}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
