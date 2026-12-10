export type PageId =
  | 'home'
  | 'stories'
  | 'story'
  | 'campaigns'
  | 'events'
  | 'resources'
  | 'about'
  | 'staff';

export type StoryFormat = 'story' | 'audio' | 'video' | 'report';

export type TextSizePct = '100' | '115' | '130';

export interface StoryItem {
  id: string;
  format: StoryFormat;
  formatLabel: string;
  title: string;
  excerpt: string;
  author: string;
  chapter?: string;
  date: string;
  readTime: string;
  metaNote: string;
  imageUrl: string;
  imageAlt: string;
  imageCaption: string;
  audioLabel: string;
  paragraphs: string[];
  subheading: string;
  subParagraphs: string[];
  easyReadBullets: string[];
  relatedCampaignId: string;
  language?: string;
  isFeatured?: boolean;
}

export interface CampaignItem {
  id: string;
  category: string;
  icon: string;
  badgeColor: 'green' | 'orange' | 'blue';
  homeBadgeStyle: 'alt-green' | 'solid-orange' | 'alt-blue';
  title: string;
  description: string;
  currentCount: number;
  targetCount: number;
  progressLabel: string;
  progressRightLabel: string;
  ctaLabel: string;
  barColor: 'green' | 'orange' | 'blue';
}

export interface EventItem {
  id: string;
  dateLabel: string;
  selectLabel: string;
  accessible: boolean;
  title: string;
  location: string;
  locationIcon: 'location_on' | 'videocam';
  accessInfo: string;
  ctaLabel: string;
  ctaVariant: 'primary' | 'outline';
}

export interface ResourceItem {
  id: string;
  icon: string;
  iconColorClass: string;
  title: string;
  description: string;
  highlight: string;
  details: string[];
  contactOrAction: string;
}

export interface BarrierReport {
  id: string;
  location: string;
  details: string;
  submittedAt: string;
  status: 'open' | 'resolved';
}

export interface EventRsvp {
  id: string;
  name: string;
  eventTitle: string;
  accommodations: string;
  submittedAt: string;
}

export interface PetitionSignature {
  id: string;
  name: string;
  region: string;
  contact: string;
  campaignId: string;
  submittedAt: string;
}

export interface StoryDraft {
  id: string;
  format: StoryFormat;
  language: string;
  title: string;
  altText: string;
  imageUrl?: string;
  body: string;
  savedAt: string;
}
