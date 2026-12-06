import React, { useEffect, useRef, useState } from 'react';
import { useDam } from '../context/DamContext';

export function EventsPage() {
  const { events, selectedEventTitle, submitEventRsvp, rsvps, navigate } = useDam();
  const [name, setName] = useState('');
  const [eventChoice, setEventChoice] = useState(selectedEventTitle);
  const [accommodations, setAccommodations] = useState('');
  const [formState, setFormState] = useState<'idle' | 'error' | 'success'>('idle');
  const nameRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setEventChoice(selectedEventTitle);
  }, [selectedEventTitle]);

  const handleSelectEvent = (selectLabel: string) => {
    setEventChoice(selectLabel);
    navigate('events', { eventTitle: selectLabel, sectionId: 'rsvp-form' });
    window.setTimeout(() => {
      nameRef.current?.focus();
    }, 250);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setFormState('error');
      nameRef.current?.focus();
      return;
    }
    submitEventRsvp(name.trim(), eventChoice, accommodations.trim());
    setFormState('success');
    setName('');
    setAccommodations('');
  };

  return (
    <>
      {/* Page Intro */}
      <section className="bg-light-surface dark:bg-dark-surface border-b border-light-border dark:border-dark-border py-2xl md:py-section lg:py-section-lg hc-surface">
        <div className="max-w-[1200px] mx-auto px-lg md:px-pad-40 lg:px-3xl flex flex-col md:flex-row md:items-end justify-between gap-lg">
          <div className="flex flex-col gap-md max-w-prose">
            <h1 className="font-display text-display-lg-mobile md:text-display-lg text-light-primary dark:text-dark-primary">
              Upcoming accessible events
            </h1>
            <p className="font-body text-body-lg text-light-on-surface dark:text-dark-on-surface text-pretty">
              Every DAM gathering lists step-free access, Ghana Sign Language interpretation, live captions, and low-bandwidth audio options up front.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('staff')}
            className="w-full md:w-auto self-start md:self-auto inline-flex items-center justify-center gap-xs min-h-12 px-lg py-sm rounded border-2 border-blue-900 dark:border-dark-primary text-blue-900 dark:text-dark-primary font-label text-label-lg hover:bg-light-surface-alt dark:hover:bg-dark-surface-alt whitespace-nowrap shrink-0 transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-lg" aria-hidden="true">
              edit_calendar
            </span>
            <span>Update events</span>
          </button>
        </div>
      </section>

      {/* Events Grid */}
      <section className="bg-light-surface-alt dark:bg-dark-surface-alt border-b border-light-border dark:border-dark-border py-2xl md:py-section lg:py-section-lg hc-surface">
        <div className="max-w-[1200px] mx-auto px-lg md:px-pad-40 lg:px-3xl grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-lg items-stretch">
          {events.map((ev, index) => (
            <article
              key={ev.id}
              className={`flex flex-col h-full gap-md p-lg rounded-md border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface shadow-sm hc-surface ${
                events.length === 3 && index === 2 ? 'md:col-span-2 lg:col-span-1' : ''
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-sm">
                <span className="font-label text-label-sm text-light-on-surface-muted dark:text-dark-on-surface-muted tabular-nums md:whitespace-nowrap">
                  {ev.dateLabel}
                </span>
                <span className="inline-flex items-center gap-xs px-sm py-xs rounded-sm bg-green-700 text-paper font-label text-label-sm whitespace-nowrap shrink-0">
                  <span className="material-symbols-outlined text-base" aria-hidden="true">
                    check_circle
                  </span>
                  <span>Accessible: Yes</span>
                </span>
              </div>
              <h2 className="font-headline text-headline-md text-light-primary dark:text-dark-primary">
                {ev.title}
              </h2>
              <p className="font-body text-body-md text-light-on-surface-muted dark:text-dark-on-surface-muted flex items-center gap-xs">
                <span className="material-symbols-outlined text-lg shrink-0" aria-hidden="true">
                  {ev.locationIcon}
                </span>
                <span>{ev.location}</span>
              </p>
              <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface text-pretty">
                {ev.accessInfo}
              </p>
              <button
                type="button"
                onClick={() => handleSelectEvent(ev.selectLabel)}
                className={`mt-auto inline-flex items-center justify-center min-h-12 px-md py-sm rounded font-label text-label-lg transition-colors duration-state-change ${
                  ev.ctaVariant === 'primary'
                    ? 'bg-blue-900 text-paper hover:bg-blue-600'
                    : 'border-2 border-blue-900 dark:border-dark-primary text-blue-900 dark:text-dark-primary hover:bg-light-surface-alt dark:hover:bg-dark-surface-alt'
                }`}
              >
                <span>{ev.ctaLabel}</span>
              </button>
            </article>
          ))}
        </div>
      </section>

      {/* Accessible RSVP & Accommodation Request */}
      <section
        id="rsvp-form"
        className="bg-light-surface dark:bg-dark-surface border-b border-light-border dark:border-dark-border py-2xl md:py-section lg:py-section-lg hc-surface"
      >
        <div className="max-w-[1200px] mx-auto px-lg md:px-pad-40 lg:px-3xl grid grid-cols-1 lg:grid-cols-12 gap-xl items-start">
          <div className="lg:col-span-5 flex flex-col gap-md">
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-primary dark:text-dark-primary">
              Register &amp; request accommodations
            </h2>
            <p className="font-body text-body-lg text-light-on-surface dark:text-dark-on-surface text-pretty">
              Tell us what you need to participate comfortably—such as sign language interpretation, Braille materials, or step-free transport support.
            </p>
            {rsvps.length > 0 && (
              <div className="p-md rounded-md border border-light-border dark:border-dark-border bg-light-surface-alt dark:bg-dark-surface-alt flex flex-col gap-xs hc-surface">
                <span className="font-label text-label-sm text-light-primary dark:text-dark-primary">
                  Your saved registrations ({rsvps.length})
                </span>
                {rsvps.slice(0, 3).map((item) => (
                  <p
                    key={item.id}
                    className="font-body text-label-sm text-light-on-surface-muted dark:text-dark-on-surface-muted"
                  >
                    {item.name} · {item.eventTitle}
                  </p>
                ))}
              </div>
            )}
          </div>

          <form
            onSubmit={handleSubmit}
            className="lg:col-span-7 p-lg md:p-xl rounded-md border border-light-border dark:border-dark-border bg-light-surface-alt dark:bg-dark-surface-alt flex flex-col gap-md hc-surface"
            noValidate
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-md">
              <div className="flex flex-col gap-xs">
                <label
                  htmlFor="ev-name"
                  className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
                >
                  Full name
                </label>
                <input
                  ref={nameRef}
                  id="ev-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Abena Osei"
                  className="w-full min-h-12 px-md py-sm rounded border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface font-body text-body-md"
                />
              </div>
              <div className="flex flex-col gap-xs">
                <label
                  htmlFor="ev-select"
                  className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
                >
                  Event
                </label>
                <select
                  id="ev-select"
                  value={eventChoice}
                  onChange={(e) => setEventChoice(e.target.value)}
                  className="w-full min-h-12 px-md py-sm rounded border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface font-body text-body-md"
                >
                  {events.map((ev) => (
                    <option key={ev.id} value={ev.selectLabel}>
                      {ev.selectLabel}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex flex-col gap-xs">
              <label
                htmlFor="ev-access"
                className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
              >
                Accessibility or language requests (optional)
              </label>
              <input
                id="ev-access"
                type="text"
                value={accommodations}
                onChange={(e) => setAccommodations(e.target.value)}
                placeholder="e.g., Ghana Sign Language, Braille agenda, Twi translation"
                className="w-full min-h-12 px-md py-sm rounded border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface font-body text-body-md"
              />
            </div>

            {formState === 'error' && (
              <p
                role="alert"
                className="inline-flex items-center gap-xs font-body text-body-md text-light-error dark:text-dark-error"
              >
                <span className="material-symbols-outlined text-lg" aria-hidden="true">
                  error
                </span>
                <span>Please enter your full name to confirm your seat.</span>
              </p>
            )}

            {formState === 'success' && (
              <p
                role="status"
                className="inline-flex items-center gap-xs font-body text-body-md text-green-700 dark:text-dark-secondary"
              >
                <span className="material-symbols-outlined text-lg" aria-hidden="true">
                  check_circle
                </span>
                <span>Registration confirmed. We have noted your access preferences.</span>
              </p>
            )}

            <button
              type="submit"
              className="w-full md:w-auto md:self-start inline-flex items-center justify-center min-h-12 px-xl py-sm rounded bg-blue-900 text-paper font-label text-label-lg hover:bg-blue-600 transition-colors duration-state-change"
            >
              <span>Confirm registration</span>
            </button>
          </form>
        </div>
      </section>
    </>
  );
}
