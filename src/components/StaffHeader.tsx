import { useDam } from '../context/DamContext';
import { DAM_IMAGES } from '../data/seedData';
import { AccessibilityControls } from './AccessibilityControls';
import { SafeImage } from './SafeImage';

export function StaffHeader({ onFocusForm }: { onFocusForm: () => void }) {
  const { navigate, user, isAdmin } = useDam();

  return (
    <header className="bg-light-surface dark:bg-dark-surface border-b border-light-border dark:border-dark-border hc-surface">
      <div className="bg-light-surface-alt dark:bg-dark-surface-alt border-b border-light-border dark:border-dark-border hc-surface">
        <div className="max-w-[1200px] mx-auto px-lg md:px-pad-40 lg:px-3xl py-xs flex flex-wrap items-center justify-between gap-sm">
          <button
            type="button"
            onClick={() => navigate('home')}
            className="inline-flex items-center gap-xs min-h-12 font-label text-label-lg text-light-link dark:text-dark-link hover:underline hc-link whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span className="material-symbols-outlined text-lg" aria-hidden="true">
              arrow_back
            </span>
            <span>Back to DAM site</span>
          </button>
          <AccessibilityControls fullWidthMobile />
        </div>
      </div>

      <div className="max-w-[1200px] mx-auto px-lg md:px-pad-40 lg:px-3xl py-md flex flex-col md:flex-row md:items-center justify-between gap-md">
        <div className="flex items-center gap-sm min-w-0">
          <SafeImage
            src={DAM_IMAGES.logo}
            alt="Disability Advocacy Movement logo showing three figures under a sweeping arc"
            className="h-12 w-12 object-contain rounded-sm bg-paper shrink-0"
            fallbackIcon="diversity_3"
          />
          <div className="flex flex-col justify-center min-w-0">
            <h1 className="font-headline text-title-lg md:text-headline-md text-light-primary dark:text-dark-primary leading-tight">
              Staff publishing dashboard
            </h1>
            <p className="font-body text-label-sm text-light-on-surface-muted dark:text-dark-on-surface-muted truncate">
              {user
                ? `Signed in as ${user.email || user.displayName || 'Staff User'} · ${isAdmin ? 'Verified editor' : 'Read-only account'}`
                : 'Sign in with your authorized email and password to publish news & events'}
            </p>
          </div>
        </div>
        {isAdmin && (
          <button
            type="button"
            onClick={onFocusForm}
            className="w-full md:w-auto inline-flex items-center justify-center gap-xs min-h-12 h-12 px-lg py-sm rounded border border-transparent bg-blue-900 text-paper font-label text-label-lg hover:bg-blue-600 whitespace-nowrap shrink-0 transition-colors duration-state-change cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px] leading-none" aria-hidden="true">
              add
            </span>
            <span>New post</span>
          </button>
        )}
      </div>
    </header>
  );
}
