import { useEffect, useState } from 'react';
import { SafeImage } from '../components/SafeImage';
import { useDam } from '../context/DamContext';
import { DAM_IMAGES } from '../data/seedData';
import { initializeDonationPayment, verifyDonationPayment } from '../payments/paystack';
import judeKwakuOsei from '../assets/images/Jude Kwaku Osei.jpg';
import lindaBema from '../assets/images/Linda Bema.jpg';
import manasi from '../assets/images/Manasi.jpeg';
import maxwelEssienBoafo from '../assets/images/Maxwel Essien Boafo.jpg';
import michelleSamba from '../assets/images/Michelle Samba.jpg';

const GIFT_AMOUNTS = [50, 150, 500];

const TEAM_MEMBERS: { name: string; image: string; position?: string }[] = [
  { name: 'Jude Kwaku Osei', image: judeKwakuOsei, position: 'Secretary' },
  { name: 'Linda Bema', image: lindaBema },
  { name: 'Manasi', image: manasi },
  { name: 'Maxwell Essien Boafo', image: maxwelEssienBoafo, position: 'President' },
  { name: 'Michelle Samba', image: michelleSamba },
];

export function AboutPage() {
  const { selectedGiftAmount, setSelectedGiftAmount } = useDam();
  const [donorEmail, setDonorEmail] = useState('');
  const [donationStatus, setDonationStatus] = useState<
    'idle' | 'initializing' | 'verifying' | 'success' | 'pending' | 'error'
  >('idle');
  const [donationMessage, setDonationMessage] = useState('');
  const [volunteerOpen, setVolunteerOpen] = useState(false);
  const [volunteerSent, setVolunteerSent] = useState(false);
  const [volunteerName, setVolunteerName] = useState('');
  const [volunteerRegion, setVolunteerRegion] = useState('Greater Accra');

  useEffect(() => {
    const reference = new URLSearchParams(window.location.search).get('reference');
    if (!reference) return;

    setDonationStatus('verifying');
    setDonationMessage('');
    void verifyDonationPayment(reference)
      .then((result) => {
        if (result.status === 'success') {
          setDonationStatus('success');
          setDonationMessage(
            `Payment confirmed. Thank you for donating GHS ${result.amountGhs} to support accessible advocacy across Ghana.`
          );
        } else if (result.status === 'failed') {
          setDonationStatus('error');
          setDonationMessage(
            'This payment was not completed. No donation has been recorded.'
          );
        } else {
          setDonationStatus('pending');
          setDonationMessage(
            'Your payment is not confirmed yet. If your account was charged, contact DAM and share this reference: ' +
              reference
          );
        }
      })
      .catch((error: unknown) => {
        console.error('Donation payment verification failed:', error);
        setDonationStatus('error');
        setDonationMessage(
          `We could not confirm this payment yet. Please contact DAM and share this reference: ${reference}`
        );
      })
      .finally(() => {
        window.history.replaceState(null, '', `${window.location.pathname}${window.location.hash}`);
      });
  }, []);

  const handleDonationSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setDonationStatus('initializing');
    setDonationMessage('');

    try {
      const { authorizationUrl } = await initializeDonationPayment(
        selectedGiftAmount,
        donorEmail
      );
      window.location.assign(authorizationUrl);
    } catch (error) {
      console.error('Donation payment initialization failed:', error);
      setDonationStatus('error');
      setDonationMessage('We could not start the donation. Please try again or contact DAM.');
    }
  };

  return (
    <>
      {/* Mission & Values */}
      <section className="bg-light-surface dark:bg-dark-surface border-b border-light-border dark:border-dark-border py-2xl md:py-section lg:py-section-lg hc-surface">
        <div className="max-w-[1200px] mx-auto px-lg md:px-pad-40 lg:px-3xl grid grid-cols-1 md:grid-cols-12 gap-lg md:gap-xl items-center">
          <div className="md:col-span-7 flex flex-col gap-md">
            <h1 className="font-display text-display-lg-mobile md:text-[2.25rem] md:leading-[2.75rem] lg:text-display-lg text-light-primary dark:text-dark-primary text-balance">
              One movement for equal rights
            </h1>
            <p className="font-body text-body-lg text-light-on-surface dark:text-dark-on-surface text-pretty">
              Founded by persons with disabilities across Ghana’s 16 regions, DAM brings together self-advocates, families, and allies to remove physical, digital, and social barriers.
            </p>
          </div>
          <div className="md:col-span-5">
            <SafeImage
              src={DAM_IMAGES.heroCommunity}
              alt="DAM members with disabilities gathered at an indoor community event."
              className="w-full h-auto aspect-[4/3] object-cover rounded-xl border border-light-border dark:border-dark-border shadow-md"
              fallbackIcon="groups"
            />
          </div>
        </div>
      </section>

      {/* Team */}
      <section
        aria-labelledby="team-heading"
        className="bg-light-surface dark:bg-dark-surface border-b border-light-border dark:border-dark-border py-2xl md:py-section lg:py-section-lg hc-surface"
      >
        <div className="max-w-[1200px] mx-auto px-lg md:px-pad-40 lg:px-3xl">
          <div className="mb-xl max-w-[48rem]">
            <h2
              id="team-heading"
              className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-primary dark:text-dark-primary"
            >
              Meet our team
            </h2>
            <p className="mt-sm font-body text-body-lg text-light-on-surface dark:text-dark-on-surface">
              The people working alongside communities to advance equal rights across Ghana.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-lg">
            {TEAM_MEMBERS.map((member) => (
              <figure
                key={member.name}
                className="rounded-2xl border border-light-border dark:border-dark-border bg-light-surface-alt dark:bg-dark-surface-alt p-sm shadow-sm transition-shadow duration-200 hover:shadow-md hc-surface"
              >
                <div className="overflow-hidden rounded-xl border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface">
                  <SafeImage
                    src={member.image}
                    alt={`Portrait of ${member.name}`}
                    className="block aspect-[4/5] w-full object-cover object-center"
                    fallbackIcon="person"
                  />
                </div>
                <figcaption className="px-sm pb-sm pt-md text-center">
                  <h3 className="font-title text-title-lg text-light-primary dark:text-dark-primary">
                    {member.name}
                  </h3>
                  {member.position && (
                    <p className="mt-xs font-body text-label-sm text-light-on-surface-muted dark:text-dark-on-surface-muted">
                      {member.position}
                    </p>
                  )}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* Accessibility Statement */}
      <section
        id="accessibility"
        className="bg-light-surface-alt dark:bg-dark-surface-alt border-b border-light-border dark:border-dark-border py-2xl md:py-section lg:py-section-lg hc-surface"
      >
        <div className="max-w-[1200px] mx-auto px-lg md:px-pad-40 lg:px-3xl flex flex-col gap-lg">
          <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-primary dark:text-dark-primary">
            Accessibility is our product
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-lg items-stretch">
            <div className="p-lg rounded-md border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface flex flex-col gap-sm hc-surface">
              <span
                className="material-symbols-outlined text-green-700 dark:text-dark-secondary text-3xl"
                aria-hidden="true"
              >
                visibility
              </span>
              <h3 className="font-title text-title-lg text-light-primary dark:text-dark-primary">
                Visual &amp; screen reader
              </h3>
              <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                Atkinson Hyperlegible type, WCAG AA contrast, A/A+/A++ scaling, and full alt text on every image.
              </p>
            </div>
            <div className="p-lg rounded-md border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface flex flex-col gap-sm hc-surface">
              <span
                className="material-symbols-outlined text-orange-600 dark:text-dark-accent text-3xl"
                aria-hidden="true"
              >
                hearing
              </span>
              <h3 className="font-title text-title-lg text-light-primary dark:text-dark-primary">
                Hearing &amp; language
              </h3>
              <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                Transcripts on every audio broadcast, live captions at events, and Ghana Sign Language video lessons.
              </p>
            </div>
            <div className="md:col-span-2 lg:col-span-1 p-lg rounded-md border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface flex flex-col gap-sm hc-surface">
              <span
                className="material-symbols-outlined text-blue-600 dark:text-dark-link text-3xl"
                aria-hidden="true"
              >
                keyboard
              </span>
              <h3 className="font-title text-title-lg text-light-primary dark:text-dark-primary">
                Motor &amp; cognitive
              </h3>
              <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                48px minimum tap targets, visible keyboard focus rings, plain-spoken copy, and Easy Read summaries.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Volunteer & Donate */}
      <section
        id="donate"
        className="bg-light-surface dark:bg-dark-surface border-b border-light-border dark:border-dark-border py-2xl md:py-section lg:py-section-lg hc-surface"
      >
        <div className="max-w-[1200px] mx-auto px-lg md:px-pad-40 lg:px-3xl grid grid-cols-1 md:grid-cols-2 gap-lg items-stretch">
          <div
            id="volunteer"
            className="p-lg md:p-xl rounded-md border border-light-border dark:border-dark-border bg-light-surface-alt dark:bg-dark-surface-alt flex flex-col gap-md hc-surface"
          >
            <h2 className="font-headline text-headline-md text-light-primary dark:text-dark-primary">
              Volunteer with your chapter
            </h2>
            <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
              Help transcribe audio stories, welcome guests at town halls, or translate guides into Twi, Ga, and Ewe.
            </p>

            {volunteerOpen && !volunteerSent && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!volunteerName.trim()) return;
                  setVolunteerSent(true);
                }}
                className="flex flex-col gap-sm p-md rounded border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface hc-surface"
              >
                <label
                  htmlFor="vol-name"
                  className="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface"
                >
                  Your name
                </label>
                <input
                  id="vol-name"
                  type="text"
                  required
                  value={volunteerName}
                  onChange={(e) => setVolunteerName(e.target.value)}
                  placeholder="Ama Serwaa"
                  className="min-h-12 px-md py-sm rounded border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface font-body text-body-md"
                />
                <label
                  htmlFor="vol-region"
                  className="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface"
                >
                  Preferred chapter
                </label>
                <select
                  id="vol-region"
                  value={volunteerRegion}
                  onChange={(e) => setVolunteerRegion(e.target.value)}
                  className="min-h-12 px-md py-sm rounded border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface font-body text-body-md"
                >
                  <option>Greater Accra</option>
                  <option>Ashanti</option>
                  <option>Central</option>
                  <option>Western</option>
                  <option>Northern</option>
                </select>
                <button
                  type="submit"
                  className="w-full md:w-auto md:self-start inline-flex items-center justify-center min-h-12 px-lg py-sm rounded bg-green-700 text-paper font-label text-label-lg hover:opacity-90"
                >
                  <span>Send volunteer interest</span>
                </button>
              </form>
            )}

            {volunteerSent && (
              <p
                role="status"
                className="inline-flex items-center gap-xs font-body text-body-md text-green-700 dark:text-dark-secondary"
              >
                <span className="material-symbols-outlined text-lg" aria-hidden="true">
                  check_circle
                </span>
                <span>
                  Thank you, {volunteerName}. Our {volunteerRegion} coordinator will reach out.
                </span>
              </p>
            )}

            <div className="mt-auto flex flex-col md:flex-row md:flex-wrap items-stretch md:items-center gap-sm md:gap-md">
              <button
                type="button"
                onClick={() => {
                  setVolunteerOpen((prev) => !prev);
                  setVolunteerSent(false);
                }}
                className="w-full md:w-auto inline-flex items-center justify-center min-h-12 px-xl py-sm rounded bg-green-700 text-paper font-label text-label-lg hover:opacity-90 transition-opacity duration-state-change"
              >
                <span>Become a volunteer</span>
              </button>
              <a
                href="mailto:volunteer@dammovement.org"
                className="inline-flex items-center justify-start min-h-12 font-label text-label-lg text-light-link dark:text-dark-link hover:underline hc-link"
              >
                <span>volunteer@dammovement.org</span>
              </a>
            </div>
          </div>

          <div className="p-lg md:p-xl rounded-md border border-light-border dark:border-dark-border bg-light-surface-alt dark:bg-dark-surface-alt flex flex-col gap-md hc-surface">
            <h2 className="font-headline text-headline-md text-light-primary dark:text-dark-primary">
              Support our work
            </h2>
            <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
              Every gift funds sign language interpreters, Braille printing, and community-led advocacy across all 16 regions.
            </p>
            <form onSubmit={handleDonationSubmit} className="flex flex-col gap-md">
              <div
                className="grid grid-cols-1 md:flex md:flex-wrap gap-sm pt-xs"
                role="group"
                aria-label="Donation amount"
              >
                {GIFT_AMOUNTS.map((amount) => {
                  const active = selectedGiftAmount === amount;
                  return (
                    <button
                      key={amount}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSelectedGiftAmount(amount)}
                      className={`w-full md:w-auto min-h-12 px-lg py-sm rounded font-label text-label-lg tabular-nums transition-colors duration-state-change whitespace-nowrap ${
                        active
                          ? 'bg-blue-900 text-paper'
                          : 'border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface'
                      }`}
                    >
                      GHS {amount}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-col gap-xs">
                <label
                  htmlFor="donor-email"
                  className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
                >
                  Email for your receipt
                </label>
                <input
                  id="donor-email"
                  type="email"
                  autoComplete="email"
                  required
                  maxLength={254}
                  value={donorEmail}
                  onChange={(event) => setDonorEmail(event.target.value)}
                  placeholder="name@example.com"
                  className="w-full min-h-12 px-md py-sm rounded border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface font-body text-body-md"
                />
              </div>

              {donationMessage && (
                <p
                  role={donationStatus === 'error' ? 'alert' : 'status'}
                  className={`font-body text-body-md ${
                    donationStatus === 'success'
                      ? 'text-green-700 dark:text-dark-secondary'
                      : donationStatus === 'error'
                        ? 'text-light-error dark:text-dark-error'
                        : 'text-light-on-surface dark:text-dark-on-surface'
                  }`}
                >
                  {donationMessage}
                </p>
              )}

              <button
                type="submit"
                disabled={donationStatus === 'initializing' || donationStatus === 'verifying'}
                className="mt-auto w-full md:w-auto md:self-start inline-flex items-center justify-center min-h-12 px-xl py-sm rounded bg-orange-600 text-paper font-label text-label-lg hover:opacity-90 transition-opacity duration-state-change disabled:cursor-not-allowed disabled:opacity-60"
              >
                <span>
                  {donationStatus === 'initializing'
                    ? 'Preparing secure checkout...'
                    : donationStatus === 'verifying'
                      ? 'Verifying payment...'
                      : donationStatus === 'success'
                        ? 'Make another donation'
                        : `Donate GHS ${selectedGiftAmount}`}
                </span>
              </button>
            </form>
          </div>
        </div>
      </section>
    </>
  );
}
