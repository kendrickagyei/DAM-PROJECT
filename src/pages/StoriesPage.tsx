import { useState, type MouseEvent } from 'react';
import { SafeImage } from '../components/SafeImage';
import { useDam } from '../context/DamContext';
import { StoryFormat } from '../types';

type FilterValue = 'all' | StoryFormat;

const FORMAT_FILTERS: { id: FilterValue; label: string; icon?: string }[] = [
  { id: 'all', label: 'All formats' },
  { id: 'story', label: 'Story', icon: 'article' },
  { id: 'audio', label: 'Audio', icon: 'headphones' },
  { id: 'video', label: 'Video', icon: 'sign_language' },
  { id: 'report', label: 'Report', icon: 'description' },
];

function getBadgeInfo(format: StoryFormat): { bg: string; icon: string } {
  switch (format) {
    case 'audio':
      return { bg: 'bg-orange-600 text-paper', icon: 'headphones' };
    case 'video':
      return { bg: 'bg-orange-600 text-paper', icon: 'sign_language' };
    case 'report':
      return { bg: 'bg-green-700 text-paper', icon: 'description' };
    default:
      return { bg: 'bg-blue-900 text-paper', icon: 'article' };
  }
}

export function StoriesPage() {
  const { stories, navigate } = useDam();
  const [activeFilter, setActiveFilter] = useState<FilterValue>('all');

  const filteredStories =
    activeFilter === 'all'
      ? stories
      : stories.filter((s) => s.format === activeFilter);

  const handleNavigationLinkClick = (
    event: MouseEvent<HTMLAnchorElement>,
    onNavigate: () => void
  ) => {
    if (
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }

    event.preventDefault();
    onNavigate();
  };
  const getStoryHref = (storyId: string) =>
    `/?page=story&storyId=${encodeURIComponent(storyId)}`;
  const handleStoryLinkClick = (
    event: MouseEvent<HTMLAnchorElement>,
    storyId: string
  ) => handleNavigationLinkClick(event, () => navigate('story', { storyId }));

  const leadStory = filteredStories[0];
  const gridStories = filteredStories.slice(1);

  return (
    <>
      {/* Page Intro + Accessible Format Filters */}
      <section className="bg-light-surface dark:bg-dark-surface border-b border-light-border dark:border-dark-border py-2xl md:py-section lg:py-section-lg hc-surface">
        <div className="max-w-[1200px] mx-auto px-lg md:px-pad-40 lg:px-3xl flex flex-col gap-xl">
          <div className="max-w-prose flex flex-col gap-md">
            <h1 className="font-display text-display-lg-mobile md:text-display-lg text-light-primary dark:text-dark-primary">
              Stories and movement news
            </h1>
            <p className="font-body text-body-lg text-light-on-surface dark:text-dark-on-surface text-pretty">
              Community reporting, Twi and Ga radio broadcasts, Ghana Sign Language videos, and Easy Read policy guides.
            </p>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-md">
            <div
              role="group"
              aria-label="Filter stories by format"
              className="flex flex-wrap items-center gap-sm"
            >
              {FORMAT_FILTERS.map((filter) => {
                const active = activeFilter === filter.id;
                return (
                  <button
                    key={filter.id}
                    type="button"
                    onClick={() => setActiveFilter(filter.id)}
                    aria-pressed={active}
                    className={`inline-flex items-center gap-xs min-h-12 px-md py-sm rounded font-label text-label-lg whitespace-nowrap shrink-0 transition-colors duration-state-change cursor-pointer ${
                      active
                        ? 'bg-blue-900 text-paper px-lg'
                        : 'border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-alt dark:hover:bg-dark-surface-alt'
                    }`}
                  >
                    {filter.icon && (
                      <span className="material-symbols-outlined text-lg" aria-hidden="true">
                        {filter.icon}
                      </span>
                    )}
                    <span>{filter.label}</span>
                  </button>
                );
              })}
            </div>

            <a
              href="/?page=staff"
              onClick={(event) => handleNavigationLinkClick(event, () => navigate('staff'))}
              className="w-full md:w-auto self-start lg:self-auto inline-flex items-center justify-center gap-xs min-h-12 px-lg py-sm rounded border-2 border-blue-900 dark:border-dark-primary text-blue-900 dark:text-dark-primary font-label text-label-lg hover:bg-light-surface-alt dark:hover:bg-dark-surface-alt whitespace-nowrap shrink-0 transition-colors duration-state-change cursor-pointer"
            >
              <span className="material-symbols-outlined text-lg" aria-hidden="true">
                edit_note
              </span>
              <span>Admin login &amp; publish news</span>
            </a>
          </div>
        </div>
      </section>

      {/* Featured Story + Story Grid */}
      <section className="bg-light-surface-alt dark:bg-dark-surface-alt border-b border-light-border dark:border-dark-border py-2xl md:py-section lg:py-section-lg hc-surface">
        <div className="max-w-[1200px] mx-auto px-lg md:px-pad-40 lg:px-3xl flex flex-col gap-xl">
          {leadStory ? (
            <article className="grid grid-cols-1 md:grid-cols-12 rounded-md border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface shadow-sm overflow-hidden hc-surface">
              <div className="md:col-span-5 lg:col-span-6">
                <SafeImage
                  src={leadStory.imageUrl}
                  alt={leadStory.imageAlt}
                  className="w-full h-56 md:h-full md:min-h-64 object-cover"
                  fallbackIcon={getBadgeInfo(leadStory.format).icon}
                />
              </div>
              <div className="md:col-span-7 lg:col-span-6 p-lg md:p-xl flex flex-col gap-md justify-center">
                <div className="flex flex-wrap items-center justify-between gap-sm">
                  <span
                    className={`inline-flex items-center gap-xs px-sm py-xs rounded-sm font-label text-label-sm ${getBadgeInfo(leadStory.format).bg}`}
                  >
                    <span className="material-symbols-outlined text-base" aria-hidden="true">
                      {getBadgeInfo(leadStory.format).icon}
                    </span>
                    <span>{leadStory.formatLabel}</span>
                  </span>
                  <span className="font-body text-label-sm text-light-on-surface-muted dark:text-dark-on-surface-muted tabular-nums md:whitespace-nowrap">
                    {leadStory.date} · {leadStory.readTime}
                  </span>
                </div>
                <h2 className="font-headline text-headline-md text-light-primary dark:text-dark-primary">
                  <a
                    href={getStoryHref(leadStory.id)}
                    onClick={(event) => handleStoryLinkClick(event, leadStory.id)}
                    className="text-left hover:underline hc-link cursor-pointer"
                  >
                    {leadStory.title}
                  </a>
                </h2>
                <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface text-pretty">
                  {leadStory.excerpt} {leadStory.metaNote ? `${leadStory.metaNote}.` : ''}
                </p>
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-md pt-sm">
                  <span className="font-label text-label-sm text-light-on-surface-muted dark:text-dark-on-surface-muted">
                    By {leadStory.author}
                  </span>
                  <a
                    href={getStoryHref(leadStory.id)}
                    onClick={(event) => handleStoryLinkClick(event, leadStory.id)}
                    className="w-full md:w-auto inline-flex items-center justify-center gap-xs min-h-12 px-lg py-sm rounded bg-blue-900 text-paper font-label text-label-lg hover:bg-blue-600 transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Read full story
                  </a>
                </div>
              </div>
            </article>
          ) : (
            <div className="p-xl rounded-md border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface text-center">
              <p className="font-body text-body-lg text-light-on-surface-muted dark:text-dark-on-surface-muted">
                No stories found in this format yet.
              </p>
            </div>
          )}

          {gridStories.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-lg items-stretch">
              {gridStories.map((story) => {
                const badge = getBadgeInfo(story.format);
                return (
                  <article
                    key={story.id}
                    className="flex flex-col h-full rounded-md border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface shadow-sm overflow-hidden hc-surface"
                  >
                    <SafeImage
                      src={story.imageUrl}
                      alt={story.imageAlt}
                      className="w-full aspect-[16/10] object-cover"
                      fallbackIcon={badge.icon}
                    />
                    <div className="p-lg flex-1 flex flex-col gap-sm">
                      <div className="flex flex-wrap items-center justify-between gap-sm">
                        <span
                          className={`inline-flex items-center gap-xs px-sm py-xs rounded-sm font-label text-label-sm ${badge.bg}`}
                        >
                          <span className="material-symbols-outlined text-base" aria-hidden="true">
                            {badge.icon}
                          </span>
                          <span>{story.formatLabel}</span>
                        </span>
                        <span className="font-body text-label-sm text-light-on-surface-muted dark:text-dark-on-surface-muted tabular-nums md:whitespace-nowrap">
                          {story.date}
                        </span>
                      </div>
                      <h3 className="font-title text-title-lg text-light-primary dark:text-dark-primary">
                        <a
                          href={getStoryHref(story.id)}
                          onClick={(event) => handleStoryLinkClick(event, story.id)}
                          className="text-left hover:underline hc-link cursor-pointer"
                        >
                          {story.title}
                        </a>
                      </h3>
                      <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface text-pretty">
                        {story.excerpt}
                      </p>
                      <span className="mt-auto pt-sm font-label text-label-sm text-light-on-surface-muted dark:text-dark-on-surface-muted">
                        By {story.author} · {story.metaNote}
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
