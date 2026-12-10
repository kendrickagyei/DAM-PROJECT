import { BarrierReport, EventItem, StoryDraft, StoryFormat, StoryItem } from '../types';

export function sanitizeId(raw: string, fallbackPrefix = 'item'): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '-').replace(/-+/g, '-').slice(0, 128);
  return cleaned.length > 0 ? cleaned : `${fallbackPrefix}-${Date.now()}`;
}

function clampStr(value: string | undefined, max: number, fallback = ''): string {
  const trimmed = (value ?? fallback).trim();
  if (trimmed.length === 0 && fallback) return fallback.slice(0, max);
  return trimmed.slice(0, max);
}

function clampNonEmpty(value: string | undefined, max: number, fallback: string): string {
  const trimmed = (value ?? '').trim();
  return (trimmed.length > 0 ? trimmed : fallback).slice(0, max);
}

function normalizeArray(
  items: string[] | undefined,
  maxItems: number,
  maxItemLen: number,
  fallbackItem: string
): string[] {
  const cleaned = (items ?? [])
    .map((item) => item.trim().slice(0, maxItemLen))
    .filter(Boolean)
    .slice(0, maxItems);
  return cleaned.length > 0 ? cleaned : [fallbackItem.slice(0, maxItemLen)];
}

export function buildFirestoreStoryFields(story: StoryItem) {
  const safeFormat: StoryFormat =
    story.format === 'audio' || story.format === 'video' || story.format === 'report'
      ? story.format
      : 'story';

  return {
    format: safeFormat,
    formatLabel: clampNonEmpty(story.formatLabel, 40, 'Story'),
    title: clampNonEmpty(story.title, 120, 'Untitled story'),
    excerpt: clampNonEmpty(story.excerpt, 300, 'Community advocacy update.'),
    author: clampNonEmpty(story.author, 80, 'DAM Editorial Desk'),
    chapter: clampStr(story.chapter, 80),
    date: clampNonEmpty(story.date, 40, 'Dec 3, 2026'),
    readTime: clampNonEmpty(story.readTime, 40, '3 min read'),
    metaNote: clampStr(story.metaNote, 120),
    imageUrl: clampNonEmpty(story.imageUrl, 1000, 'https://dammovement.org/placeholder.jpg'),
    imageAlt: clampNonEmpty(story.imageAlt, 300, 'DAM community advocacy photograph'),
    imageCaption: clampStr(story.imageCaption, 300),
    audioLabel: clampStr(story.audioLabel, 160),
    paragraphs: normalizeArray(story.paragraphs, 20, 5000, story.excerpt || 'Community update.'),
    subheading: clampNonEmpty(story.subheading, 120, 'Key takeaway'),
    subParagraphs: normalizeArray(
      story.subParagraphs,
      10,
      5000,
      'Published in plain language for community members and allies.'
    ),
    easyReadBullets: normalizeArray(
      story.easyReadBullets,
      6,
      300,
      story.title || 'Community update from DAM.'
    ),
    relatedCampaignId: sanitizeId(story.relatedCampaignId || 'transport-access', 'campaign').slice(0, 64),
    language: clampNonEmpty(story.language, 60, 'English (Plain language)'),
    isFeatured: Boolean(story.isFeatured),
    isPublished: true,
  };
}

export function buildFirestoreEventFields(event: EventItem) {
  return {
    dateLabel: clampNonEmpty(event.dateLabel, 60, 'Dec 20 · 10:00 AM'),
    selectLabel: clampNonEmpty(event.selectLabel, 140, `${event.title} (${event.dateLabel})`),
    accessible: Boolean(event.accessible),
    title: clampNonEmpty(event.title, 120, 'Community Event'),
    location: clampNonEmpty(event.location, 160, 'Accra & Online'),
    locationIcon: event.locationIcon === 'videocam' ? ('videocam' as const) : ('location_on' as const),
    accessInfo: clampNonEmpty(
      event.accessInfo,
      320,
      'Access info: Step-free entrance, Ghana Sign Language, and live captions.'
    ),
    ctaLabel: clampNonEmpty(event.ctaLabel, 60, 'Register to attend'),
    ctaVariant: event.ctaVariant === 'primary' ? ('primary' as const) : ('outline' as const),
    isPublished: true,
  };
}

export function buildFirestoreDraftFields(draft: StoryDraft) {
  const safeFormat: StoryFormat =
    draft.format === 'audio' || draft.format === 'video' || draft.format === 'report'
      ? draft.format
      : 'story';

  return {
    format: safeFormat,
    language: clampNonEmpty(draft.language, 60, 'English (Plain language)'),
    title: clampNonEmpty(draft.title, 120, 'Untitled draft'),
    altText: clampStr(draft.altText, 300),
    ...(draft.imageUrl?.trim()
      ? { imageUrl: clampNonEmpty(draft.imageUrl, 1000, '') }
      : {}),
    body: clampStr(draft.body, 10000),
    savedAt: clampNonEmpty(draft.savedAt, 40, 'Dec 3, 2026'),
  };
}

export function buildFirestoreBarrierFields(report: BarrierReport) {
  return {
    location: clampNonEmpty(report.location, 200, 'Reported location'),
    details: clampNonEmpty(report.details, 1000, 'Accessibility barrier reported.'),
    submittedAt: clampNonEmpty(report.submittedAt, 40, 'Dec 3, 2026'),
    status: report.status === 'resolved' ? ('resolved' as const) : ('open' as const),
  };
}
