import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  DAM_IMAGES,
  INITIAL_BARRIER_REPORTS,
  INITIAL_CAMPAIGNS,
  INITIAL_EVENTS,
  INITIAL_RESOURCES,
  INITIAL_STORIES,
} from '../data/seedData';
import {
  auth,
  db,
  firebaseConnectionInfo,
  handleFirestoreError,
  OperationType,
  signInWithEmailPassword as signInWithFirebaseEmailPassword,
  signOutFirebase,
  testConnection,
} from '../firebase';
import {
  BarrierReport,
  CampaignItem,
  EventItem,
  EventRsvp,
  PageId,
  PetitionSignature,
  ResourceItem,
  StoryDraft,
  StoryFormat,
  StoryItem,
  TextSizePct,
} from '../types';
import {
  buildFirestoreBarrierFields,
  buildFirestoreDraftFields,
  buildFirestoreEventFields,
  buildFirestoreStoryFields,
  sanitizeId,
} from '../utils/firestoreSanitize';

const BOOTSTRAPPED_ADMIN_IDENTITIES = [
  { email: 'agyeikendrick9@gmail.com' },
  {
    email: 'ephraimoraccatetteh@gmail.com',
    uid: 'F1IjYBAu04To8SpokmEWxau9kje2',
  },
] as const;

function isBootstrappedAdminUser(user: User): boolean {
  return BOOTSTRAPPED_ADMIN_IDENTITIES.some(
    (admin) => user.email === admin.email && (!('uid' in admin) || user.uid === admin.uid)
  );
}

interface NavigateOptions {
  storyId?: string;
  sectionId?: string;
  campaignId?: string;
  eventTitle?: string;
}

const PAGE_BY_QUERY_VALUE: Record<string, PageId> = {
  home: 'home',
  stories: 'stories',
  story: 'story',
  campaigns: 'campaigns',
  events: 'events',
  resources: 'resources',
  about: 'about',
  staff: 'staff',
};

function getPageFromSearchParams(params: URLSearchParams): PageId {
  if (params.has('reference')) return 'about';
  return PAGE_BY_QUERY_VALUE[params.get('page') ?? ''] ?? 'home';
}

export interface PublishStoryInput {
  formatLabel: string;
  language: string;
  title: string;
  altText: string;
  imageUrl?: string;
  body: string;
}

export interface EventInput {
  title: string;
  dateLabel: string;
  selectLabel?: string;
  location: string;
  locationIcon: 'location_on' | 'videocam';
  accessInfo: string;
  ctaLabel: string;
  ctaVariant: 'primary' | 'outline';
  accessible?: boolean;
}

interface DamContextValue {
  currentPage: PageId;
  activeStoryId: string;
  selectedCampaignId: string;
  selectedEventTitle: string;
  navigate: (page: PageId, options?: NavigateOptions) => void;
  textSize: TextSizePct;
  setTextSize: (size: TextSizePct) => void;
  highContrast: boolean;
  toggleHighContrast: () => void;
  stories: StoryItem[];
  campaigns: CampaignItem[];
  events: EventItem[];
  resources: ResourceItem[];
  barrierReports: BarrierReport[];
  rsvps: EventRsvp[];
  signatures: PetitionSignature[];
  drafts: StoryDraft[];
  publishedThisMonthCount: number;
  signPetition: (name: string, region: string, contact: string, campaignId?: string) => void;
  submitEventRsvp: (name: string, eventTitle: string, accommodations: string) => void;
  submitBarrierReport: (location: string, details: string) => Promise<void>;
  resolveBarrierReport: (id: string) => Promise<void>;
  publishStory: (input: PublishStoryInput) => Promise<StoryItem>;
  updateStory: (id: string, input: PublishStoryInput) => Promise<StoryItem>;
  deleteStory: (id: string) => Promise<void>;
  saveDraft: (input: PublishStoryInput) => Promise<void>;
  createEvent: (input: EventInput) => Promise<EventItem>;
  updateEvent: (id: string, input: EventInput) => Promise<EventItem>;
  deleteEvent: (id: string) => Promise<void>;
  selectedGiftAmount: number;
  setSelectedGiftAmount: (amount: number) => void;
  // Firebase Auth & Sync state
  authReady: boolean;
  user: User | null;
  isAdmin: boolean;
  isBootstrappedAdmin: boolean;
  firebaseConnected: boolean;
  firestoreStoryIds: string[];
  firestoreEventIds: string[];
  firebaseProjectInfo: typeof firebaseConnectionInfo;
  signInWithEmailPassword: (email: string, password: string) => Promise<void>;
  signOutAccount: () => Promise<void>;
  seedStarterContentToFirestore: () => Promise<{ storiesSeeded: number; eventsSeeded: number }>;
  authorizeStaffEditor: (uid: string, displayName: string) => Promise<void>;
}

const DamContext = createContext<DamContextValue | null>(null);

function mapFormatLabel(label: string): { format: StoryFormat; formatLabel: string } {
  const lower = label.toLowerCase();
  if (lower.includes('audio')) return { format: 'audio', formatLabel: 'Audio' };
  if (lower.includes('video')) return { format: 'video', formatLabel: 'Video' };
  if (lower.includes('report')) return { format: 'report', formatLabel: 'Report' };
  return { format: 'story', formatLabel: 'Story' };
}

