import { useState } from 'react';
import { useDam } from '../context/DamContext';
import { DAM_IMAGES } from '../data/seedData';
import { PageId } from '../types';
import { AccessibilityControls } from './AccessibilityControls';
import { SafeImage } from './SafeImage';

const NAV_ITEMS: { id: PageId; label: string }[] = [
  { id: 'stories', label: 'Stories' },
  { id: 'campaigns', label: 'Campaigns' },
  { id: 'events', label: 'Events' },
  { id: 'resources', label: 'Resources' },
  { id: 'about', label: 'About' },
];

export function SiteHeader() {
  const { currentPage, navigate } = useDam();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (page: PageId, sectionId?: string) => {
    setMobileMenuOpen(false);
    navigate(page, sectionId ? { sectionId } : undefined);
  };

  return (
    <header className="bg-light-surface dark:bg-dark-surface hc-surface">
      {/* Slim Utility Bar */}
      <div className="bg-light-surface-alt dark:bg-dark-surface-alt border-b border-light-border dark:border-dark-border hc-surface">
        <div className="max-w-[1200px] mx-auto px-lg md:px-pad-40 lg:px-3xl py-xs flex items-center justify-between md:justify-end gap-sm">
          <AccessibilityControls fullWidthMobile />
        </div>
      </div>

      {/* Main Nav: Logo Left, Links Center, Donate Right on Tablet & Desktop */}
      <div className="border-b border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface hc-surface">
        <div className="max-w-[1200px] mx-auto px-lg md:px-pad-40 lg:px-3xl py-md flex flex-wrap md:flex-nowrap items-center justify-between gap-sm lg:gap-md">
          <button
            type="button"
            onClick={() => handleNavClick('home')}
            className="inline-flex items-center gap-sm min-h-12 h-12 min-w-0 rounded pl-0 pr-xs text-left shrink-0 cursor-pointer"
            aria-label="Disability Advocacy Movement Home"
          >
            <SafeImage
              src={DAM_IMAGES.logo}
              alt="Disability Advocacy Movement logo showing three figures under a sweeping arc"
              className="h-10 w-10 sm:h-12 sm:w-12 object-contain rounded-sm bg-paper shrink-0"
              fallbackIcon="diversity_3"
            />
            <span className="flex flex-col justify-center min-w-0">
              <span className="font-headline text-title-lg text-light-primary dark:text-dark-primary leading-none">
                DAM
              </span>
              <span className="hidden lg:block font-body text-label-sm text-light-on-surface-muted dark:text-dark-on-surface-muted leading-none mt-1 truncate">
                Disability Advocacy Movement
              </span>
            </span>
          </button>

          {/* Right Action Cluster */}
          <div className="flex items-center gap-xs sm:gap-sm shrink-0 md:order-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="primary-nav"
              className="md:hidden inline-flex items-center justify-center gap-xs min-h-12 h-12 min-w-12 px-2.5 sm:px-md py-sm rounded border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface font-label text-label-sm sm:text-label-lg whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px] leading-none" aria-hidden="true">
                {mobileMenuOpen ? 'close' : 'menu'}
              </span>
              <span>Menu</span>
            </button>

            <button
              type="button"
              onClick={() =>
                currentPage === 'home'
                  ? handleNavClick('home', 'get-involved')
                  : handleNavClick('about', 'donate')
              }
              className="inline-flex items-center justify-center gap-xs min-h-12 h-12 min-w-12 px-2.5 sm:px-md lg:px-lg py-sm rounded border border-transparent bg-orange-600 text-paper font-label text-label-sm sm:text-label-lg md:text-label-lg hover:opacity-90 transition-opacity duration-state-change whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px] leading-none" aria-hidden="true">
                volunteer_activism
              </span>
              <span>Donate</span>
            </button>
          </div>

          {/* Primary Navigation: stacked drawer on mobile, single centered row on tablet & desktop */}
          <nav
            id="primary-nav"
            aria-label="Primary navigation"
            className={`${
              mobileMenuOpen ? 'flex' : 'hidden'
            } md:flex flex-col md:flex-row md:flex-1 items-stretch md:items-center justify-start md:justify-center gap-xs lg:gap-sm w-full md:w-auto md:order-2 pt-sm md:pt-0 mt-xs md:mt-0 border-t border-light-border dark:border-dark-border md:border-t-0`}
          >
            {NAV_ITEMS.map((item) => {
              const isCurrent =
                currentPage === item.id ||
                (item.id === 'stories' && currentPage === 'story');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  aria-current={isCurrent ? 'page' : undefined}
                  className={`inline-flex items-center justify-start md:justify-center min-h-12 px-md md:px-2.5 lg:px-md py-sm rounded font-label text-label-lg md:text-label-sm lg:text-label-lg whitespace-nowrap shrink-0 hc-link transition-colors duration-state-change ${
                    isCurrent
                      ? 'bg-light-surface-alt dark:bg-dark-surface-alt text-light-primary dark:text-dark-primary border border-light-border dark:border-dark-border'
                      : 'border border-transparent text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-alt dark:hover:bg-dark-surface-alt'
                  } cursor-pointer`}
                >
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>
    </header>
  );
}
