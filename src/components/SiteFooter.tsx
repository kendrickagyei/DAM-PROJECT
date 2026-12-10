import { useDam } from '../context/DamContext';

export function SiteFooter({ altBackground: _altBackground = true }: { altBackground?: boolean }) {
  const { navigate } = useDam();

  return (
    <footer
      id="about-footer"
      className="bg-dark-surface text-white border-t border-dark-border py-2xl md:py-section lg:py-section-lg hc-footer"
    >
      <div className="max-w-[1200px] mx-auto px-lg md:px-pad-40 lg:px-3xl grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-x-xl gap-y-2xl lg:gap-y-xl items-start">
        <div className="flex flex-col items-start gap-xs min-w-0">
          <h2 className="font-title text-title-lg text-white mb-xs">
            Contact
          </h2>
          <p className="min-h-12 flex items-center font-body text-body-md text-white leading-snug">
            14 Liberation Road, Accra, Ghana
          </p>
          <a
            href="mailto:hello@dammovement.org"
            className="inline-flex items-center min-h-12 text-left font-body text-body-md text-white hover:underline focus-visible:outline-white hc-link"
          >
            <span className="text-white">hello@dammovement.org</span>
          </a>
          <p className="min-h-12 flex items-center font-body text-body-md text-white tabular-nums">
            +233 30 200 4410
          </p>
        </div>

        <div className="flex flex-col items-start gap-xs min-w-0">
          <h2 className="font-title text-title-lg text-white mb-xs">
            Community
          </h2>
          <button
            type="button"
            onClick={() => navigate('stories')}
            className="inline-flex items-center min-h-12 bg-transparent text-left font-body text-body-md text-white hover:underline focus-visible:outline-white hc-link"
          >
            <span className="text-white">Stories and news</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('campaigns')}
            className="inline-flex items-center min-h-12 bg-transparent text-left font-body text-body-md text-white hover:underline focus-visible:outline-white hc-link"
          >
            <span className="text-white">Active campaigns</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('events')}
            className="inline-flex items-center min-h-12 bg-transparent text-left font-body text-body-md text-white hover:underline focus-visible:outline-white hc-link"
          >
            <span className="text-white">Upcoming events</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('about', { sectionId: 'volunteer' })}
            className="inline-flex items-center min-h-12 bg-transparent text-left font-body text-body-md text-white hover:underline focus-visible:outline-white hc-link"
          >
            <span className="text-white">WhatsApp updates</span>
          </button>
        </div>

        <div className="flex flex-col items-start gap-xs min-w-0">
          <h2 className="font-title text-title-lg text-white mb-xs">
            Accessibility
          </h2>
          <button
            type="button"
            onClick={() => navigate('about', { sectionId: 'accessibility' })}
            className="inline-flex items-center min-h-12 bg-transparent text-left font-body text-body-md text-white hover:underline focus-visible:outline-white hc-link"
          >
            <span className="text-white">Accessibility statement</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('resources')}
            className="inline-flex items-center min-h-12 bg-transparent text-left font-body text-body-md text-white hover:underline focus-visible:outline-white hc-link"
          >
            <span className="text-white">Easy Read version</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('resources', { sectionId: 'report-barrier' })}
            className="inline-flex items-center min-h-12 bg-transparent text-left font-body text-body-md text-white hover:underline focus-visible:outline-white hc-link"
          >
            <span className="text-white">Report a barrier</span>
          </button>
        </div>

        <div className="flex flex-col items-start gap-xs min-w-0">
          <h2 className="font-title text-title-lg text-white mb-xs">
            Sitemap
          </h2>
          <button
            type="button"
            onClick={() => navigate('resources')}
            className="inline-flex items-center min-h-12 bg-transparent text-left font-body text-body-md text-white hover:underline focus-visible:outline-white hc-link"
          >
            <span className="text-white">Resource directory</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('about', { sectionId: 'donate' })}
            className="inline-flex items-center min-h-12 bg-transparent text-left font-body text-body-md text-white hover:underline focus-visible:outline-white hc-link"
          >
            <span className="text-white">Volunteer and donate</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('about')}
            className="inline-flex items-center min-h-12 bg-transparent text-left font-body text-body-md text-white hover:underline focus-visible:outline-white hc-link"
          >
            <span className="text-white">About DAM &amp; annual reports</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('staff')}
            className="inline-flex items-center min-h-12 bg-transparent text-left font-body text-body-md text-white hover:underline focus-visible:outline-white hc-link"
          >
            <span className="text-white">Admin login &amp; publishing</span>
          </button>
        </div>
      </div>

      <div className="max-w-[1200px] mx-auto px-lg md:px-pad-40 lg:px-3xl mt-2xl pt-lg border-t border-dark-border flex flex-col md:flex-row md:items-center justify-between gap-sm">
        <p className="font-body text-label-sm text-white">
          © 2026 Disability Advocacy Movement (DAM) Ghana. All rights reserved.
        </p>
        <p className="font-body text-label-sm text-white">
          WCAG 2.1 AA · Plain-language &amp; Easy Read accessible site
        </p>
      </div>
    </footer>
  );
}