function getFallbackImageForFormat(format: StoryFormat): string {
  switch (format) {
    case 'audio':
      return DAM_IMAGES.storyRadio;
    case 'video':
      return DAM_IMAGES.storySignLanguage;
    case 'report':
      return DAM_IMAGES.storyInclusiveSchool;
    default:
      return DAM_IMAGES.storyFeatured;
  }
}

function resolveRealStoryImage(url: string, format: StoryFormat, storyId: string): string {
  const legacyImageReplacements: Record<string, string> = {
    '/src/assets/images/hero_community_real_1796324252673.jpg': DAM_IMAGES.heroCommunity,
    '/src/assets/images/member_efua_portrait_1796324254088.jpg': DAM_IMAGES.memberQuote,
    '/src/assets/images/accra_forum_wheelchair_1796324253890.jpg': DAM_IMAGES.storyFeatured,
    '/src/assets/images/community_radio_host_1796324254485.jpg': DAM_IMAGES.storyRadio,
    '/src/assets/images/sign_language_class_1796324255299.jpg': DAM_IMAGES.storySignLanguage,
    '/src/assets/images/inclusive_school_library_1796324255417.jpg': DAM_IMAGES.storyInclusiveSchool,
  };
  if (legacyImageReplacements[url]) return legacyImageReplacements[url];
  if (url.startsWith('/src/assets/')) return getFallbackImageForFormat(format);
  const starterMatch = INITIAL_STORIES.find((s) => s.id === storyId);
  if (starterMatch) return starterMatch.imageUrl;
  if (url.includes('lh3.googleusercontent.com/aida/')) {
    return getFallbackImageForFormat(format);
  }
  return url || getFallbackImageForFormat(format);
}

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function saveToStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

function buildStoryItemFromInput(
  id: string,
  input: PublishStoryInput,
  existing?: StoryItem
): StoryItem {
  const { format, formatLabel } = mapFormatLabel(input.formatLabel);
  const rawParas = input.body
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);
  const mainParas = rawParas.length > 0 ? rawParas : [input.body.trim()];
  const firstSentence = mainParas[0].split(/(?<=[.!?])\s+/)[0] || mainParas[0];

  return {
    id,
    format,
    formatLabel,
    title: input.title.trim(),
    excerpt:
      firstSentence.length > 155 ? `${firstSentence.slice(0, 152)}...` : firstSentence,
    author: existing?.author ?? 'Akosua Frimpong',
    chapter: existing?.chapter ?? 'Greater Accra Chapter',
    date: existing?.date ?? 'Dec 3, 2026',
    readTime: `${Math.max(2, Math.ceil(input.body.split(/\s+/).length / 150))} min read`,
    metaNote:
      format === 'audio'
        ? 'Transcript included'
        : format === 'video'
          ? 'Captions & GSL'
          : format === 'report'
            ? 'Easy Read'
            : 'Plain language',
    imageUrl:
      input.imageUrl !== undefined
        ? input.imageUrl.trim() || getFallbackImageForFormat(format)
        : existing?.imageUrl ?? getFallbackImageForFormat(format),
    imageAlt: input.altText.trim(),
    imageCaption:
      existing?.imageCaption ??
      `Published by Greater Accra editorial desk (${input.language}).`,
    audioLabel: `${input.language} narration · Screen-reader ready`,
    paragraphs: mainParas,
    subheading: existing?.subheading ?? 'Key community takeaway',
    subParagraphs: existing?.subParagraphs ?? [
      'This post passed DAM’s plain-language and accessibility verification checklist prior to publication.',
    ],
    easyReadBullets: [
      firstSentence,
      `Published in ${input.language} for community members and allies.`,
      'Full descriptive alt text and plain-language formatting verified.',
    ],
    relatedCampaignId: existing?.relatedCampaignId ?? 'transport-access',
    language: input.language,
    isFeatured: existing?.isFeatured ?? false,
  };
}

function mapDocToStory(data: Record<string, unknown>, id: string): StoryItem {
  const formatRaw = String(data.format ?? 'story');
  const format: StoryFormat =
    formatRaw === 'audio' || formatRaw === 'video' || formatRaw === 'report'
      ? formatRaw
      : 'story';

  return {
    id,
    format,
    formatLabel: String(data.formatLabel ?? 'Story'),
    title: String(data.title ?? ''),
    excerpt: String(data.excerpt ?? ''),
    author: String(data.author ?? 'DAM Editorial Desk'),
    chapter: data.chapter ? String(data.chapter) : undefined,
    date: String(data.date ?? 'Dec 3, 2026'),
    readTime: String(data.readTime ?? '3 min read'),
    metaNote: String(data.metaNote ?? ''),
    imageUrl: resolveRealStoryImage(
      String(data.imageUrl ?? getFallbackImageForFormat(format)),
      format,
      id
    ),
    imageAlt: String(data.imageAlt ?? ''),
    imageCaption: String(data.imageCaption ?? ''),
    audioLabel: String(data.audioLabel ?? ''),
    paragraphs: Array.isArray(data.paragraphs)
      ? data.paragraphs.map((p) => String(p))
      : [],
    subheading: String(data.subheading ?? 'Key community takeaway'),
    subParagraphs: Array.isArray(data.subParagraphs)
      ? data.subParagraphs.map((p) => String(p))
      : [],
    easyReadBullets: Array.isArray(data.easyReadBullets)
      ? data.easyReadBullets.map((p) => String(p))
      : [],
    relatedCampaignId: String(data.relatedCampaignId ?? 'transport-access'),
    language: data.language ? String(data.language) : 'English (Plain language)',
    isFeatured: Boolean(data.isFeatured),
  };
}

