import React, { useRef, useState } from 'react';
import { useDam } from '../context/DamContext';

export function ResourcesPage() {
  const { resources, submitBarrierReport, navigate } = useDam();
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [location, setLocation] = useState('');
  const [details, setDetails] = useState('');
  const [formState, setFormState] = useState<'idle' | 'error' | 'success'>('idle');
  const locationRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!location.trim() || !details.trim()) {
      setFormState('error');
      if (!location.trim()) locationRef.current?.focus();
      return;
    }
    submitBarrierReport(location.trim(), details.trim());
    setFormState('success');
    setLocation('');
    setDetails('');
  };

  return (
    <>
      {/* Page Intro */}
      <section className="bg-light-surface dark:bg-dark-surface border-b border-light-border dark:border-dark-border py-2xl md:py-section lg:py-section-lg hc-surface">
        <div className="max-w-[1200px] mx-auto px-lg md:px-pad-40 lg:px-3xl flex flex-col gap-md">
          <h1 className="font-display text-display-lg-mobile md:text-display-lg text-light-primary dark:text-dark-primary max-w-prose">
            Find help and resources
          </h1>
          <p className="font-body text-body-lg text-light-on-surface dark:text-dark-on-surface max-w-prose text-pretty">
            Plain-language guides, legal aid contacts, assistive device clinics, and Easy Read materials across Ghana.
          </p>
        </div>
      </section>

      {/* Resource Directory Grid */}
      <section className="bg-light-surface-alt dark:bg-dark-surface-alt border-b border-light-border dark:border-dark-border py-2xl md:py-section lg:py-section-lg hc-surface">
        <div className="max-w-[1200px] mx-auto px-lg md:px-pad-40 lg:px-3xl grid grid-cols-1 md:grid-cols-2 gap-lg items-stretch">
          {resources.map((res) => {
            const isExpanded = expandedId === res.id;
            return (
              <article
                key={res.id}
                id={`resource-${res.id}`}
                className="flex flex-col h-full gap-md p-lg md:p-xl rounded-md border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface hc-surface"
              >
                <div className="flex items-center gap-md">
                  <span
                    className={`material-symbols-outlined ${res.iconColorClass} text-3xl shrink-0`}
                    aria-hidden="true"
                  >
                    {res.icon}
                  </span>
                  <h2 className="font-headline text-headline-md text-light-primary dark:text-dark-primary">
                    {res.title}
                  </h2>
                </div>
                <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface text-pretty">
                  {res.description}
                </p>

                {isExpanded && (
                  <div className="p-md rounded bg-light-surface-alt dark:bg-dark-surface-alt border border-light-border dark:border-dark-border flex flex-col gap-xs hc-surface">
                    <ul className="flex flex-col gap-xs font-body text-body-md text-light-on-surface dark:text-dark-on-surface list-disc pl-lg">
                      {res.details.map((detail, idx) => (
                        <li key={idx}>{detail}</li>
                      ))}
                    </ul>
                    <p className="font-label text-label-sm text-light-primary dark:text-dark-primary pt-xs">
                      {res.contactOrAction}
                    </p>
                    {res.id === 'easy-read-library' && (
                      <a
                        href="/?page=stories"
                        onClick={(e) => {
                          if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                          e.preventDefault();
                          navigate('stories');
                        }}
                        className="mt-xs self-start inline-flex items-center gap-xs min-h-12 font-label text-label-lg text-light-link dark:text-dark-link hover:underline hc-link cursor-pointer"
                      >
                        Browse Easy Read &amp; audio stories
                      </a>
                    )}
                  </div>
                )}

                <div className="mt-auto pt-xs flex flex-col md:flex-row md:items-center justify-between gap-sm">
                  <p className="font-label text-label-lg text-light-link dark:text-dark-link tabular-nums">
                    {res.highlight}
                  </p>
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    onClick={() => setExpandedId(isExpanded ? null : res.id)}
                    className="w-full md:w-auto inline-flex items-center justify-center gap-xs min-h-12 px-md py-sm rounded border border-light-border dark:border-dark-border text-light-primary dark:text-dark-primary font-label text-label-sm hover:bg-light-surface-alt dark:hover:bg-dark-surface-alt whitespace-nowrap shrink-0"
                  >
                    <span>{isExpanded ? 'Hide guide' : 'View guide'}</span>
                    <span className="material-symbols-outlined text-base" aria-hidden="true">
                      {isExpanded ? 'expand_less' : 'expand_more'}
                    </span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Report an Accessibility Barrier */}
      <section
        id="report-barrier"
        className="bg-light-surface dark:bg-dark-surface border-b border-light-border dark:border-dark-border py-2xl md:py-section lg:py-section-lg hc-surface"
      >
        <div className="max-w-[1200px] mx-auto px-lg md:px-pad-40 lg:px-3xl grid grid-cols-1 lg:grid-cols-12 gap-xl items-start">
          <div className="lg:col-span-5 flex flex-col gap-md">
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-primary dark:text-dark-primary">
              Report an accessibility barrier
            </h2>
            <p className="font-body text-body-lg text-light-on-surface dark:text-dark-on-surface text-pretty">
              Found an inaccessible public building, bus stop, or website issue? Let our regional team know so we can follow up.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="lg:col-span-7 p-lg md:p-xl rounded-md border border-light-border dark:border-dark-border bg-light-surface-alt dark:bg-dark-surface-alt flex flex-col gap-md hc-surface"
            noValidate
          >
            <div className="flex flex-col gap-xs">
              <label
                htmlFor="bar-location"
                className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
              >
                Location or website page
              </label>
              <input
                ref={locationRef}
                id="bar-location"
                type="text"
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g., Kaneshie Market Footbridge or Clinic Entrance"
                className="w-full min-h-12 px-md py-sm rounded border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface font-body text-body-md"
              />
            </div>
            <div className="flex flex-col gap-xs">
              <label
                htmlFor="bar-details"
                className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
              >
                Describe the barrier
              </label>
              <textarea
                id="bar-details"
                rows={3}
                required
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="What makes this place or page hard to use?"
                className="w-full p-md rounded border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface font-body text-body-md"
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
                <span>Please describe both the location and the barrier.</span>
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
                <span>
                  Barrier report received. Our regional coordinator will review it within 24 hours.
                </span>
              </p>
            )}

            <button
              type="submit"
              className="w-full md:w-auto md:self-start inline-flex items-center justify-center min-h-12 px-xl py-sm rounded bg-blue-900 text-paper font-label text-label-lg hover:bg-blue-600 transition-colors duration-state-change"
            >
              <span>Send barrier report</span>
            </button>
          </form>
        </div>
      </section>
    </>
  );
}
