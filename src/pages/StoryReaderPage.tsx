import { useEffect, useState } from 'react';
import { SafeImage } from '../components/SafeImage';
import { useDam } from '../context/DamContext';
import { StoryFormat } from '../types';

function getFormatMeta(format: StoryFormat): { icon: string; bg: string } {
  switch (format) {
    case 'audio':
      return { icon: 'headphones', bg: 'bg-orange-600 text-paper' };
    case 'video':
      return { icon: 'sign_language', bg: 'bg-orange-600 text-paper' };
    case 'report':
      return { icon: 'description', bg: 'bg-green-700 text-paper' };
    default:
      return { icon: 'article', bg: 'bg-blue-900 text-paper' };
  }
}

export function StoryReaderPage() {
  const { stories, activeStoryId, navigate } = useDam();
  const [isPlaying, setIsPlaying] = useState(false);

  const story = stories.find((s) => s.id === activeStoryId) || stories[0];
  if (!story) {
    return (
      <section className="py-2xl px-lg text-center">
        <p className="font-body text-body-lg">No stories available right now.</p>
      </section>
    );
  }
  const badge = getFormatMeta(story.format);

  useEffect(() => {
    setIsPlaying(false);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [story.id]);

  const handleToggleAudio = () => {
    const nextPlaying = !isPlaying;
    setIsPlaying(nextPlaying);

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      if (nextPlaying) {
        const textToRead = [
          story.title,
          ...story.paragraphs,
          story.subheading,
          ...story.subParagraphs,
        ].join('. ');
        const utterance = new SpeechSynthesisUtterance(textToRead);
        utterance.rate = 0.95;
        utterance.onend = () => setIsPlaying(false);
        utterance.onerror = () => setIsPlaying(false);
        window.speechSynthesis.speak(utterance);
      }
    }
  };

  return (
    <article className="bg-light-surface dark:bg-dark-surface py-2xl md:py-section lg:py-section-lg border-b border-light-border dark:border-dark-border hc-surface">
      <div className="max-w-[1200px] mx-auto px-lg md:px-pad-40 lg:px-3xl flex flex-col gap-xl">
        <div className="flex flex-col gap-md max-w-[48rem]">
          <a
            href="/?page=stories"
            onClick={(event) => {
              if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
              event.preventDefault();
              navigate('stories');
            }}
            className="inline-flex items-center gap-xs min-h-12 self-start font-label text-label-lg text-light-link dark:text-dark-link hover:underline hc-link"
          >
            <span className="material-symbols-outlined text-lg" aria-hidden="true">
              arrow_back
            </span>
            <span>Back to all stories</span>
          </a>

          <div className="flex flex-wrap items-center gap-md">
            <span
              className={`inline-flex items-center gap-xs px-sm py-xs rounded-sm font-label text-label-sm ${badge.bg}`}
            >
              <span className="material-symbols-outlined text-base" aria-hidden="true">
                {badge.icon}
              </span>
              <span>{story.formatLabel}</span>
            </span>
            <span className="font-body text-label-sm text-light-on-surface-muted dark:text-dark-on-surface-muted tabular-nums">
              Published {story.date} · {story.readTime}
            </span>
          </div>

          <h1 className="font-display text-display-lg-mobile md:text-display-lg text-light-primary dark:text-dark-primary text-balance">
            {story.title}
          </h1>

          <p className="font-body text-body-lg text-light-on-surface-muted dark:text-dark-on-surface-muted">
            By {story.author}
            {story.chapter ? ` · ${story.chapter}` : ''}
          </p>
        </div>

        {/* Accessible Media Bar + Article Body + Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-lg items-start">
          <div className="lg:col-span-8 flex flex-col gap-xl">
            {/* Audio Narration Bar */}
            <div className="p-lg rounded-md border border-light-border dark:border-dark-border bg-light-surface-alt dark:bg-dark-surface-alt flex flex-col md:flex-row md:items-center justify-between gap-md hc-surface">
              <div className="flex items-center gap-md min-w-0">
                <span className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-orange-600 text-paper shrink-0">
                  <span className="material-symbols-outlined" aria-hidden="true">
                    headphones
                  </span>
                </span>
                <div className="flex flex-col min-w-0">
                  <span className="font-title text-title-lg text-light-primary dark:text-dark-primary">
                    Listen to this story
                  </span>
                  <span className="font-body text-label-sm text-light-on-surface-muted dark:text-dark-on-surface-muted tabular-nums">
                    {isPlaying ? 'Reading story aloud...' : story.audioLabel}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={handleToggleAudio}
                aria-pressed={isPlaying}
                className="w-full md:w-auto inline-flex items-center justify-center gap-xs min-h-12 px-lg py-sm rounded bg-blue-900 text-paper font-label text-label-lg hover:bg-blue-600 transition-colors duration-state-change whitespace-nowrap shrink-0"
              >
                <span className="material-symbols-outlined" aria-hidden="true">
                  {isPlaying ? 'pause' : 'play_arrow'}
                </span>
                <span>{isPlaying ? 'Pause audio' : 'Play audio'}</span>
              </button>
            </div>

            {/* Lead Image */}
            <figure className="flex flex-col gap-sm">
              <SafeImage
                src={story.imageUrl}
                alt={story.imageAlt}
                className="w-full h-auto aspect-[16/9] object-cover rounded-xl border border-light-border dark:border-dark-border"
                fallbackIcon={badge.icon}
              />
              <figcaption className="font-body text-label-sm text-light-on-surface-muted dark:text-dark-on-surface-muted">
                {story.imageCaption}
              </figcaption>
            </figure>

            {/* Article Body Copy */}
            <div className="max-w-prose flex flex-col gap-lg">
              {story.paragraphs.map((para, idx) => (
                <p
                  key={idx}
                  className="font-body text-body-lg text-light-on-surface dark:text-dark-on-surface text-pretty"
                >
                  {para}
                </p>
              ))}

              <h2 className="font-headline text-headline-md text-light-primary dark:text-dark-primary pt-sm">
                {story.subheading}
              </h2>

              {story.subParagraphs.map((para, idx) => (
                <p
                  key={idx}
                  className="font-body text-body-lg text-light-on-surface dark:text-dark-on-surface text-pretty"
                >
                  {para}
                </p>
              ))}
            </div>
          </div>

          {/* Right Sidebar: Easy Read Summary + Related Action */}
          <aside className="lg:col-span-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 gap-lg">
            <div className="p-lg rounded-md border border-light-border dark:border-dark-border bg-light-surface-alt dark:bg-dark-surface-alt flex flex-col gap-md hc-surface">
              <div className="flex items-center gap-xs">
                <span
                  className="material-symbols-outlined text-green-700 dark:text-dark-secondary"
                  aria-hidden="true"
                >
                  auto_stories
                </span>
                <h2 className="font-title text-title-lg text-light-primary dark:text-dark-primary">
                  Easy Read summary
                </h2>
              </div>
              <ul className="flex flex-col gap-sm font-body text-body-md text-light-on-surface dark:text-dark-on-surface list-disc pl-lg">
                {story.easyReadBullets.map((bullet, idx) => (
                  <li key={idx}>
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-lg rounded-md border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface flex flex-col gap-md hc-surface">
              <h2 className="font-title text-title-lg text-light-primary dark:text-dark-primary">
                Back this campaign
              </h2>
              <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                Add your name to help fund low-floor buses and audio stop announcements on twelve Accra routes.
              </p>
              <button
                type="button"
                onClick={() =>
                  navigate('campaigns', {
                    campaignId: story.relatedCampaignId,
                    sectionId: 'sign-petition',
                  })
                }
                className="mt-auto inline-flex items-center justify-center min-h-12 px-lg py-sm rounded bg-blue-900 text-paper font-label text-label-lg hover:bg-blue-600 transition-colors duration-state-change"
              >
                <span>View active campaign</span>
              </button>
            </div>
          </aside>
        </div>
      </div>
    </article>
  );
}