function mapDocToEvent(data: Record<string, unknown>, id: string): EventItem {
  return {
    id,
    dateLabel: String(data.dateLabel ?? ''),
    selectLabel: String(data.selectLabel ?? `${data.title ?? ''} (${data.dateLabel ?? ''})`),
    accessible: Boolean(data.accessible ?? true),
    title: String(data.title ?? ''),
    location: String(data.location ?? ''),
    locationIcon: data.locationIcon === 'videocam' ? 'videocam' : 'location_on',
    accessInfo: String(data.accessInfo ?? ''),
    ctaLabel: String(data.ctaLabel ?? 'Register to attend'),
    ctaVariant: data.ctaVariant === 'primary' ? 'primary' : 'outline',
  };
}

export function DamProvider({ children }: { children: React.ReactNode }) {
  const [currentPage, setCurrentPage] = useState<PageId>(() => {
    if (typeof window === 'undefined') return 'home';
    return getPageFromSearchParams(new URLSearchParams(window.location.search));
  });
  const [activeStoryId, setActiveStoryId] = useState<string>(() =>
    typeof window === 'undefined'
      ? INITIAL_STORIES[0].id
      : new URLSearchParams(window.location.search).get('storyId') || INITIAL_STORIES[0].id
  );
  const [selectedCampaignId, setSelectedCampaignId] = useState<string>(() =>
    typeof window === 'undefined'
      ? INITIAL_CAMPAIGNS[0].id
      : new URLSearchParams(window.location.search).get('campaignId') || INITIAL_CAMPAIGNS[0].id
  );
  const [selectedEventTitle, setSelectedEventTitle] = useState<string>(() =>
    typeof window === 'undefined'
      ? INITIAL_EVENTS[0].selectLabel
      : new URLSearchParams(window.location.search).get('eventTitle') || INITIAL_EVENTS[0].selectLabel
  );

  const [textSize, setTextSizeState] = useState<TextSizePct>(() => {
    try {
      const saved = localStorage.getItem('dam_text_size');
      if (saved === '115' || saved === '130') return saved;
    } catch {
      // ignore
    }
    return '100';
  });

  const [highContrast, setHighContrast] = useState<boolean>(() => {
    try {
      return localStorage.getItem('dam_high_contrast') === '1';
    } catch {
      return false;
    }
  });

  const [stories, setStories] = useState<StoryItem[]>(() => {
    const loaded = loadFromStorage<StoryItem[]>('dam_stories', INITIAL_STORIES);
    return loaded.map((s) => ({
      ...s,
      imageUrl: resolveRealStoryImage(s.imageUrl, s.format, s.id),
    }));
  });
  const [events, setEvents] = useState<EventItem[]>(() =>
    loadFromStorage<EventItem[]>('dam_events', INITIAL_EVENTS)
  );
  const [campaigns, setCampaigns] = useState<CampaignItem[]>(() =>
    loadFromStorage<CampaignItem[]>('dam_campaigns', INITIAL_CAMPAIGNS)
  );
  const [barrierReports, setBarrierReports] = useState<BarrierReport[]>(() =>
    loadFromStorage<BarrierReport[]>('dam_barriers', INITIAL_BARRIER_REPORTS)
  );
  const [rsvps, setRsvps] = useState<EventRsvp[]>(() =>
    loadFromStorage<EventRsvp[]>('dam_rsvps', [])
  );
  const [signatures, setSignatures] = useState<PetitionSignature[]>(() =>
    loadFromStorage<PetitionSignature[]>('dam_signatures', [])
  );
  const [drafts, setDrafts] = useState<StoryDraft[]>(() =>
    loadFromStorage<StoryDraft[]>('dam_drafts', [])
  );
  const [selectedGiftAmount, setSelectedGiftAmount] = useState<number>(150);

  // Firebase Auth & Connection state
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [firebaseConnected, setFirebaseConnected] = useState<boolean>(true);
  const [firestoreStoryIds, setFirestoreStoryIds] = useState<string[]>([]);
  const [firestoreEventIds, setFirestoreEventIds] = useState<string[]>([]);
  const [fatalError, setFatalError] = useState<Error | null>(null);

  if (fatalError) {
    throw fatalError;
  }

  const isBootstrappedAdmin = Boolean(user && isBootstrappedAdminUser(user));

  // Startup connection check
  useEffect(() => {
    let active = true;
    testConnection().then((ok) => {
      if (active) setFirebaseConnected(ok);
    });
    return () => {
      active = false;
    };
  }, []);

  // Firebase Auth listener & admin verification
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (!nextUser) {
        setIsAdmin(false);
        setAuthReady(true);
        return;
      }

      if (isBootstrappedAdminUser(nextUser)) {
        setIsAdmin(true);
        setAuthReady(true);
        return;
      }

      if (!nextUser.emailVerified) {
        setIsAdmin(false);
        setAuthReady(true);
        return;
      }

      try {
        const adminRef = doc(db, 'admins', nextUser.uid);
        const snap = await getDoc(adminRef);
        setIsAdmin(snap.exists());
      } catch (error) {
        try {
          handleFirestoreError(error, OperationType.GET, `admins/${nextUser.uid}`);
        } catch (err) {
          setIsAdmin(false);
          setFatalError(err as Error);
        }
      } finally {
        setAuthReady(true);
      }
    });

    return () => unsubscribe();
  }, []);

  // Load published stories & events (public getDocs when logged out; live onSnapshot when authReady & signed in)
  useEffect(() => {
    if (!authReady) return;

    const storiesQuery = query(collection(db, 'stories'), where('isPublished', '==', true));
    const eventsQuery = query(collection(db, 'events'), where('isPublished', '==', true));

    const applyStoriesSnapshot = (
      docs: { id: string; data: () => Record<string, unknown> }[]
    ) => {
      if (docs.length === 0) {
        setFirestoreStoryIds([]);
        setStories([]);
        saveToStorage('dam_stories', []);
        return;
      }
      const ids = docs.map((d) => d.id);
      setFirestoreStoryIds(ids);
      const mapped = docs
        .map((d) => {
          const data = d.data();
          const createdMs =
            data.createdAt && typeof (data.createdAt as { toMillis?: () => number }).toMillis === 'function'
              ? (data.createdAt as { toMillis: () => number }).toMillis()
              : 0;
          return { item: mapDocToStory(data, d.id), createdMs };
        })
        .sort((a, b) => {
          if (a.item.isFeatured && !b.item.isFeatured) return -1;
          if (!a.item.isFeatured && b.item.isFeatured) return 1;
          return b.createdMs - a.createdMs;
        })
        .map((entry) => entry.item);

      setStories(mapped);
      saveToStorage('dam_stories', mapped);
    };

    const applyEventsSnapshot = (
      docs: { id: string; data: () => Record<string, unknown> }[]
    ) => {
      if (docs.length === 0) {
        setFirestoreEventIds([]);
        setEvents([]);
        saveToStorage('dam_events', []);
        return;
      }
      const ids = docs.map((d) => d.id);
      setFirestoreEventIds(ids);
      const mapped = docs
        .map((d) => {
          const data = d.data();
          const createdMs =
            data.createdAt && typeof (data.createdAt as { toMillis?: () => number }).toMillis === 'function'
              ? (data.createdAt as { toMillis: () => number }).toMillis()
              : 0;
          return { item: mapDocToEvent(data, d.id), createdMs };
        })
        .sort((a, b) => a.createdMs - b.createdMs)
        .map((entry) => entry.item);

      setEvents(mapped);
      saveToStorage('dam_events', mapped);
      if (mapped.length > 0) {
        setSelectedEventTitle((prev) =>
          mapped.some((e) => e.selectLabel === prev) ? prev : mapped[0].selectLabel
        );
      }
    };

    if (!user) {
      Promise.all([getDocs(storiesQuery), getDocs(eventsQuery)])
        .then(([storiesSnap, eventsSnap]) => {
          applyStoriesSnapshot(
            storiesSnap.docs.map((d) => ({ id: d.id, data: () => d.data() as Record<string, unknown> }))
          );
          applyEventsSnapshot(
            eventsSnap.docs.map((d) => ({ id: d.id, data: () => d.data() as Record<string, unknown> }))
          );
        })
        .catch((error) => {
          try {
            handleFirestoreError(error, OperationType.LIST, 'stories|events');
          } catch (err) {
            setFatalError(err as Error);
          }
        });
      return;
    }

    const unsubStories = onSnapshot(
      storiesQuery,
      (snapshot) => {
        applyStoriesSnapshot(
          snapshot.docs.map((d) => ({ id: d.id, data: () => d.data() as Record<string, unknown> }))
        );
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, 'stories');
        } catch (err) {
          setFatalError(err as Error);
        }
      }
    );

    const unsubEvents = onSnapshot(
      eventsQuery,
      (snapshot) => {
        applyEventsSnapshot(
          snapshot.docs.map((d) => ({ id: d.id, data: () => d.data() as Record<string, unknown> }))
        );
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, 'events');
        } catch (err) {
          setFatalError(err as Error);
        }
      }
    );

    const canSyncAccountData = user.emailVerified || isBootstrappedAdmin;
    const unsubDrafts = canSyncAccountData
      ? onSnapshot(
          query(collection(db, 'drafts'), where('ownerUid', '==', user.uid)),
          (snapshot) => {
            if (snapshot.empty) return;
            const mapped: StoryDraft[] = snapshot.docs.map((d) => {
              const data = d.data() as Record<string, unknown>;
              const fmt = String(data.format ?? 'story');
              return {
                id: d.id,
                format:
                  fmt === 'audio' || fmt === 'video' || fmt === 'report' ? fmt : 'story',
                language: String(data.language ?? 'English (Plain language)'),
                title: String(data.title ?? 'Untitled draft'),
                altText: String(data.altText ?? ''),
                imageUrl: String(data.imageUrl ?? ''),
                body: String(data.body ?? ''),
                savedAt: String(data.savedAt ?? 'Dec 3, 2026'),
              };
            });
            setDrafts(mapped);
            saveToStorage('dam_drafts', mapped);
          },
          (error) => {
            try {
              handleFirestoreError(error, OperationType.LIST, 'drafts');
            } catch (err) {
              setFatalError(err as Error);
            }
          }
        )
      : () => {};

    const barriersQuery = isBootstrappedAdmin
      ? collection(db, 'barrierReports')
      : query(collection(db, 'barrierReports'), where('reporterUid', '==', user.uid));

    const unsubBarriers = canSyncAccountData
      ? onSnapshot(
          barriersQuery,
          (snapshot) => {
            if (snapshot.empty) return;
            const mapped: BarrierReport[] = snapshot.docs.map((d) => {
              const data = d.data() as Record<string, unknown>;
              return {
                id: d.id,
                location: String(data.location ?? ''),
                details: String(data.details ?? ''),
                submittedAt: String(data.submittedAt ?? 'Dec 3, 2026'),
                status: data.status === 'resolved' ? 'resolved' : 'open',
              };
            });
            setBarrierReports(mapped);
            saveToStorage('dam_barriers', mapped);
          },
          (error) => {
            try {
              handleFirestoreError(error, OperationType.LIST, 'barrierReports');
            } catch (err) {
              setFatalError(err as Error);
            }
          }
        )
      : () => {};

    return () => {
      unsubStories();
      unsubEvents();
      unsubDrafts();
      unsubBarriers();
    };
  }, [authReady, isBootstrappedAdmin, user]);

  useEffect(() => {
    document.documentElement.style.fontSize = `${textSize}%`;
    try {
      localStorage.setItem('dam_text_size', textSize);
    } catch {
      // ignore
    }
  }, [textSize]);

  useEffect(() => {
    if (highContrast) {
      document.documentElement.classList.add('high-contrast');
    } else {
      document.documentElement.classList.remove('high-contrast');
    }
    try {
      localStorage.setItem('dam_high_contrast', highContrast ? '1' : '0');
    } catch {
      // ignore
    }
  }, [highContrast]);

  useEffect(() => {
    const titles: Record<PageId, string> = {
      home: 'Disability Advocacy Movement (DAM) — Empowered voice. One movement. Equal right.',
      stories: 'Stories & News — Disability Advocacy Movement (DAM)',
      story: `${stories.find((s) => s.id === activeStoryId)?.title ?? 'Story'} — Disability Advocacy Movement (DAM)`,
      campaigns: 'Campaigns — Disability Advocacy Movement (DAM)',
      events: 'Events — Disability Advocacy Movement (DAM)',
      resources: 'Resources & Help — Disability Advocacy Movement (DAM)',
      about: 'About & Get Involved — Disability Advocacy Movement (DAM)',
      staff: 'Staff Publishing Dashboard — Disability Advocacy Movement (DAM)',
    };
    document.title = titles[currentPage];
  }, [currentPage, activeStoryId, stories]);

  useEffect(() => {
    const syncFromLocation = () => {
      const params = new URLSearchParams(window.location.search);
      setCurrentPage(getPageFromSearchParams(params));
      setActiveStoryId(params.get('storyId') || INITIAL_STORIES[0].id);
      setSelectedCampaignId(params.get('campaignId') || INITIAL_CAMPAIGNS[0].id);
      setSelectedEventTitle(params.get('eventTitle') || INITIAL_EVENTS[0].selectLabel);

      const sectionId = params.get('sectionId');
      window.requestAnimationFrame(() => {
        const section = sectionId ? document.getElementById(sectionId) : null;
        if (section) {
          section.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else {
          window.scrollTo({ top: 0, behavior: 'auto' });
        }
      });
    };

    window.addEventListener('popstate', syncFromLocation);
    return () => window.removeEventListener('popstate', syncFromLocation);
  }, []);

  useEffect(() => {
    const sectionId = new URLSearchParams(window.location.search).get('sectionId');
    if (!sectionId) return;

    window.requestAnimationFrame(() => {
      document.getElementById(sectionId)?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    });
  }, []);

  const setTextSize = useCallback((size: TextSizePct) => {
    setTextSizeState(size);
  }, []);

  const toggleHighContrast = useCallback(() => {
    setHighContrast((prev) => !prev);
  }, []);

  const navigate = useCallback((page: PageId, options?: NavigateOptions) => {
    if (options?.storyId) {
      setActiveStoryId(options.storyId);
    }
    if (options?.campaignId) {
      setSelectedCampaignId(options.campaignId);
    }
    if (options?.eventTitle) {
      setSelectedEventTitle(options.eventTitle);
    }
    setCurrentPage(page);

    const url = new URL(window.location.href);
    if (page === 'home') {
      url.searchParams.delete('page');
    } else {
      url.searchParams.set('page', page);
    }
    const routeParams = {
      storyId: options?.storyId,
      sectionId: options?.sectionId,
      campaignId: options?.campaignId,
      eventTitle: options?.eventTitle,
    };
    Object.entries(routeParams).forEach(([key, value]) => {
      if (value) {
        url.searchParams.set(key, value);
      } else {
        url.searchParams.delete(key);
      }
    });
    window.history.pushState(null, '', url);

    window.requestAnimationFrame(() => {
      if (options?.sectionId) {
        const el = document.getElementById(options.sectionId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          return;
        }
      }
      window.scrollTo({ top: 0, behavior: 'auto' });
    });
  }, []);

  const signPetition = useCallback(
    (name: string, region: string, contact: string, campaignId?: string) => {
      const targetId = campaignId || selectedCampaignId || 'transport-access';
      const newSig: PetitionSignature = {
        id: `sig-${Date.now()}`,
        name,
        region,
        contact,
        campaignId: targetId,
        submittedAt: 'Dec 3, 2026',
      };
      setSignatures((prev) => {
        const next = [newSig, ...prev];
        saveToStorage('dam_signatures', next);
        return next;
      });
      setCampaigns((prev) => {
        const next = prev.map((camp) => {
          if (camp.id !== targetId) return camp;
          const updatedCount = camp.currentCount + 1;
          const pct = Math.min(100, Math.round((updatedCount / camp.targetCount) * 100));
          if (camp.id === 'transport-access') {
            return {
              ...camp,
              currentCount: updatedCount,
              progressLabel: `${updatedCount.toLocaleString()} of ${camp.targetCount.toLocaleString()} signatures`,
              progressRightLabel: `${pct}%`,
            };
          }
          if (camp.id === 'inclusive-schools') {
            const capped = Math.min(camp.targetCount, updatedCount);
            return {
              ...camp,
              currentCount: capped,
              progressLabel: `${capped} of ${camp.targetCount} districts funded`,
              progressRightLabel: `${Math.round((capped / camp.targetCount) * 100)}%`,
            };
          }
          const capped = Math.min(camp.targetCount, updatedCount);
          return {
            ...camp,
            currentCount: capped,
            progressLabel: `${capped} clinics joined`,
            progressRightLabel: `${capped} / ${camp.targetCount}`,
          };
        });
        saveToStorage('dam_campaigns', next);
        return next;
      });
    },
    [selectedCampaignId]
  );

  const submitEventRsvp = useCallback(
    (name: string, eventTitle: string, accommodations: string) => {
      const entry: EventRsvp = {
        id: `rsvp-${Date.now()}`,
        name,
        eventTitle,
        accommodations,
        submittedAt: 'Dec 3, 2026',
      };
      setRsvps((prev) => {
        const next = [entry, ...prev];
        saveToStorage('dam_rsvps', next);
        return next;
      });
    },
    []
  );

  const submitBarrierReport = useCallback(
    async (location: string, details: string) => {
      const reportId = sanitizeId(`bar-${Date.now()}`, 'bar');
      const report: BarrierReport = {
        id: reportId,
        location,
        details,
        submittedAt: 'Dec 3, 2026',
        status: 'open',
      };

      setBarrierReports((prev) => {
        const next = [report, ...prev];
        saveToStorage('dam_barriers', next);
        return next;
      });

      if (user && (user.emailVerified || isBootstrappedAdmin)) {
        const path = `barrierReports/${reportId}`;
        try {
          await setDoc(doc(db, 'barrierReports', reportId), {
            id: reportId,
            ...buildFirestoreBarrierFields(report),
            reporterUid: sanitizeId(user.uid, 'user'),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.CREATE, path);
        }
      }
    },
    [isBootstrappedAdmin, user]
  );

  const resolveBarrierReport = useCallback(
    async (id: string) => {
      let nextStatus: 'open' | 'resolved' = 'resolved';
      setBarrierReports((prev) => {
        const next = prev.map((r) => {
          if (r.id !== id) return r;
          nextStatus = r.status === 'open' ? 'resolved' : 'open';
          return { ...r, status: nextStatus };
        });
        saveToStorage('dam_barriers', next);
        return next;
      });

      if (user && isAdmin) {
        const safeId = sanitizeId(id, 'bar');
        const path = `barrierReports/${safeId}`;
        try {
          const snap = await getDoc(doc(db, 'barrierReports', safeId));
          if (snap.exists()) {
            await updateDoc(doc(db, 'barrierReports', safeId), {
              status: nextStatus,
              updatedAt: serverTimestamp(),
            });
          }
        } catch (error) {
          handleFirestoreError(error, OperationType.UPDATE, path);
        }
      }
    },
    [user, isAdmin]
  );

  const publishStory = useCallback(
    async (input: PublishStoryInput): Promise<StoryItem> => {
      if (!user || !isAdmin) {
        throw new Error('Sign in with an authorized DAM admin account before publishing news.');
      }

      const storyId = sanitizeId(`story-${Date.now()}`, 'story');
      const newStory = buildStoryItemFromInput(storyId, input);

      const path = `stories/${storyId}`;
      try {
        await setDoc(doc(db, 'stories', storyId), {
          id: storyId,
          ...buildFirestoreStoryFields(newStory),
          authorUid: sanitizeId(user.uid, 'editor'),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
      }

      setStories((prev) => {
        const next = [newStory, ...prev.filter((s) => s.id !== storyId)];
        saveToStorage('dam_stories', next);
        return next;
      });
      return newStory;
    },
    [user, isAdmin]
  );

  const updateStory = useCallback(
    async (id: string, input: PublishStoryInput): Promise<StoryItem> => {
      if (!user || !isAdmin) {
        throw new Error('Sign in with an authorized DAM admin account before editing news.');
      }

      const existingStory = stories.find((s) => s.id === id);
      const updatedStory = buildStoryItemFromInput(id, input, existingStory);

      const safeId = sanitizeId(id, 'story');
      const path = `stories/${safeId}`;
      try {
        const ref = doc(db, 'stories', safeId);
        const snap = await getDoc(ref);
        const sanitized = buildFirestoreStoryFields(updatedStory);
        if (snap.exists()) {
          await updateDoc(ref, {
            ...sanitized,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(ref, {
            id: safeId,
            ...sanitized,
            authorUid: sanitizeId(user.uid, 'editor'),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }

      setStories((prev) => {
        const next = prev.map((s) => (s.id === id ? updatedStory : s));
        saveToStorage('dam_stories', next);
        return next;
      });
      return updatedStory;
    },
    [stories, user, isAdmin]
  );

  const deleteStory = useCallback(
    async (id: string): Promise<void> => {
      if (!user || !isAdmin) {
        throw new Error('Sign in with an authorized DAM admin account before deleting news.');
      }

      const safeId = sanitizeId(id, 'story');
      const path = `stories/${safeId}`;
      const storyRef = doc(db, 'stories', safeId);
      let storyExists: boolean;
      try {
        storyExists = (await getDoc(storyRef)).exists();
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, path);
      }
      if (!storyExists) {
        throw new Error('This story is not saved in Firestore and cannot be deleted remotely.');
      }

      try {
        await deleteDoc(storyRef);
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, path);
      }

      setStories((prev) => {
        const next = prev.filter((s) => s.id !== id);
        saveToStorage('dam_stories', next);
        return next;
      });
    },
    [user, isAdmin]
  );

  const saveDraft = useCallback(
    async (input: PublishStoryInput) => {
      const { format } = mapFormatLabel(input.formatLabel);
      const draftId = sanitizeId(`draft-${Date.now()}`, 'draft');
      const draft: StoryDraft = {
        id: draftId,
        format,
        language: input.language,
        title: input.title.trim() || 'Untitled draft',
        altText: input.altText.trim(),
        ...(input.imageUrl?.trim() ? { imageUrl: input.imageUrl.trim() } : {}),
        body: input.body.trim(),
        savedAt: 'Dec 3, 2026',
      };

      if (user && (user.emailVerified || isBootstrappedAdmin)) {
        const path = `drafts/${draftId}`;
        try {
          await setDoc(doc(db, 'drafts', draftId), {
            id: draftId,
            ...buildFirestoreDraftFields(draft),
            ownerUid: sanitizeId(user.uid, 'editor'),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.CREATE, path);
        }
      }

      setDrafts((prev) => {
        const next = [draft, ...prev];
        saveToStorage('dam_drafts', next);
        return next;
      });
    },
    [isBootstrappedAdmin, user]
  );

  const createEvent = useCallback(
    async (input: EventInput): Promise<EventItem> => {
      const eventId = sanitizeId(`event-${Date.now()}`, 'event');
      const newEvent: EventItem = {
        id: eventId,
        dateLabel: input.dateLabel.trim(),
        selectLabel:
          input.selectLabel?.trim() || `${input.title.trim()} (${input.dateLabel.trim()})`,
        accessible: input.accessible ?? true,
        title: input.title.trim(),
        location: input.location.trim(),
        locationIcon: input.locationIcon,
        accessInfo: input.accessInfo.trim(),
        ctaLabel: input.ctaLabel.trim() || 'Register to attend',
        ctaVariant: input.ctaVariant,
      };

      if (user && isAdmin) {
        const path = `events/${eventId}`;
        try {
          await setDoc(doc(db, 'events', eventId), {
            id: eventId,
            ...buildFirestoreEventFields(newEvent),
            authorUid: sanitizeId(user.uid, 'editor'),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.CREATE, path);
        }
      }

      setEvents((prev) => {
        const next = [...prev, newEvent];
        saveToStorage('dam_events', next);
        return next;
      });
      return newEvent;
    },
    [user, isAdmin]
  );

  const updateEvent = useCallback(
    async (id: string, input: EventInput): Promise<EventItem> => {
      const updatedEvent: EventItem = {
        id,
        dateLabel: input.dateLabel.trim(),
        selectLabel:
          input.selectLabel?.trim() || `${input.title.trim()} (${input.dateLabel.trim()})`,
        accessible: input.accessible ?? true,
        title: input.title.trim(),
        location: input.location.trim(),
        locationIcon: input.locationIcon,
        accessInfo: input.accessInfo.trim(),
        ctaLabel: input.ctaLabel.trim() || 'Register to attend',
        ctaVariant: input.ctaVariant,
      };

      if (user && isAdmin) {
        const safeId = sanitizeId(id, 'event');
        const path = `events/${safeId}`;
        try {
          const ref = doc(db, 'events', safeId);
          const snap = await getDoc(ref);
          const sanitized = buildFirestoreEventFields(updatedEvent);
          if (snap.exists()) {
            await updateDoc(ref, {
              ...sanitized,
              updatedAt: serverTimestamp(),
            });
          } else {
            await setDoc(ref, {
              id: safeId,
              ...sanitized,
              authorUid: sanitizeId(user.uid, 'editor'),
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        } catch (error) {
          handleFirestoreError(error, OperationType.UPDATE, path);
        }
      }

      setEvents((prev) => {
        const next = prev.map((ev) => (ev.id === id ? updatedEvent : ev));
        saveToStorage('dam_events', next);
        return next;
      });
      return updatedEvent;
    },
    [user, isAdmin]
  );

  const deleteEvent = useCallback(
    async (id: string): Promise<void> => {
      if (user && isAdmin) {
        const safeId = sanitizeId(id, 'event');
        const path = `events/${safeId}`;
        try {
          await deleteDoc(doc(db, 'events', safeId));
        } catch (error) {
          handleFirestoreError(error, OperationType.DELETE, path);
        }
      }

      setEvents((prev) => {
        const next = prev.filter((ev) => ev.id !== id);
        saveToStorage('dam_events', next);
        return next;
      });
    },
    [user, isAdmin]
  );

  const seedStarterContentToFirestore = useCallback(async () => {
    if (!user || !isAdmin) {
      throw new Error('Sign in with an authorized DAM admin account before syncing to Firestore.');
    }

    const uid = sanitizeId(user.uid, 'admin');
    const batch = writeBatch(db);
    let storiesSeeded = 0;
    let eventsSeeded = 0;

    for (const story of INITIAL_STORIES) {
      const safeId = sanitizeId(story.id, 'story');
      if (!firestoreStoryIds.includes(safeId)) {
        batch.set(doc(db, 'stories', safeId), {
          id: safeId,
          ...buildFirestoreStoryFields(story),
          authorUid: uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        storiesSeeded += 1;
      }
    }

    for (const ev of INITIAL_EVENTS) {
      const safeId = sanitizeId(ev.id, 'event');
      if (!firestoreEventIds.includes(safeId)) {
        batch.set(doc(db, 'events', safeId), {
          id: safeId,
          ...buildFirestoreEventFields(ev),
          authorUid: uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        eventsSeeded += 1;
      }
    }

    if (storiesSeeded > 0 || eventsSeeded > 0) {
      try {
        await batch.commit();
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, 'stories|events');
      }
    }

    return { storiesSeeded, eventsSeeded };
  }, [user, isAdmin, firestoreStoryIds, firestoreEventIds]);

  const authorizeStaffEditor = useCallback(
    async (targetUid: string, displayName: string) => {
      if (!isBootstrappedAdmin) {
        throw new Error('Only the primary DAM administrator can add staff editors.');
      }
      const safeUid = targetUid.trim();
      if (!/^[a-zA-Z0-9_-]{1,128}$/.test(safeUid)) {
        throw new Error('Enter a valid Firebase Authentication user UID.');
      }
      const path = `admins/${safeUid}`;
      try {
        const adminRef = doc(db, 'admins', safeUid);
        const safeDisplayName = displayName.trim().slice(0, 80) || 'DAM Staff Editor';
        await runTransaction(db, async (transaction) => {
          const adminSnapshot = await transaction.get(adminRef);
          if (adminSnapshot.exists()) {
            transaction.update(adminRef, {
              displayName: safeDisplayName,
              role: 'editor',
            });
            return;
          }

          transaction.set(adminRef, {
            uid: safeUid,
            displayName: safeDisplayName,
            role: 'editor',
            createdAt: serverTimestamp(),
          });
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
      }
    },
    [isBootstrappedAdmin]
  );

  const signInWithEmailPassword = useCallback(async (email: string, password: string) => {
    await signInWithFirebaseEmailPassword(email, password);
  }, []);

  const signOutAccount = useCallback(async () => {
    await signOutFirebase();
  }, []);

  const publishedThisMonthCount = useMemo(() => {
    const added = Math.max(0, stories.length - INITIAL_STORIES.length);
    return 14 + added;
  }, [stories.length]);

  const value: DamContextValue = {
    currentPage,
    activeStoryId,
    selectedCampaignId,
    selectedEventTitle,
    navigate,
    textSize,
    setTextSize,
    highContrast,
    toggleHighContrast,
    stories,
    campaigns,
    events,
    resources: INITIAL_RESOURCES,
    barrierReports,
    rsvps,
    signatures,
    drafts,
    publishedThisMonthCount,
    signPetition,
    submitEventRsvp,
    submitBarrierReport,
    resolveBarrierReport,
    publishStory,
    updateStory,
    deleteStory,
    saveDraft,
    createEvent,
    updateEvent,
    deleteEvent,
    selectedGiftAmount,
    setSelectedGiftAmount,
    authReady,
    user,
    isAdmin,
    isBootstrappedAdmin,
    firebaseConnected,
    firestoreStoryIds,
    firestoreEventIds,
    firebaseProjectInfo: firebaseConnectionInfo,
    signInWithEmailPassword,
    signOutAccount,
    seedStarterContentToFirestore,
    authorizeStaffEditor,
  };

  return <DamContext.Provider value={value}>{children}</DamContext.Provider>;
}

export function useDam(): DamContextValue {
  const ctx = useContext(DamContext);
  if (!ctx) {
    throw new Error('useDam must be used within DamProvider');
  }
  return ctx;
}
