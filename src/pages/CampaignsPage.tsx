import React, { useRef, useState } from 'react';
import { useDam } from '../context/DamContext';

export function CampaignsPage() {
  const { campaigns, selectedCampaignId, signPetition, navigate } = useDam();
  const [name, setName] = useState('');
  const [region, setRegion] = useState('Greater Accra');
  const [contact, setContact] = useState('');
  const [campaignChoice, setCampaignChoice] = useState(selectedCampaignId);
  const [formState, setFormState] = useState<'idle' | 'error' | 'success'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const nameInputRef = useRef<HTMLInputElement>(null);

  const handleSelectCampaign = (id: string) => {
    setCampaignChoice(id);
    navigate('campaigns', { campaignId: id, sectionId: 'sign-petition' });
    window.setTimeout(() => {
      nameInputRef.current?.focus();
    }, 250);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !contact.trim()) {
      setFormState('error');
      setErrorMessage('Please enter both your full name and an email or WhatsApp number.');
      return;
    }
    signPetition(name.trim(), region, contact.trim(), campaignChoice);
    setFormState('success');
    setErrorMessage('');
    setName('');
    setContact('');
  };

  return (
    <>
      {/* Page Intro */}
      <section className="bg-light-surface dark:bg-dark-surface border-b border-light-border dark:border-dark-border py-2xl md:py-section lg:py-section-lg hc-surface">
        <div className="max-w-[1200px] mx-auto px-lg md:px-pad-40 lg:px-3xl flex flex-col gap-md">
          <h1 className="font-display text-display-lg-mobile md:text-display-lg text-light-primary dark:text-dark-primary max-w-prose">
            Active campaigns
          </h1>
          <p className="font-body text-body-lg text-light-on-surface dark:text-dark-on-surface max-w-prose text-pretty">
            Member-led actions pushing for step-free transit, inclusive classrooms, and sign language interpreters in public hospitals.
          </p>
        </div>
      </section>

      {/* Campaign Cards */}
      <section className="bg-light-surface-alt dark:bg-dark-surface-alt border-b border-light-border dark:border-dark-border py-2xl md:py-section lg:py-section-lg hc-surface">
        <div className="max-w-[1200px] mx-auto px-lg md:px-pad-40 lg:px-3xl grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-lg items-stretch">
          {campaigns.map((camp, index) => {
            const pct = Math.min(100, Math.round((camp.currentCount / camp.targetCount) * 100));
            const badgeBg =
              camp.badgeColor === 'green'
                ? 'bg-green-700 text-paper'
                : camp.badgeColor === 'orange'
                  ? 'bg-orange-600 text-paper'
                  : 'bg-blue-900 text-paper';
            const barBg =
              camp.barColor === 'green'
                ? 'bg-green-700 dark:bg-dark-secondary'
                : camp.barColor === 'orange'
                  ? 'bg-orange-600 dark:bg-dark-accent'
                  : 'bg-blue-600 dark:bg-dark-link';

            return (
              <article
                key={camp.id}
                className={`flex flex-col h-full gap-md p-lg rounded-md border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface shadow-sm hc-surface ${
                  index === 2 ? 'md:col-span-2 lg:col-span-1' : ''
                }`}
              >
                <span
                  className={`inline-flex items-center gap-xs self-start px-sm py-xs rounded-sm font-label text-label-sm ${badgeBg}`}
                >
                  <span className="material-symbols-outlined text-base" aria-hidden="true">
                    {camp.icon}
                  </span>
                  <span>{camp.category}</span>
                </span>
                <h2 className="font-headline text-headline-md text-light-primary dark:text-dark-primary">
                  {camp.title}
                </h2>
                <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface text-pretty">
                  {camp.description}
                </p>
                <div className="mt-auto pt-sm flex flex-col gap-sm">
                  <div className="flex flex-wrap items-center justify-between gap-xs sm:gap-sm font-label text-label-sm tabular-nums">
                    <span>{camp.progressLabel}</span>
                    <span className="shrink-0">{camp.progressRightLabel}</span>
                  </div>
                  <div
                    className="w-full h-2.5 rounded-full bg-light-surface-alt dark:bg-dark-surface-alt overflow-hidden border border-light-border dark:border-dark-border"
                    role="progressbar"
                    aria-valuenow={pct}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`${camp.title} progress`}
                  >
                    <div className={`h-full ${barBg}`} style={{ width: `${pct}%` }} />
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSelectCampaign(camp.id)}
                    className="mt-sm inline-flex items-center justify-center min-h-12 px-md py-sm rounded bg-blue-900 text-paper font-label text-label-lg hover:bg-blue-600 transition-colors duration-state-change"
                  >
                    <span>{camp.ctaLabel}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Sign the Petition Inline Form */}
      <section
        id="sign-petition"
        className="bg-light-surface dark:bg-dark-surface border-b border-light-border dark:border-dark-border py-2xl md:py-section lg:py-section-lg hc-surface"
      >
        <div className="max-w-[1200px] mx-auto px-lg md:px-pad-40 lg:px-3xl grid grid-cols-1 lg:grid-cols-12 gap-xl items-start">
          <div className="lg:col-span-5 flex flex-col gap-md">
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-primary dark:text-dark-primary">
              Add your voice
            </h2>
            <p className="font-body text-body-lg text-light-on-surface dark:text-dark-on-surface text-pretty">
              Sign once to support our 2026 campaign goals. We never share your contact details with third parties.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="lg:col-span-7 p-lg md:p-xl rounded-md border border-light-border dark:border-dark-border bg-light-surface-alt dark:bg-dark-surface-alt flex flex-col gap-md hc-surface"
            noValidate
          >
            <div className="flex flex-col gap-xs">
              <label
                htmlFor="pet-campaign"
                className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
              >
                Campaign
              </label>
              <select
                id="pet-campaign"
                value={campaignChoice}
                onChange={(e) => setCampaignChoice(e.target.value)}
                className="w-full min-h-12 px-md py-sm rounded border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface font-body text-body-md"
              >
                {campaigns.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-md">
              <div className="flex flex-col gap-xs">
                <label
                  htmlFor="pet-name"
                  className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
                >
                  Full name
                </label>
                <input
                  ref={nameInputRef}
                  id="pet-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Kwame Mensah"
                  className="w-full min-h-12 px-md py-sm rounded border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface font-body text-body-md"
                />
              </div>
              <div className="flex flex-col gap-xs">
                <label
                  htmlFor="pet-region"
                  className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
                >
                  Region
                </label>
                <select
                  id="pet-region"
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                  className="w-full min-h-12 px-md py-sm rounded border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface font-body text-body-md"
                >
                  <option>Greater Accra</option>
                  <option>Ashanti</option>
                  <option>Central</option>
                  <option>Northern</option>
                  <option>Western</option>
                  <option>Eastern</option>
                  <option>Volta</option>
                </select>
              </div>
            </div>

            <div className="flex flex-col gap-xs">
              <label
                htmlFor="pet-email"
                className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
              >
                Email or WhatsApp number
              </label>
              <input
                id="pet-email"
                type="text"
                required
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="name@example.com or +233 24 000 0000"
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
                <span>{errorMessage}</span>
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
                <span>Thank you. Your signature has been recorded.</span>
              </p>
            )}

            <button
              type="submit"
              className="w-full md:w-auto md:self-start inline-flex items-center justify-center min-h-12 px-xl py-sm rounded bg-blue-900 text-paper font-label text-label-lg hover:bg-blue-600 transition-colors duration-state-change"
            >
              <span>Add my signature</span>
            </button>
          </form>
        </div>
      </section>
    </>
  );
}
