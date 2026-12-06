import { ErrorBoundary } from './components/ErrorBoundary';
import { SiteFooter } from './components/SiteFooter';
import { SiteHeader } from './components/SiteHeader';
import { DamProvider, useDam } from './context/DamContext';
import { AboutPage } from './pages/AboutPage';
import { CampaignsPage } from './pages/CampaignsPage';
import { EventsPage } from './pages/EventsPage';
import { HomePage } from './pages/HomePage';
import { ResourcesPage } from './pages/ResourcesPage';
import { StaffDashboardPage } from './pages/StaffDashboardPage';
import { StoriesPage } from './pages/StoriesPage';
import { StoryReaderPage } from './pages/StoryReaderPage';

function DamAppShell() {
  const { currentPage } = useDam();

  if (currentPage === 'staff') {
    return (
      <>
        <a
          href="#main-content"
          className="fixed -top-24 left-md focus:top-md z-50 inline-flex items-center min-h-12 px-lg py-sm rounded bg-blue-900 text-paper font-label text-label-lg"
        >
          <span>Skip to content</span>
        </a>
        <StaffDashboardPage />
      </>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface">
      <a
        href="#main-content"
        className="fixed -top-24 left-md focus:top-md z-50 inline-flex items-center min-h-12 px-lg py-sm rounded bg-blue-900 text-paper font-label text-label-lg"
      >
        <span>Skip to content</span>
      </a>

      <SiteHeader />

      <main id="main-content" className="flex-1">
        {currentPage === 'home' && <HomePage />}
        {currentPage === 'stories' && <StoriesPage />}
        {currentPage === 'story' && <StoryReaderPage />}
        {currentPage === 'campaigns' && <CampaignsPage />}
        {currentPage === 'events' && <EventsPage />}
        {currentPage === 'resources' && <ResourcesPage />}
        {currentPage === 'about' && <AboutPage />}
      </main>

      <SiteFooter altBackground={currentPage !== 'stories'} />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <DamProvider>
        <DamAppShell />
      </DamProvider>
    </ErrorBoundary>
  );
}
