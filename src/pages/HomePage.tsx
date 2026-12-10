import React, { useRef, useState } from 'react';
import { SafeImage } from '../components/SafeImage';
import { useDam } from '../context/DamContext';
import { DAM_IMAGES } from '../data/seedData';
import { StoryFormat } from '../types';

function getStoryBadgeStyle(format: StoryFormat): { bg: string; icon: string } {
  switch (format) {
    case 'audio':
      return { bg: 'bg-orange-600 text-paper', icon: 'headphones' };
    case 'video':
      return { bg: 'bg-orange-600 text-paper', icon: 'play_circle' };
    case 'report':
      return { bg: 'bg-green-700 text-paper', icon: 'description' };
    default:
      return { bg: 'bg-blue-900 text-paper', icon: 'article' };
  }
}

export function HomePage() {
  const { stories, campaigns, events, resources, navigate } = useDam();
  const [email, setEmail] = useState('');
  const [newsletterState, setNewsletterState] = useState<'idle' | 'error' | 'success'>('idle');
  const emailInputRef = useRef<HTMLInputElement>(null);

  const featuredStory = stories[0];
  const supportingStories = stories.slice(1, 4);

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
    if (!valid) {
      setNewsletterState('error');
      emailInputRef.current?.focus();
    } else {
      setNewsletterState('success');
      setEmail('');
    }
  };

  return (
    <>
      {/* Hero Section */}
      <section className="bg-light-surface dark:bg-dark-surface hc-surface py-2xl md:py-section lg:py-hero-y">
        <div className="max-w-[1200px] mx-auto px-lg md:px-pad-40 lg:px-3xl grid grid-cols-1 md:grid-cols-12 items-stretch gap-xl lg:gap-2xl">
          <div className="md:col-span-7 min-w-0 flex flex-col justify-center items-start gap-md lg:gap-lg">
            <h1 className="font-display text-display-hero-mobile md:text-[2rem] md:leading-[2.5rem] lg:text-[2.75rem] lg:leading-[3.25rem] xl:text-display-hero text-light-primary dark:text-dark-primary">
              Empowered voice.
              <br />
              One movement. Equal right.
            </h1>
            <p className="font-body text-body-lg text-light-on-surface dark:text-dark-on-surface max-w-prose text-pretty">
              Persons with disabilities and allies building equal access in Ghana.
            </p>
            <div className="w-full md:w-auto flex flex-col md:flex-row md:flex-wrap items-stretch md:items-center gap-sm md:gap-md pt-xs">
              <button
                type="button"
                onClick={() => navigate('home', { sectionId: 'get-involved' })}
                className="w-full md:w-auto inline-flex items-center justify-center gap-sm min-h-btn-tall min-w-12 px-lg md:px-md lg:px-lg py-sm rounded border-2 border-transparent bg-blue-900 text-paper font-label text-label-lg hover:bg-blue-600 transition-colors duration-state-change whitespace-nowrap shrink-0"
              >
                <span>Join the movement</span>
              </button>

              <button
                type="button"
                onClick={() => navigate('stories')}
                className="w-full md:w-auto inline-flex items-center justify-center gap-sm min-h-btn-tall min-w-12 px-lg md:px-md lg:px-lg py-sm rounded border-2 border-blue-900 dark:border-dark-primary bg-light-surface dark:bg-dark-surface text-blue-900 dark:text-dark-primary font-label text-label-lg hover:bg-light-surface-alt dark:hover:bg-dark-surface-alt transition-colors duration-state-change whitespace-nowrap shrink-0"
              >
                <span>Read our stories</span>
              </button>
            </div>
          </div>

          <div className="md:col-span-5 md:relative">
            <SafeImage
              src={DAM_IMAGES.homeHero}
              alt="A wheelchair user and another person beside urban traffic."
              className="w-full aspect-[4/3] md:aspect-auto md:absolute md:inset-0 md:h-full object-cover object-[center_25%] rounded-xl border border-light-border dark:border-dark-border shadow-md"
              fallbackIcon="groups"
            />
          </div>
        </div>
      </section>

      {/* Impact Stats Strip */}
      <section
        aria-label="Movement impact"
        className="bg-light-surface-alt dark:bg-dark-surface-alt border-y border-light-border dark:border-dark-border py-2xl md:py-pad-40 hc-surface"
      >
        <div className="max-w-[1200px] mx-auto px-lg md:px-pad-40 lg:px-3xl grid grid-cols-1 md:grid-cols-3 items-stretch divide-y md:divide-y-0 md:divide-x divide-light-border dark:divide-dark-border">
          <div className="flex flex-col items-center text-center md:items-start md:text-left justify-center gap-xs pb-md md:pb-0 md:pr-lg min-w-0">
            <span className="font-stat text-stat-lg-mobile md:text-stat-lg text-light-primary dark:text-dark-primary tabular-nums">
              16 regions
            </span>
            <span className="font-body text-label-sm text-light-on-surface-muted dark:text-dark-on-surface-muted">
              Community chapters across Ghana
            </span>
          </div>

          <div className="flex flex-col items-center text-center md:items-start md:text-left justify-center gap-xs py-md md:py-0 md:px-lg min-w-0">
            <span className="font-stat text-stat-lg-mobile md:text-stat-lg text-light-primary dark:text-dark-primary tabular-nums">
              4,800+
            </span>
            <span className="font-body text-label-sm text-light-on-surface-muted dark:text-dark-on-surface-muted">
              Members, families, and allies
            </span>
          </div>

          <div className="flex flex-col items-center text-center md:items-start md:text-left justify-center gap-xs pt-md md:pt-0 md:pl-lg min-w-0">
            <span className="font-stat text-stat-lg-mobile md:text-stat-lg text-light-primary dark:text-dark-primary tabular-nums">
              120+
            </span>
            <span className="font-body text-label-sm text-light-on-surface-muted dark:text-dark-on-surface-muted">
              Accessible events hosted this year
            </span>
          </div>
        </div>
      </section>

      {/* Member Pull-Quote Section */}
      <section
        aria-label="Member voice"
        className="py-2xl md:py-section lg:py-section-lg bg-light-surface dark:bg-dark-surface border-b border-light-border dark:border-dark-border hc-surface"
      >
        <div className="max-w-[1200px] mx-auto px-lg md:px-pad-40 lg:px-3xl">
          <figure className="grid grid-cols-1 md:grid-cols-12 gap-lg md:gap-xl items-start md:items-center p-lg md:p-xl rounded-md bg-light-surface-alt dark:bg-dark-surface-alt border border-light-border dark:border-dark-border hc-surface">
            <div className="md:col-span-3 lg:col-span-2 flex items-center gap-md md:justify-center min-w-0">
              <SafeImage
                src={DAM_IMAGES.memberQuote}
                alt="DAM members gathered at an indoor community event."
                className="w-20 h-20 sm:w-24 sm:h-24 md:w-[120px] md:h-[120px] object-cover rounded-full border-2 border-light-border dark:border-dark-border shrink-0"
                fallbackIcon="person"
              />
              <div className="flex flex-col gap-xs md:hidden min-w-0">
                <span className="font-body text-body-md font-bold text-light-on-surface dark:text-dark-on-surface">
                  Efua Mensah
                </span>
                <span className="font-body text-label-sm text-light-on-surface-muted dark:text-dark-on-surface-muted">
                  Regional Coordinator, Central Region
                </span>
              </div>
            </div>
            <div className="md:col-span-9 lg:col-span-10 flex flex-col gap-md min-w-0">
              <span
                className="material-symbols-outlined text-orange-600 dark:text-dark-accent leading-none text-5xl md:text-[64px]"
                aria-hidden="true"
              >
                format_quote
              </span>
              <blockquote className="font-quote text-title-lg md:text-quote-lg text-light-primary dark:text-dark-primary text-pretty">
                “When we speak with one voice, inaccessible buses, schools, and clinics can no longer ignore us. Access is not a favor—it is our equal right.”
              </blockquote>
              <figcaption className="hidden md:flex flex-col gap-xs pt-xs">
                <span className="font-body text-body-md font-bold text-light-on-surface dark:text-dark-on-surface">
                  Efua Mensah
                </span>
                <span className="font-body text-body-md text-light-on-surface-muted dark:text-dark-on-surface-muted">
                  Regional Coordinator, Central Region
                </span>
              </figcaption>
            </div>
          </figure>
        </div>
      </section>

      {/* Latest from the movement */}
      <section
        id="stories"
        className="py-2xl md:py-section lg:py-section-lg bg-light-surface-alt dark:bg-dark-surface-alt border-b border-light-border dark:border-dark-border hc-surface"
      >
        <div className="max-w-[1200px] mx-auto px-lg md:px-pad-40 lg:px-3xl flex flex-col gap-xl">
          <div className="flex flex-wrap items-center justify-between gap-sm md:gap-md">
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-primary dark:text-dark-primary">
              Latest from the movement
            </h2>
            <a
              href="/?page=stories"
              onClick={(e) => {
                if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                e.preventDefault();
                navigate('stories');
              }}
              className="inline-flex items-center gap-xs min-h-12 font-label text-label-lg text-light-link dark:text-dark-link hover:underline hc-link whitespace-nowrap shrink-0 cursor-pointer"
            >
              View all stories
            </a>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-lg items-stretch">
            {/* Featured Post */}
            {featuredStory && (
              <a
                href={`/?page=story&storyId=${encodeURIComponent(featuredStory.id)}`}
                onClick={(event) => {
                  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                  event.preventDefault();
                  navigate('story', { storyId: featuredStory.id });
                }}
                className="lg:col-span-6 block w-full group text-left rounded-md border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface hover:bg-light-surface-alt dark:hover:bg-dark-surface-alt shadow-sm transition-colors duration-state-change hc-surface overflow-hidden cursor-pointer"
              >
                <span className="grid grid-cols-1 md:grid-cols-12 lg:flex lg:flex-col w-full h-full items-stretch">
                  <span className="block md:col-span-5 md:h-full lg:h-64 lg:w-full shrink-0">
                    <SafeImage
                      src={featuredStory.imageUrl}
                      alt={featuredStory.imageAlt}
                      className="w-full h-56 md:h-full lg:h-64 object-cover"
                      fallbackIcon="article"
                    />
                  </span>
                  <span className="md:col-span-7 lg:w-full p-lg flex flex-col gap-md flex-1">
                    <span className="flex flex-wrap items-center justify-between gap-sm w-full">
                      <span
                        className={`inline-flex items-center gap-xs px-sm py-xs rounded-full font-label text-label-sm ${getStoryBadgeStyle(featuredStory.format).bg}`}
                      >
                        <span className="material-symbols-outlined text-base" aria-hidden="true">
                          {getStoryBadgeStyle(featuredStory.format).icon}
                        </span>
                        <span>{featuredStory.formatLabel}</span>
                      </span>
                      <span className="font-body text-label-sm text-light-on-surface-muted dark:text-dark-on-surface-muted tabular-nums md:whitespace-nowrap">
                        {featuredStory.date}
                      </span>
                    </span>
                    <span
                      role="heading"
                      aria-level={3}
                      className="block font-title text-headline-md text-light-primary dark:text-dark-primary group-hover:underline"
                    >
                      {featuredStory.title}
                    </span>
                    <span className="block font-body text-body-lg text-light-on-surface dark:text-dark-on-surface max-w-prose">
                      {featuredStory.excerpt}
                    </span>
                    <span className="block mt-auto font-label text-label-sm text-light-on-surface-muted dark:text-dark-on-surface-muted">
                      By {featuredStory.author}
                    </span>
                  </span>
                </span>
              </a>
            )}

            {/* 3 Supporting Post Cards */}
            <div className="lg:col-span-6 grid grid-cols-1 gap-lg">
              {supportingStories.map((story) => {
                const badge = getStoryBadgeStyle(story.format);
                return (
                  <a
                    key={story.id}
                    href={`/?page=story&storyId=${encodeURIComponent(story.id)}`}
                    onClick={(event) => {
                      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                      event.preventDefault();
                      navigate('story', { storyId: story.id });
                    }}
                    className="block w-full group p-md text-left rounded-md border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface hover:bg-light-surface-alt dark:hover:bg-dark-surface-alt shadow-sm transition-colors duration-state-change hc-surface cursor-pointer"
                  >
                    <span className="grid grid-cols-1 md:grid-cols-12 gap-md items-center w-full">
                      <span className="block md:col-span-4 w-full">
                        <SafeImage
                          src={story.imageUrl}
                          alt={story.imageAlt}
                          className="w-full aspect-[16/10] md:aspect-auto md:h-40 object-cover rounded"
                          fallbackIcon={badge.icon}
                        />
                      </span>
                      <span className="md:col-span-8 flex flex-col gap-xs w-full justify-center min-w-0">
                        <span className="flex flex-wrap items-center justify-between gap-sm w-full">
                          <span
                            className={`inline-flex items-center gap-xs px-sm py-xs rounded-full font-label text-label-sm ${badge.bg}`}
                          >
                            <span className="material-symbols-outlined text-base" aria-hidden="true">
                              {badge.icon}
                            </span>
                            <span>{story.formatLabel}</span>
                          </span>
                          <span className="font-body text-label-sm text-light-on-surface-muted dark:text-dark-on-surface-muted tabular-nums md:whitespace-nowrap">
                            {story.date}
                          </span>
                        </span>
                        <span
                          role="heading"
                          aria-level={3}
                          className="block font-title text-title-lg text-light-primary dark:text-dark-primary group-hover:underline"
                        >
                          {story.title}
                        </span>
                        <span className="block font-body text-body-md text-light-on-surface dark:text-dark-on-surface line-clamp-2">
                          {story.excerpt}
                        </span>
                        <span className="block font-label text-label-sm text-light-on-surface-muted dark:text-dark-on-surface-muted">
                          By {story.author}
                        </span>
                      </span>
                    </span>
                  </a>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Active Campaigns */}
      <section
        id="campaigns"
        className="py-2xl md:py-section lg:py-section-lg bg-light-surface-alt dark:bg-dark-surface-alt border-b border-light-border dark:border-dark-border hc-surface"
      >
        <div className="max-w-[1200px] mx-auto px-lg md:px-pad-40 lg:px-3xl flex flex-col gap-xl">
          <div className="flex flex-wrap items-center justify-between gap-sm md:gap-md">
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-primary dark:text-dark-primary">
              Active campaigns
            </h2>
            <a
              href="/?page=campaigns"
              onClick={(e) => {
                if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                e.preventDefault();
                navigate('campaigns');
              }}
              className="inline-flex items-center gap-xs min-h-12 font-label text-label-lg text-light-link dark:text-dark-link hover:underline hc-link whitespace-nowrap shrink-0 cursor-pointer"
            >
              See all campaigns
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-lg items-stretch">
            {campaigns.map((camp, index) => {
              const pct = Math.min(100, Math.round((camp.currentCount / camp.targetCount) * 100));
              const badgeClasses =
                camp.homeBadgeStyle === 'solid-orange'
                  ? 'bg-orange-600 text-paper'
                  : camp.homeBadgeStyle === 'alt-green'
                    ? 'bg-light-surface-alt dark:bg-dark-surface-alt text-green-700 dark:text-dark-secondary'
                    : 'bg-light-surface-alt dark:bg-dark-surface-alt text-light-primary dark:text-dark-primary';
              const barColor =
                camp.barColor === 'green'
                  ? 'bg-green-700'
                  : camp.barColor === 'orange'
                    ? 'bg-orange-600'
                    : 'bg-blue-600';

              return (
                <article
                  key={camp.id}
                  className={`flex flex-col gap-md p-lg rounded-md border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface hc-surface ${
                    index === 2 ? 'md:col-span-2 lg:col-span-1' : ''
                  }`}
                >
                  <span
                    className={`inline-flex items-center gap-xs self-start px-sm py-xs rounded-full font-label text-label-sm ${badgeClasses}`}
                  >
                    <span className="material-symbols-outlined text-base" aria-hidden="true">
                      {camp.icon}
                    </span>
                    <span>{camp.category}</span>
                  </span>
                  <h3 className="font-title text-title-lg text-light-primary dark:text-dark-primary">
                    {camp.title}
                  </h3>
                  <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                    {camp.description}
                  </p>
                  <div className="flex flex-col gap-xs mt-auto">
                    <div className="flex flex-wrap items-center justify-between gap-xs sm:gap-sm font-label text-label-sm text-light-on-surface-muted dark:text-dark-on-surface-muted">
                      <span>{camp.progressLabel}</span>
                      <span className="tabular-nums shrink-0">{camp.progressRightLabel}</span>
                    </div>
                    <div
                      className="w-full h-3 rounded-full bg-light-surface-alt dark:bg-dark-surface-alt border border-light-border dark:border-dark-border overflow-hidden"
                      role="progressbar"
                      aria-valuenow={pct}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label={`${camp.title} progress`}
                    >
                      <div className={`h-full ${barColor}`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      navigate('campaigns', {
                        campaignId: camp.id,
                        sectionId: 'sign-petition',
                      })
                    }
                    className="inline-flex items-center justify-center min-h-12 px-md py-sm rounded bg-blue-900 text-paper font-label text-label-lg hover:bg-blue-600 transition-colors duration-state-change"
                  >
                    <span>{camp.ctaLabel}</span>
                  </button>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Upcoming Events */}
      <section
        id="events"
        className="py-2xl md:py-section lg:py-section-lg border-b border-light-border dark:border-dark-border"
      >
        <div className="max-w-[1200px] mx-auto px-lg md:px-pad-40 lg:px-3xl flex flex-col gap-xl">
          <div className="flex flex-wrap items-center justify-between gap-sm md:gap-md">
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-primary dark:text-dark-primary">
              Upcoming events
            </h2>
            <a
              href="/?page=events"
              onClick={(e) => {
                if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                e.preventDefault();
                navigate('events');
              }}
              className="inline-flex items-center gap-xs min-h-12 font-label text-label-lg text-light-link dark:text-dark-link hover:underline hc-link whitespace-nowrap shrink-0 cursor-pointer"
            >
              See full calendar
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-lg items-stretch">
            {events.slice(0, 3).map((ev, index) => (
              <article
                key={ev.id}
                className={`flex flex-col gap-md p-lg rounded-md border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface hc-surface ${
                  Math.min(events.length, 3) === 3 && index === 2 ? 'md:col-span-2 lg:col-span-1' : ''
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-sm">
                  <span className="font-label text-label-sm text-light-primary dark:text-dark-primary tabular-nums md:whitespace-nowrap">
                    {ev.dateLabel}
                  </span>
                  <span className="inline-flex items-center gap-xs shrink-0 px-sm py-xs rounded-full bg-light-surface-alt dark:bg-dark-surface-alt text-green-700 dark:text-dark-secondary font-label text-label-sm whitespace-nowrap">
                    <span className="material-symbols-outlined text-base" aria-hidden="true">
                      check_circle
                    </span>
                    <span>Accessible: Yes</span>
                  </span>
                </div>
                <h3 className="font-title text-title-lg text-light-primary dark:text-dark-primary">
                  {ev.title}
                </h3>
                <p className="font-body text-body-md text-light-on-surface-muted dark:text-dark-on-surface-muted flex items-center gap-xs">
                  <span className="material-symbols-outlined text-base shrink-0" aria-hidden="true">
                    {ev.locationIcon}
                  </span>
                  <span>{ev.location}</span>
                </p>
                <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                  {ev.accessInfo}
                </p>
                <a
                  href={`/?page=events&eventTitle=${encodeURIComponent(ev.selectLabel)}&sectionId=rsvp-form`}
                  onClick={(event) => {
                    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                    event.preventDefault();
                    navigate('events', {
                      eventTitle: ev.selectLabel,
                      sectionId: 'rsvp-form',
                    });
                  }}
                  className="mt-auto inline-flex items-center justify-center min-h-12 px-md py-sm rounded border-2 border-blue-900 dark:border-dark-primary text-blue-900 dark:text-dark-primary font-label text-label-lg hover:bg-light-surface-alt dark:hover:bg-dark-surface-alt transition-colors duration-state-change cursor-pointer"
                >
                  <span>{ev.ctaLabel}</span>
                </a>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Get help / Find resources */}
      <section
        id="resources"
        className="py-2xl md:py-section lg:py-section-lg bg-light-surface-alt dark:bg-dark-surface-alt border-b border-light-border dark:border-dark-border hc-surface"
      >
        <div className="max-w-[1200px] mx-auto px-lg md:px-pad-40 lg:px-3xl flex flex-col gap-xl">
          <div className="max-w-prose flex flex-col gap-sm">
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-primary dark:text-dark-primary">
              Get help and find resources
            </h2>
            <p className="font-body text-body-lg text-light-on-surface dark:text-dark-on-surface">
              Direct, plain-language guides and local support services.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-lg">
            {resources.map((res) => (
              <a
                key={res.id}
                href={`/?page=resources&sectionId=${encodeURIComponent(`resource-${res.id}`)}`}
                onClick={(e) => {
                  if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                  e.preventDefault();
                  navigate('resources', { sectionId: `resource-${res.id}` });
                }}
                className="flex items-center justify-between gap-md min-h-12 p-lg text-left rounded-md border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface hover:bg-light-surface-alt dark:hover:bg-dark-surface-alt hc-surface transition-colors duration-state-change cursor-pointer"
              >
                <span className="flex items-center gap-md min-w-0 font-title text-title-lg text-light-primary dark:text-dark-primary">
                  <span
                    className={`material-symbols-outlined ${res.iconColorClass} shrink-0`}
                    aria-hidden="true"
                  >
                    {res.icon}
                  </span>
                  <span>{res.title}</span>
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter signup | Volunteer | Donate */}
      <section
        id="get-involved"
        className="py-2xl md:py-section lg:py-section-lg border-b border-light-border dark:border-dark-border"
      >
        <div className="max-w-[1200px] mx-auto px-lg md:px-pad-40 lg:px-3xl grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-lg items-stretch">
          {/* Newsletter signup */}
          <div className="md:col-span-2 lg:col-span-1 flex flex-col gap-md p-lg rounded-md border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface hc-surface">
            <h2 className="font-headline text-headline-md text-light-primary dark:text-dark-primary">
              Newsletter signup
            </h2>
            <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
              Get one plain-text summary of stories and events each Friday. No spam.
            </p>
            <form onSubmit={handleNewsletterSubmit} noValidate className="flex flex-col gap-sm mt-auto">
              <label
                htmlFor="newsletter-email"
                className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
              >
                Email address
              </label>
              <input
                ref={emailInputRef}
                id="newsletter-email"
                type="email"
                inputMode="email"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (newsletterState !== 'idle') setNewsletterState('idle');
                }}
                placeholder="name@example.com"
                aria-describedby="newsletter-hint"
                aria-invalid={newsletterState === 'error' ? 'true' : undefined}
                className="min-h-12 px-md py-sm rounded border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface font-body text-body-md"
              />
              <span
                id="newsletter-hint"
                className="font-body text-label-sm text-light-on-surface-muted dark:text-dark-on-surface-muted"
              >
                You can unsubscribe in one click at any time.
              </span>
              {newsletterState === 'error' && (
                <span
                  role="alert"
                  className="inline-flex items-center gap-xs font-label text-label-sm text-light-error dark:text-dark-error"
                >
                  <span className="material-symbols-outlined text-base" aria-hidden="true">
                    error
                  </span>
                  <span>Enter a valid email address, like name@example.com.</span>
                </span>
              )}
              {newsletterState === 'success' && (
                <span
                  role="status"
                  className="inline-flex items-center gap-xs font-label text-label-sm text-green-700 dark:text-dark-secondary"
                >
                  <span className="material-symbols-outlined text-base" aria-hidden="true">
                    check_circle
                  </span>
                  <span>Subscribed. Check your inbox on Friday.</span>
                </span>
              )}
              <button
                type="submit"
                className="inline-flex items-center justify-center min-h-12 px-lg py-sm rounded bg-blue-900 text-paper font-label text-label-lg hover:bg-blue-600 transition-colors duration-state-change"
              >
                <span>Subscribe to updates</span>
              </button>
            </form>
          </div>

          {/* Volunteer */}
          <div className="flex flex-col gap-md p-lg rounded-md border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface hc-surface">
            <h2 className="font-headline text-headline-md text-light-primary dark:text-dark-primary">
              Volunteer
            </h2>
            <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
              Help transcribe audio stories, welcome guests at town halls, or translate guides into Twi, Ga, and Ewe.
            </p>
            <button
              type="button"
              onClick={() => navigate('about', { sectionId: 'volunteer' })}
              className="mt-auto inline-flex items-center justify-center min-h-12 px-lg py-sm rounded bg-green-700 text-paper font-label text-label-lg hover:opacity-90 transition-opacity duration-state-change"
            >
              <span>Become a volunteer</span>
            </button>
          </div>

          {/* Donate */}
          <div className="flex flex-col gap-md p-lg rounded-md border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface hc-surface">
            <h2 className="font-headline text-headline-md text-light-primary dark:text-dark-primary">
              Donate
            </h2>
            <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
              Every gift funds sign language interpreters, Braille printing, and community-led advocacy across all regions.
            </p>
            <button
              type="button"
              onClick={() => navigate('about', { sectionId: 'donate' })}
              className="mt-auto inline-flex items-center justify-center min-h-12 px-lg py-sm rounded bg-orange-600 text-paper font-label text-label-lg hover:opacity-90 transition-opacity duration-state-change"
            >
              <span>Support our work</span>
            </button>
          </div>
        </div>
      </section>
    </>
  );
}
