import React, { useEffect, useMemo, useRef, useState } from 'react';
import { StaffHeader } from '../components/StaffHeader';
import { useDam } from '../context/DamContext';
import {
  deleteStoryCover,
  MAX_STORY_COVER_SIZE_BYTES,
  uploadStoryCover,
  type UploadedStoryCover,
} from '../firebase';
import { EventItem, StoryItem } from '../types';

type DashboardTab = 'stories' | 'events';

const ALLOWED_COVER_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

function isValidCoverImageUrl(value: string): boolean {
  if (value.startsWith('/') && !value.startsWith('//')) return true;

  try {
    const url = new URL(value);
    return url.protocol === 'https:';
  } catch {
    return false;
  }
}

function getStorySaveErrorMessage(error: unknown): string {
  const code =
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    typeof error.code === 'string'
      ? error.code
      : '';

  if (code === 'storage/unauthorized') {
    return 'Cover image upload was denied. Confirm Storage rules are deployed and your account is authorized.';
  }
  if (code === 'storage/bucket-not-found') {
    return 'Cloud Storage is not enabled for this Firebase project.';
  }
  if (error instanceof Error && error.message.startsWith('Choose a JPEG')) {
    return error.message;
  }
  if (error instanceof Error && error.message.startsWith('Cover images must')) {
    return error.message;
  }
  return 'Unable to save story. Please try again.';
}

export function StaffDashboardPage() {
  const {
    stories,
    events,
    publishedThisMonthCount,
    barrierReports,
    resolveBarrierReport,
    drafts,
    publishStory,
    updateStory,
    deleteStory,
    saveDraft,
    createEvent,
    updateEvent,
    deleteEvent,
    navigate,
    authReady,
    user,
    isAdmin,
    isBootstrappedAdmin,
    firebaseConnected,
    firestoreStoryIds,
    firestoreEventIds,
    signInWithEmailPassword,
    signOutAccount,
    seedStarterContentToFirestore,
    authorizeStaffEditor,
  } = useDam();

  const [activeTab, setActiveTab] = useState<DashboardTab>('stories');

  // Editorial access panel state
  const [authBusy, setAuthBusy] = useState(false);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [syncBusy, setSyncBusy] = useState(false);
  const [firebaseNotice, setFirebaseNotice] = useState<string | null>(null);
  const [firebaseError, setFirebaseError] = useState<string | null>(null);
  const [showAddEditor, setShowAddEditor] = useState(false);
  const [editorUid, setEditorUid] = useState('');
  const [editorName, setEditorName] = useState('');

  // Story form states
  const [editingStoryId, setEditingStoryId] = useState<string | null>(null);
  const [formatLabel, setFormatLabel] = useState('Story');
  const [language, setLanguage] = useState('English (Plain language)');
  const [title, setTitle] = useState('');
  const [altText, setAltText] = useState('');
  const [coverImageUrl, setCoverImageUrl] = useState('');
  const [coverImageFile, setCoverImageFile] = useState<File | null>(null);
  const [coverImagePreviewUrl, setCoverImagePreviewUrl] = useState<string | null>(null);
  const [coverPreviewFailed, setCoverPreviewFailed] = useState(false);
  const [body, setBody] = useState('');
  const [storyStatus, setStoryStatus] = useState<string | null>(null);
  const [storyError, setStoryError] = useState<string | null>(null);
  const [lastPublishedId, setLastPublishedId] = useState<string | null>(null);
  const [storyBusy, setStoryBusy] = useState(false);
  const [confirmDeleteStoryId, setConfirmDeleteStoryId] = useState<string | null>(null);

  // Event form states
  const [editingEventId, setEditingEventId] = useState<string | null>(null);
  const [eventTitle, setEventTitle] = useState('');
  const [eventDateLabel, setEventDateLabel] = useState('');
  const [eventLocation, setEventLocation] = useState('');
  const [eventLocationIcon, setEventLocationIcon] = useState<'location_on' | 'videocam'>(
    'location_on'
  );
  const [eventAccessInfo, setEventAccessInfo] = useState('');
  const [eventCtaLabel, setEventCtaLabel] = useState('Register to attend');
  const [eventCtaVariant, setEventCtaVariant] = useState<'primary' | 'outline'>('outline');
  const [eventStatus, setEventStatus] = useState<string | null>(null);
  const [eventError, setEventError] = useState<string | null>(null);
  const [eventBusy, setEventBusy] = useState(false);
  const [confirmDeleteEventId, setConfirmDeleteEventId] = useState<string | null>(null);

  const titleRef = useRef<HTMLInputElement>(null);
  const eventTitleRef = useRef<HTMLInputElement>(null);
  const coverImageInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!coverImageFile) {
      setCoverImagePreviewUrl(null);
      return;
    }

    const previewUrl = URL.createObjectURL(coverImageFile);
    setCoverImagePreviewUrl(previewUrl);
    return () => URL.revokeObjectURL(previewUrl);
  }, [coverImageFile]);

  const openBarriers = useMemo(
    () => barrierReports.filter((b) => b.status === 'open'),
    [barrierReports]
  );
  const coverPreviewSrc = coverImageFile
    ? coverImagePreviewUrl
    : coverImageUrl.trim() || null;

  const checks = useMemo(() => {
    const hasAlt = altText.trim().length >= 8;
    const hasHeadline = title.trim().length > 0 && title.trim().length <= 70;
    const hasBody = body.trim().length >= 20;
    const hasPlainLanguage = hasHeadline && hasBody;
    return {
      hasAlt,
      hasPlainLanguage,
      hasBody,
      hasEasyRead: hasBody,
    };
  }, [title, altText, body]);

  const handleFocusForm = () => {
    setActiveTab('stories');
    window.requestAnimationFrame(() => {
      const el = document.getElementById('new-post');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      titleRef.current?.focus();
    });
  };

  const handleSignIn = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setAuthBusy(true);
    setFirebaseError(null);
    setFirebaseNotice(null);
    try {
      await signInWithEmailPassword(loginEmail.trim(), loginPassword);
      setLoginPassword('');
      setFirebaseNotice('Signed in. Checking publishing access.');
    } catch (err) {
      console.error('Staff sign-in failed:', err);
      setFirebaseError('Unable to sign in. Check your email and password.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    setAuthBusy(true);
    setFirebaseError(null);
    setFirebaseNotice(null);
    try {
      await signOutAccount();
      setFirebaseNotice('Signed out of editorial session.');
    } catch (err) {
      console.error('Staff sign-out failed:', err);
      setFirebaseError('Unable to sign out. Please try again.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSeedFirestore = async () => {
    setSyncBusy(true);
    setFirebaseError(null);
    setFirebaseNotice(null);
    try {
      const res = await seedStarterContentToFirestore();
      if (res.storiesSeeded === 0 && res.eventsSeeded === 0) {
        setFirebaseNotice('All starter stories and events are already synced.');
      } else {
        setFirebaseNotice(
          `Synced ${res.storiesSeeded} stories and ${res.eventsSeeded} events.`
        );
      }
    } catch (err) {
      console.error('Starter content sync failed:', err);
      setFirebaseError('Could not sync starter stories and events. Please try again.');
    } finally {
      setSyncBusy(false);
    }
  };

  const handleAuthorizeEditor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editorUid.trim()) return;
    setFirebaseError(null);
    setFirebaseNotice(null);
    try {
      await authorizeStaffEditor(editorUid.trim(), editorName.trim());
      setFirebaseNotice('Editor access granted.');
      setEditorUid('');
      setEditorName('');
      setShowAddEditor(false);
    } catch (err) {
      console.error('Editor authorization failed:', err);
      if (err instanceof Error && err.message.startsWith('Enter a valid Firebase')) {
        setFirebaseError(err.message);
      } else if (
        err instanceof Error &&
        err.message.startsWith('Only the primary DAM administrator')
      ) {
        setFirebaseError(
          'Only a configured primary admin can grant editor access.'
        );
      } else {
        const errorMessage = err instanceof Error ? err.message : String(err);
        const isPermissionDenied =
          errorMessage.includes('permission-denied') ||
          errorMessage.toLowerCase().includes('missing or insufficient permissions');
        setFirebaseError(
          isPermissionDenied
            ? 'Firestore denied this change. Sign in with the configured primary admin account and verify that the latest Firestore rules are deployed.'
            : 'Could not authorize this editor. Confirm that the Firebase Auth UID is correct and try again.'
        );
      }
    }
  };

  const resetStoryForm = () => {
    setEditingStoryId(null);
    setFormatLabel('Story');
    setLanguage('English (Plain language)');
    setTitle('');
    setAltText('');
    setCoverImageUrl('');
    setCoverImageFile(null);
    setCoverPreviewFailed(false);
    if (coverImageInputRef.current) coverImageInputRef.current.value = '';
    setBody('');
  };

  const handleStartEditStory = (story: StoryItem) => {
    setActiveTab('stories');
    setEditingStoryId(story.id);
    setFormatLabel(
      story.format === 'audio'
        ? 'Audio broadcast'
        : story.format === 'video'
          ? 'Video (GSL + Captions)'
          : story.format === 'report'
            ? 'Easy Read Report'
            : 'Story'
    );
    setLanguage(story.language || 'English (Plain language)');
    setTitle(story.title);
    setAltText(story.imageAlt);
    setCoverImageUrl(story.imageUrl);
    setCoverImageFile(null);
    setCoverPreviewFailed(false);
    if (coverImageInputRef.current) coverImageInputRef.current.value = '';
    setBody(story.paragraphs.join('\n\n'));
    setStoryStatus(null);
    setStoryError(null);
    setLastPublishedId(null);
    window.requestAnimationFrame(() => {
      document.getElementById('new-post')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      titleRef.current?.focus();
    });
  };

  const handlePublishOrUpdateStory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !altText.trim() || !body.trim()) {
      setStoryError(
        'Please complete the headline, descriptive cover image alt text, and article body before publishing.'
      );
      setStoryStatus(null);
      return;
    }
    if (title.trim().length > 70) {
      setStoryError('Keep the headline under 70 characters for screen-reader clarity.');
      setStoryStatus(null);
      return;
    }
    if (!coverImageFile && coverImageUrl.trim() && !isValidCoverImageUrl(coverImageUrl.trim())) {
      setStoryError('Enter an HTTPS image URL or a site-relative path.');
      setStoryStatus(null);
      return;
    }
    if (!coverImageFile && coverImageUrl.trim().length > 1000) {
      setStoryError('Keep the cover image URL under 1,000 characters.');
      setStoryStatus(null);
      return;
    }
    if (coverImageFile && (!user || !isAdmin)) {
      setStoryError('Sign in with an authorized DAM account to upload a cover image.');
      setStoryStatus(null);
      return;
    }

    setStoryBusy(true);
    setStoryError(null);
    let uploadedCover: UploadedStoryCover | null = null;
    try {
      if (coverImageFile && user) {
        uploadedCover = await uploadStoryCover(coverImageFile, user.uid);
      }
      const payload = {
        formatLabel,
        language,
        title,
        altText,
        body,
        imageUrl: uploadedCover?.downloadUrl ?? coverImageUrl.trim(),
      };
      if (editingStoryId) {
        const updated = await updateStory(editingStoryId, payload);
        uploadedCover = null;
        setLastPublishedId(updated.id);
        setStoryStatus(
          isAdmin
            ? 'Story updated and live on the site.'
            : 'Story updated locally. Sign in as an admin to publish it.'
        );
      } else {
        const created = await publishStory(payload);
        uploadedCover = null;
        setLastPublishedId(created.id);
        setStoryStatus(
          isAdmin
            ? 'Post published and live on the site.'
            : 'Post published locally. Sign in as an admin to publish it.'
        );
      }
      resetStoryForm();
    } catch (err) {
      console.error('Story save failed:', err);
      if (uploadedCover) {
        try {
          await deleteStoryCover(uploadedCover.storagePath);
        } catch (cleanupError) {
          console.error('Unable to remove the unused cover image:', cleanupError);
        }
      }
      setStoryError(getStorySaveErrorMessage(err));
    } finally {
      setStoryBusy(false);
    }
  };

  const handleSaveDraft = async () => {
    setStoryError(null);
    setLastPublishedId(null);
    if (coverImageFile) {
      setStoryError(
        'Cover files upload when you publish. Save a draft with an image URL, or publish to upload this file.'
      );
      setStoryStatus(null);
      return;
    }
    if (coverImageUrl.trim() && !isValidCoverImageUrl(coverImageUrl.trim())) {
      setStoryError('Enter an HTTPS image URL or a site-relative path.');
      setStoryStatus(null);
      return;
    }
    if (coverImageUrl.trim().length > 1000) {
      setStoryError('Keep the cover image URL under 1,000 characters.');
      setStoryStatus(null);
      return;
    }

    setStoryBusy(true);
    setStoryStatus(null);
    try {
      const draftHasCover = Boolean(coverImageUrl.trim());
      await saveDraft({
        formatLabel,
        language,
        title,
        altText,
        body,
        imageUrl: coverImageUrl.trim(),
      });
      setStoryStatus(
        user
          ? draftHasCover
            ? 'Draft saved to your workspace with its cover image.'
            : 'Draft saved to your workspace.'
          : 'Draft saved locally in your browser.'
      );
    } catch (err) {
      console.error('Draft save failed:', err);
      setStoryError(getStorySaveErrorMessage(err));
    } finally {
      setStoryBusy(false);
    }
  };

  const handleLoadDraft = (draft: {
    language: string;
    title: string;
    altText: string;
    imageUrl?: string;
    body: string;
  }) => {
    setEditingStoryId(null);
    setLanguage(draft.language);
    setTitle(draft.title === 'Untitled draft' ? '' : draft.title);
    setAltText(draft.altText);
    setCoverImageUrl(draft.imageUrl ?? '');
    setCoverImageFile(null);
    setCoverPreviewFailed(false);
    if (coverImageInputRef.current) coverImageInputRef.current.value = '';
    setBody(draft.body);
    setStoryStatus(null);
    setStoryError(null);
    titleRef.current?.focus();
  };

  const handleConfirmDeleteStory = async (id: string) => {
    try {
      await deleteStory(id);
      if (editingStoryId === id) resetStoryForm();
      setConfirmDeleteStoryId(null);
      setStoryStatus(
        isAdmin ? 'Story removed.' : 'Story removed locally.'
      );
    } catch (err) {
      console.error('Story deletion failed:', err);
      setStoryError('Unable to delete story. Please try again.');
    }
  };

  const resetEventForm = () => {
    setEditingEventId(null);
    setEventTitle('');
    setEventDateLabel('');
    setEventLocation('');
    setEventLocationIcon('location_on');
    setEventAccessInfo('');
    setEventCtaLabel('Register to attend');
    setEventCtaVariant('outline');
  };

  const handleStartEditEvent = (ev: EventItem) => {
    setActiveTab('events');
    setEditingEventId(ev.id);
    setEventTitle(ev.title);
    setEventDateLabel(ev.dateLabel);
    setEventLocation(ev.location);
    setEventLocationIcon(ev.locationIcon);
    setEventAccessInfo(ev.accessInfo);
    setEventCtaLabel(ev.ctaLabel);
    setEventCtaVariant(ev.ctaVariant);
    setEventStatus(null);
    setEventError(null);
    window.requestAnimationFrame(() => {
      document.getElementById('event-editor')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      eventTitleRef.current?.focus();
    });
  };

  const handleSaveEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !eventTitle.trim() ||
      !eventDateLabel.trim() ||
      !eventLocation.trim() ||
      !eventAccessInfo.trim()
    ) {
      setEventError(
        'Please complete the event title, date and time, location, and accessibility details.'
      );
      setEventStatus(null);
      return;
    }

    setEventBusy(true);
    setEventError(null);
    try {
      const payload = {
        title: eventTitle,
        dateLabel: eventDateLabel,
        location: eventLocation,
        locationIcon: eventLocationIcon,
        accessInfo: eventAccessInfo,
        ctaLabel: eventCtaLabel,
        ctaVariant: eventCtaVariant,
        accessible: true,
      };
      if (editingEventId) {
        await updateEvent(editingEventId, payload);
        setEventStatus(
          isAdmin
            ? 'Event updated and live on the calendar.'
            : 'Event updated locally. Sign in as an admin to publish it.'
        );
      } else {
        await createEvent(payload);
        setEventStatus(
          isAdmin
            ? 'New event published and live on the calendar.'
            : 'Event created locally. Sign in as an admin to publish it.'
        );
      }
      resetEventForm();
    } catch (err) {
      console.error('Event save failed:', err);
      setEventError('Unable to save event. Please try again.');
    } finally {
      setEventBusy(false);
    }
  };

  const handleConfirmDeleteEvent = async (id: string) => {
    try {
      await deleteEvent(id);
      if (editingEventId === id) resetEventForm();
      setConfirmDeleteEventId(null);
      setEventStatus(
        isAdmin ? 'Event removed.' : 'Event removed locally.'
      );
    } catch (err) {
      console.error('Event deletion failed:', err);
      setEventError('Unable to delete event. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-light-surface-alt dark:bg-dark-surface-alt text-light-on-surface dark:text-dark-on-surface">
      <StaffHeader onFocusForm={handleFocusForm} />

      <main id="main-content" className="py-2xl md:py-section lg:py-section-lg">
        <div className="max-w-[1200px] mx-auto px-lg md:px-pad-40 lg:px-3xl flex flex-col gap-xl">
          {/* Editorial configuration and access */}
          <section
            aria-label="Editorial configuration and access"
            className="p-lg md:p-xl rounded-md border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface flex flex-col gap-md hc-surface"
          >
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-md">
              <div className="flex flex-col gap-xs min-w-0">
                <div className="flex flex-wrap items-center gap-sm">
                  <span
                    className="material-symbols-outlined text-orange-600 dark:text-dark-accent text-2xl shrink-0"
                    aria-hidden="true"
                  >
                    database
                  </span>
                  <h2 className="font-headline text-headline-md text-light-primary dark:text-dark-primary">
                    Publishing access &amp; live sync
                  </h2>
                </div>
                <p className="font-body text-body-md text-light-on-surface-muted dark:text-dark-on-surface-muted">
                  Manage editorial access and view content sync status.
                </p>
              </div>

              <div className="flex flex-col md:flex-row flex-wrap items-stretch md:items-center gap-sm shrink-0">
                {user ? (
                  <>
                    {isAdmin && (
                      <button
                        type="button"
                        onClick={handleSeedFirestore}
                        disabled={syncBusy}
                        className="inline-flex items-center justify-center gap-xs min-h-12 px-md py-sm rounded border-2 border-green-700 text-green-700 dark:text-dark-secondary dark:border-dark-secondary font-label text-label-lg hover:bg-light-surface-alt dark:hover:bg-dark-surface-alt text-center md:whitespace-nowrap disabled:opacity-60"
                      >
                        <span className="material-symbols-outlined text-lg" aria-hidden="true">
                          cloud_upload
                        </span>
                        <span>{syncBusy ? 'Syncing...' : 'Sync starter news & events'}</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={handleSignOut}
                      disabled={authBusy}
                      className="inline-flex items-center justify-center gap-xs min-h-12 px-md py-sm rounded border border-light-border dark:border-dark-border bg-light-surface-alt dark:bg-dark-surface-alt text-light-on-surface dark:text-dark-on-surface font-label text-label-lg hover:opacity-90 whitespace-nowrap disabled:opacity-60"
                    >
                      <span className="material-symbols-outlined text-lg" aria-hidden="true">
                        logout
                      </span>
                      <span>Sign out</span>
                    </button>
                  </>
                ) : (
                  <form
                    onSubmit={handleSignIn}
                    className="flex flex-col sm:flex-row flex-wrap gap-sm"
                  >
                    <input
                      type="email"
                      required
                      autoComplete="username"
                      aria-label="Admin email address"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="Email address"
                      disabled={authBusy}
                      className="min-h-12 min-w-0 px-md py-sm rounded border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface font-body text-body-md disabled:opacity-60"
                    />
                    <input
                      type="password"
                      required
                      autoComplete="current-password"
                      aria-label="Admin password"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="Password"
                      disabled={authBusy}
                      className="min-h-12 min-w-0 px-md py-sm rounded border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface font-body text-body-md disabled:opacity-60"
                    />
                    <button
                      type="submit"
                      disabled={authBusy}
                      className="inline-flex items-center justify-center gap-xs min-h-12 px-lg py-sm rounded bg-blue-900 text-paper font-label text-label-lg hover:bg-blue-600 transition-colors duration-state-change whitespace-nowrap disabled:opacity-60"
                    >
                      <span className="material-symbols-outlined text-lg" aria-hidden="true">
                        login
                      </span>
                      <span>{authBusy ? 'Signing in...' : 'Sign in'}</span>
                    </button>
                  </form>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-md pt-sm border-t border-light-border dark:border-dark-border">
              <div className="flex flex-col gap-xs">
                <span className="font-label text-label-sm text-light-on-surface-muted dark:text-dark-on-surface-muted">
                  Editorial permissions
                </span>
                <span className="font-body text-body-md font-bold text-light-on-surface dark:text-dark-on-surface">
                  {isAdmin
                    ? 'Admin & publisher'
                    : user
                      ? 'Standard user'
                      : firebaseConnected
                        ? 'Sign in required'
                        : 'Sign in required'}
                </span>
              </div>
              <div className="flex flex-col gap-xs">
                <span className="font-label text-label-sm text-light-on-surface-muted dark:text-dark-on-surface-muted">
                  Signed-in editor
                </span>
                <span className="font-body text-body-md font-bold text-light-on-surface dark:text-dark-on-surface break-all">
                  {user ? `${user.email || user.uid}` : 'Not signed in'}
                </span>
              </div>
              <div className="flex flex-col gap-xs">
                <span className="font-label text-label-sm text-light-on-surface-muted dark:text-dark-on-surface-muted">
                  Synced content
                </span>
                <span className="font-body text-body-md font-bold text-light-on-surface dark:text-dark-on-surface tabular-nums">
                  {firestoreStoryIds.length} stories · {firestoreEventIds.length} events
                </span>
              </div>
            </div>

            {user && authReady && !isAdmin && (
              <p
                role="status"
                className="p-md rounded border border-light-border dark:border-dark-border bg-light-surface-alt dark:bg-dark-surface-alt font-body text-body-md text-light-on-surface dark:text-dark-on-surface"
              >
                {!user.emailVerified ? (
                  <>
                    The email address for <strong>{user.email}</strong> is not verified. Verify it
                    before publishing news.
                  </>
                ) : (
                  <>
                    You are signed in as <strong>{user.email}</strong>, but this account is not
                    authorized to publish. Ask the primary admin to grant this account publishing
                    access.
                  </>
                )}
              </p>
            )}

            {isBootstrappedAdmin && (
              <div className="flex flex-col gap-sm pt-xs">
                <button
                  type="button"
                  onClick={() => setShowAddEditor((prev) => !prev)}
                  className="self-start inline-flex items-center gap-xs min-h-12 font-label text-label-sm text-light-link dark:text-dark-link hover:underline hc-link"
                >
                  <span className="material-symbols-outlined text-base" aria-hidden="true">
                    person_add
                  </span>
                  <span>
                    {showAddEditor ? 'Hide staff editor form' : 'Authorize another editor'}
                  </span>
                </button>

                {showAddEditor && (
                  <form
                    onSubmit={handleAuthorizeEditor}
                    className="grid grid-cols-1 md:grid-cols-3 gap-sm p-md rounded border border-light-border dark:border-dark-border bg-light-surface-alt dark:bg-dark-surface-alt"
                  >
                    <input
                      type="text"
                      required
                      value={editorUid}
                      onChange={(e) => setEditorUid(e.target.value)}
                      placeholder="Editor account ID"
                      aria-label="Staff editor account ID"
                      className="min-h-12 px-md py-sm rounded border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface font-body text-body-md"
                    />
                    <input
                      type="text"
                      value={editorName}
                      onChange={(e) => setEditorName(e.target.value)}
                      placeholder="Staff member name"
                      aria-label="Staff member name"
                      className="min-h-12 px-md py-sm rounded border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface font-body text-body-md"
                    />
                    <button
                      type="submit"
                      className="min-h-12 px-lg py-sm rounded bg-blue-900 text-paper font-label text-label-lg hover:bg-blue-600"
                    >
                      <span>Grant editor access</span>
                    </button>
                  </form>
                )}
              </div>
            )}

            {firebaseError && (
              <p
                role="alert"
                className="inline-flex items-center gap-xs font-body text-body-md text-light-error dark:text-dark-error"
              >
                <span className="material-symbols-outlined text-lg" aria-hidden="true">
                  error
                </span>
                <span>{firebaseError}</span>
              </p>
            )}

            {firebaseNotice && (
              <p
                role="status"
                className="inline-flex items-center gap-xs font-body text-body-md text-green-700 dark:text-dark-secondary"
              >
                <span className="material-symbols-outlined text-lg" aria-hidden="true">
                  check_circle
                </span>
                <span>{firebaseNotice}</span>
              </p>
            )}
          </section>

          {!isAdmin ? (
            <section
              aria-live="polite"
              className="p-lg md:p-xl rounded-md border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface flex flex-col gap-sm hc-surface"
            >
              <h2 className="font-headline text-headline-md text-light-primary dark:text-dark-primary">
                {authReady ? 'Admin sign-in required' : 'Checking account access'}
              </h2>
              <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                {authReady
                  ? user
                    ? !user.emailVerified
                      ? `The email address for ${user.email || 'this account'} is not verified. Verify it before publishing news.`
                      : `You are signed in as ${user.email || 'a standard account'}. Ask the primary admin to authorize this account to publish news.`
                    : 'Sign in with an authorized email and password to publish news. Published posts appear on the home page and Stories and News section.'
                  : 'Checking your publishing access.'}
              </p>
            </section>
          ) : (
            <>
              {/* Quick Stats */}
          <section
            aria-label="Publishing overview"
            className="grid grid-cols-1 md:grid-cols-3 gap-md md:gap-lg"
          >
            <div className="p-lg rounded-md border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface flex flex-col gap-xs hc-surface">
              <span className="font-label text-label-sm text-light-on-surface-muted dark:text-dark-on-surface-muted">
                Published stories &amp; news
              </span>
              <span className="font-stat text-stat-lg-mobile md:text-stat-lg text-light-primary dark:text-dark-primary tabular-nums">
                {stories.length} live ({publishedThisMonthCount} this month)
              </span>
            </div>
            <div className="p-lg rounded-md border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface flex flex-col gap-xs hc-surface">
              <span className="font-label text-label-sm text-light-on-surface-muted dark:text-dark-on-surface-muted">
                Upcoming events
              </span>
              <span className="font-stat text-stat-lg-mobile md:text-stat-lg text-green-700 dark:text-dark-secondary tabular-nums">
                {events.length} scheduled
              </span>
            </div>
            <div className="p-lg rounded-md border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface flex flex-col gap-xs hc-surface">
              <span className="font-label text-label-sm text-light-on-surface-muted dark:text-dark-on-surface-muted">
                Pending barrier reports
              </span>
              <span className="font-stat text-stat-lg-mobile md:text-stat-lg text-orange-600 dark:text-dark-accent tabular-nums">
                {openBarriers.length} open
              </span>
            </div>
          </section>

          {/* Section Switcher: News & Stories vs Events */}
          <div role="tablist" aria-label="Manage content type" className="flex flex-col md:flex-row flex-wrap gap-sm">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'stories'}
              onClick={() => setActiveTab('stories')}
              className={`w-full md:w-auto inline-flex items-center justify-center md:justify-start gap-xs min-h-12 px-lg py-sm rounded font-label text-label-lg transition-colors duration-state-change ${
                activeTab === 'stories'
                  ? 'bg-blue-900 text-paper'
                  : 'border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-alt'
              }`}
            >
              <span className="material-symbols-outlined text-lg" aria-hidden="true">
                article
              </span>
              <span>Update News &amp; Stories ({stories.length})</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'events'}
              onClick={() => setActiveTab('events')}
              className={`w-full md:w-auto inline-flex items-center justify-center md:justify-start gap-xs min-h-12 px-lg py-sm rounded font-label text-label-lg transition-colors duration-state-change ${
                activeTab === 'events'
                  ? 'bg-blue-900 text-paper'
                  : 'border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-alt'
              }`}
            >
              <span className="material-symbols-outlined text-lg" aria-hidden="true">
                event
              </span>
              <span>Update Events ({events.length})</span>
            </button>
          </div>

          {activeTab === 'stories' ? (
            <>
              {/* Draft / Edit Accessible Post + Pre-Publish Accessibility Checklist */}
              <section id="new-post" className="grid grid-cols-1 lg:grid-cols-12 gap-xl items-start">
                <form
                  onSubmit={handlePublishOrUpdateStory}
                  className="lg:col-span-8 p-lg md:p-xl rounded-md border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface flex flex-col gap-md hc-surface"
                  noValidate
                >
                  <div className="flex flex-wrap items-center justify-between gap-sm">
                    <h2 className="font-headline text-headline-md text-light-primary dark:text-dark-primary">
                      {editingStoryId ? 'Edit published story' : 'Draft a new story or news post'}
                    </h2>
                    {editingStoryId && (
                      <button
                        type="button"
                        onClick={resetStoryForm}
                        className="inline-flex items-center gap-xs min-h-12 font-label text-label-sm text-light-link dark:text-dark-link hover:underline hc-link"
                      >
                        <span>Cancel editing</span>
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-md">
                    <div className="flex flex-col gap-xs">
                      <label
                        htmlFor="post-type"
                        className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
                      >
                        Content type
                      </label>
                      <select
                        id="post-type"
                        value={formatLabel}
                        onChange={(e) => setFormatLabel(e.target.value)}
                        className="w-full min-h-12 px-md py-sm rounded border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface font-body text-body-md"
                      >
                        <option>Story</option>
                        <option>Audio broadcast</option>
                        <option>Video (GSL + Captions)</option>
                        <option>Easy Read Report</option>
                      </select>
                    </div>
                    <div className="flex flex-col gap-xs">
                      <label
                        htmlFor="post-lang"
                        className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
                      >
                        Primary language
                      </label>
                      <select
                        id="post-lang"
                        value={language}
                        onChange={(e) => setLanguage(e.target.value)}
                        className="w-full min-h-12 px-md py-sm rounded border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface font-body text-body-md"
                      >
                        <option>English (Plain language)</option>
                        <option>Twi</option>
                        <option>Ga</option>
                        <option>Ewe</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex flex-col gap-xs">
                    <div className="flex items-center justify-between gap-sm">
                      <label
                        htmlFor="post-title"
                        className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
                      >
                        Headline (sentence case, under 70 characters)
                      </label>
                      <span className="font-body text-label-sm text-light-on-surface-muted dark:text-dark-on-surface-muted tabular-nums shrink-0">
                        {title.length}/70
                      </span>
                    </div>
                    <input
                      ref={titleRef}
                      id="post-title"
                      type="text"
                      required
                      maxLength={120}
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g., Tamale youth launch accessible radio club"
                      className="w-full min-h-12 px-md py-sm rounded border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface font-body text-body-md"
                    />
                  </div>

                  <div className="flex flex-col gap-xs">
                    <label
                      htmlFor="post-alt"
                      className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
                    >
                      Cover image alt text (required)
                    </label>
                    <input
                      id="post-alt"
                      type="text"
                      required
                      maxLength={300}
                      value={altText}
                      onChange={(e) => setAltText(e.target.value)}
                      placeholder="Describe who is in the photo and what they are doing"
                      className="w-full min-h-12 px-md py-sm rounded border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface font-body text-body-md"
                    />
                  </div>

                  <div className="flex flex-col gap-sm">
                    <label
                      htmlFor="post-cover-url"
                      className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
                    >
                      Cover image URL (optional)
                    </label>
                    <input
                      id="post-cover-url"
                      type="url"
                      value={coverImageUrl}
                      disabled={storyBusy}
                      onChange={(event) => {
                        setCoverImageUrl(event.target.value);
                        setCoverImageFile(null);
                        if (coverImageInputRef.current) coverImageInputRef.current.value = '';
                        setCoverPreviewFailed(false);
                        setStoryError(null);
                      }}
                      placeholder="https://example.com/cover-image.jpg"
                      className="w-full min-h-12 px-md py-sm rounded border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface font-body text-body-md"
                    />
                    <label
                      htmlFor="post-cover-file"
                      className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
                    >
                      Or upload a cover image
                    </label>
                    <input
                      ref={coverImageInputRef}
                      id="post-cover-file"
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      disabled={storyBusy}
                      onChange={(event) => {
                        const file = event.currentTarget.files?.[0];
                        if (!file) return;
                        if (!ALLOWED_COVER_IMAGE_TYPES.has(file.type)) {
                          setCoverImageFile(null);
                          setCoverPreviewFailed(false);
                          setStoryError('Choose a JPEG, PNG, or WebP image.');
                          event.currentTarget.value = '';
                          return;
                        }
                        if (file.size > MAX_STORY_COVER_SIZE_BYTES) {
                          setCoverImageFile(null);
                          setCoverPreviewFailed(false);
                          setStoryError('Cover images must be 5 MB or smaller.');
                          event.currentTarget.value = '';
                          return;
                        }
                        setCoverImageFile(file);
                        setCoverPreviewFailed(false);
                        setStoryError(null);
                      }}
                      className="w-full min-h-12 px-md py-sm rounded border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface font-body text-body-md file:mr-md file:min-h-10 file:px-md file:py-xs file:border-0 file:rounded file:bg-blue-900 file:text-white"
                    />
                    <p className="font-body text-body-sm text-light-on-surface-muted dark:text-dark-on-surface-muted">
                      JPEG, PNG, or WebP up to 5 MB. A selected file takes precedence over the URL.
                      If neither is provided, the format’s default cover is used.
                      File uploads happen on publish; drafts save image URLs only.
                    </p>
                    {coverImageFile && (
                      <button
                        type="button"
                        disabled={storyBusy}
                        onClick={() => {
                          setCoverImageFile(null);
                          if (coverImageInputRef.current) coverImageInputRef.current.value = '';
                          setCoverPreviewFailed(false);
                        }}
                        className="self-start min-h-10 font-label text-label-sm text-light-link dark:text-dark-link hover:underline hc-link"
                      >
                        Remove selected file
                      </button>
                    )}
                    {coverPreviewSrc &&
                      (coverPreviewFailed ? (
                        <p
                          role="status"
                          className="font-body text-body-sm text-light-error dark:text-dark-error"
                        >
                          The cover preview could not be loaded. Check the URL or choose another image.
                        </p>
                      ) : (
                        <img
                          key={coverPreviewSrc}
                          src={coverPreviewSrc}
                          alt={altText.trim() || 'Cover image preview'}
                          onError={() => setCoverPreviewFailed(true)}
                          className="w-full max-w-xl aspect-[16/9] object-cover rounded border border-light-border dark:border-dark-border"
                        />
                      ))}
                  </div>

                  <div className="flex flex-col gap-xs">
                    <label
                      htmlFor="post-body"
                      className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
                    >
                      Article body &amp; transcript
                    </label>
                    <textarea
                      id="post-body"
                      rows={5}
                      required
                      value={body}
                      onChange={(e) => setBody(e.target.value)}
                      placeholder="Write short, active sentences. Avoid jargon."
                      className="w-full p-md rounded border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface font-body text-body-md"
                    />
                  </div>

                  {storyError && (
                    <p
                      role="alert"
                      className="inline-flex items-center gap-xs font-body text-body-md text-light-error dark:text-dark-error"
                    >
                      <span className="material-symbols-outlined text-lg" aria-hidden="true">
                        error
                      </span>
                      <span>{storyError}</span>
                    </p>
                  )}

                  {storyStatus && (
                    <div
                      role="status"
                      className="flex flex-wrap items-center justify-between gap-sm font-body text-body-md text-green-700 dark:text-dark-secondary"
                    >
                      <span className="inline-flex items-center gap-xs">
                        <span className="material-symbols-outlined text-lg" aria-hidden="true">
                          check_circle
                        </span>
                        <span>{storyStatus}</span>
                      </span>
                      {lastPublishedId && (
                        <a
                          href={`/?page=story&storyId=${encodeURIComponent(lastPublishedId)}`}
                          onClick={(event) => {
                            if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                            event.preventDefault();
                            navigate('story', { storyId: lastPublishedId });
                          }}
                          className="font-label text-label-sm text-light-link dark:text-dark-link hover:underline hc-link cursor-pointer"
                        >
                          View published story
                        </a>
                      )}
                    </div>
                  )}

                  <div className="flex flex-col md:flex-row flex-wrap gap-md pt-xs">
                    <button
                      type="submit"
                      disabled={storyBusy}
                      className="w-full md:w-auto inline-flex items-center justify-center min-h-12 px-xl py-sm rounded bg-blue-900 text-paper font-label text-label-lg hover:bg-blue-600 transition-colors duration-state-change disabled:opacity-60"
                    >
                      <span>
                        {storyBusy
                          ? 'Saving...'
                          : editingStoryId
                            ? 'Save story changes'
                            : 'Publish post'}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveDraft}
                      disabled={storyBusy}
                      className="w-full md:w-auto inline-flex items-center justify-center min-h-12 px-lg py-sm rounded border-2 border-blue-900 dark:border-dark-primary text-blue-900 dark:text-dark-primary font-label text-label-lg hover:bg-light-surface-alt dark:hover:bg-dark-surface-alt transition-colors duration-state-change disabled:opacity-60"
                    >
                      <span>{storyBusy ? 'Saving...' : 'Save draft'}</span>
                    </button>
                  </div>
                </form>

                {/* Accessibility Gate Checklist & Open Barrier Queue */}
                <aside className="lg:col-span-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 gap-lg">
                  <div className="p-lg rounded-md border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface flex flex-col gap-md hc-surface">
                    <h2 className="font-title text-title-lg text-light-primary dark:text-dark-primary">
                      Accessibility checklist
                    </h2>
                    <p className="font-body text-body-md text-light-on-surface-muted dark:text-dark-on-surface-muted">
                      Every post must pass these checks before going live:
                    </p>
                    <ul className="flex flex-col gap-sm font-body text-body-md">
                      <li
                        className={`flex items-center gap-xs ${
                          checks.hasAlt || (!title && !altText && !body)
                            ? 'text-green-700 dark:text-dark-secondary'
                            : 'text-light-on-surface-muted dark:text-dark-on-surface-muted'
                        }`}
                      >
                        <span className="material-symbols-outlined text-lg shrink-0" aria-hidden="true">
                          {checks.hasAlt || (!title && !altText && !body)
                            ? 'check_circle'
                            : 'radio_button_unchecked'}
                        </span>
                        <span>Descriptive alt text on image</span>
                      </li>
                      <li
                        className={`flex items-center gap-xs ${
                          checks.hasPlainLanguage || (!title && !altText && !body)
                            ? 'text-green-700 dark:text-dark-secondary'
                            : 'text-light-on-surface-muted dark:text-dark-on-surface-muted'
                        }`}
                      >
                        <span className="material-symbols-outlined text-lg shrink-0" aria-hidden="true">
                          {checks.hasPlainLanguage || (!title && !altText && !body)
                            ? 'check_circle'
                            : 'radio_button_unchecked'}
                        </span>
                        <span>Plain-language reading level</span>
                      </li>
                      <li
                        className={`flex items-center gap-xs ${
                          checks.hasBody || (!title && !altText && !body)
                            ? 'text-green-700 dark:text-dark-secondary'
                            : 'text-light-on-surface-muted dark:text-dark-on-surface-muted'
                        }`}
                      >
                        <span className="material-symbols-outlined text-lg shrink-0" aria-hidden="true">
                          {checks.hasBody || (!title && !altText && !body)
                            ? 'check_circle'
                            : 'radio_button_unchecked'}
                        </span>
                        <span>Audio transcript or GSL captions</span>
                      </li>
                      <li
                        className={`flex items-center gap-xs ${
                          checks.hasEasyRead || (!title && !altText && !body)
                            ? 'text-green-700 dark:text-dark-secondary'
                            : 'text-light-on-surface-muted dark:text-dark-on-surface-muted'
                        }`}
                      >
                        <span className="material-symbols-outlined text-lg shrink-0" aria-hidden="true">
                          {checks.hasEasyRead || (!title && !altText && !body)
                            ? 'check_circle'
                            : 'radio_button_unchecked'}
                        </span>
                        <span>Easy Read 3-bullet summary</span>
                      </li>
                    </ul>
                  </div>

                  {drafts.length > 0 && (
                    <div className="p-lg rounded-md border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface flex flex-col gap-sm hc-surface">
                      <h2 className="font-title text-title-lg text-light-primary dark:text-dark-primary">
                        Saved drafts ({drafts.length})
                      </h2>
                      <ul className="flex flex-col gap-sm">
                        {drafts.slice(0, 3).map((d) => (
                          <li key={d.id} className="flex items-center justify-between gap-sm">
                            <span className="font-body text-label-sm text-light-on-surface dark:text-dark-on-surface truncate">
                              {d.title}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleLoadDraft(d)}
                              className="font-label text-label-sm text-light-link dark:text-dark-link hover:underline shrink-0"
                            >
                              Load
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="p-lg rounded-md border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface flex flex-col gap-sm hc-surface">
                    <h2 className="font-title text-title-lg text-light-primary dark:text-dark-primary">
                      Barrier reports queue
                    </h2>
                    {barrierReports.length === 0 ? (
                      <p className="font-body text-body-md text-light-on-surface-muted dark:text-dark-on-surface-muted">
                        No barrier reports logged.
                      </p>
                    ) : (
                      <ul className="flex flex-col gap-md">
                        {barrierReports.slice(0, 4).map((rep) => (
                          <li
                            key={rep.id}
                            className="flex flex-col gap-xs pb-sm border-b border-light-border dark:border-dark-border last:border-b-0 last:pb-0"
                          >
                            <div className="flex items-start justify-between gap-sm">
                              <span className="font-label text-label-sm text-light-primary dark:text-dark-primary">
                                {rep.location}
                              </span>
                              <button
                                type="button"
                                onClick={() => resolveBarrierReport(rep.id)}
                                className={`font-label text-label-sm shrink-0 hover:underline ${
                                  rep.status === 'open'
                                    ? 'text-orange-600 dark:text-dark-accent'
                                    : 'text-green-700 dark:text-dark-secondary'
                                }`}
                              >
                                {rep.status === 'open' ? 'Mark resolved' : 'Resolved'}
                              </button>
                            </div>
                            <p className="font-body text-label-sm text-light-on-surface-muted dark:text-dark-on-surface-muted">
                              {rep.details}
                            </p>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </aside>
              </section>

              {/* Manage Existing Published News & Stories */}
              <section
                aria-label="Published news and stories manager"
                className="p-lg md:p-xl rounded-md border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface flex flex-col gap-md hc-surface"
              >
                <h2 className="font-headline text-headline-md text-light-primary dark:text-dark-primary">
                  Manage published news &amp; stories
                </h2>
                <div className="flex flex-col divide-y divide-light-border dark:divide-dark-border">
                  {stories.map((story) => (
                    <div
                      key={story.id}
                      className="py-md flex flex-col md:flex-row md:items-center justify-between gap-md"
                    >
                      <div className="flex flex-col gap-xs min-w-0">
                        <div className="flex flex-wrap items-center gap-sm">
                          <span className="font-label text-label-sm px-sm py-xs rounded-sm bg-light-surface-alt dark:bg-dark-surface-alt text-light-primary dark:text-dark-primary">
                            {story.formatLabel}
                          </span>
                          <span className="font-body text-label-sm text-light-on-surface-muted dark:text-dark-on-surface-muted tabular-nums">
                            {story.date}
                          </span>
                          {firestoreStoryIds.includes(story.id) && (
                            <span className="font-label text-label-sm text-green-700 dark:text-dark-secondary">
                              Synced
                            </span>
                          )}
                        </div>
                        <h3 className="font-title text-title-lg text-light-primary dark:text-dark-primary">
                          {story.title}
                        </h3>
                      </div>

                      <div className="flex flex-wrap items-center gap-sm shrink-0">
                        <a
                          href={`/?page=story&storyId=${encodeURIComponent(story.id)}`}
                          onClick={(event) => {
                            if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                            event.preventDefault();
                            navigate('story', { storyId: story.id });
                          }}
                          className="inline-flex items-center justify-center min-h-12 px-md py-sm rounded border border-light-border dark:border-dark-border text-light-on-surface dark:text-dark-on-surface font-label text-label-sm hover:bg-light-surface-alt dark:hover:bg-dark-surface-alt cursor-pointer"
                        >
                          <span>View</span>
                        </a>
                        <button
                          type="button"
                          onClick={() => handleStartEditStory(story)}
                          className="inline-flex items-center justify-center min-h-12 px-md py-sm rounded border-2 border-blue-900 dark:border-dark-primary text-blue-900 dark:text-dark-primary font-label text-label-sm hover:bg-light-surface-alt dark:hover:bg-dark-surface-alt"
                        >
                          <span>Edit</span>
                        </button>
                        {confirmDeleteStoryId === story.id ? (
                          <div className="flex items-center gap-xs">
                            <button
                              type="button"
                              onClick={() => handleConfirmDeleteStory(story.id)}
                              className="inline-flex items-center justify-center min-h-12 px-md py-sm rounded bg-light-error text-paper font-label text-label-sm"
                            >
                              <span>Confirm delete</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteStoryId(null)}
                              className="inline-flex items-center justify-center min-h-12 px-md py-sm rounded border border-light-border dark:border-dark-border font-label text-label-sm"
                            >
                              <span>Cancel</span>
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteStoryId(story.id)}
                            className="inline-flex items-center justify-center min-h-12 px-md py-sm rounded border border-light-error text-light-error dark:border-dark-error dark:text-dark-error font-label text-label-sm hover:bg-light-surface-alt"
                          >
                            <span>Delete</span>
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </>
          ) : (
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-xl items-start">
              {/* Create / Edit Event Form */}
              <form
                id="event-editor"
                onSubmit={handleSaveEvent}
                className="lg:col-span-6 p-lg md:p-xl rounded-md border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface flex flex-col gap-md hc-surface"
                noValidate
              >
                <div className="flex flex-wrap items-center justify-between gap-sm">
                  <h2 className="font-headline text-headline-md text-light-primary dark:text-dark-primary">
                    {editingEventId ? 'Edit event' : 'Add a new accessible event'}
                  </h2>
                  {editingEventId && (
                    <button
                      type="button"
                      onClick={resetEventForm}
                      className="inline-flex items-center min-h-12 font-label text-label-sm text-light-link dark:text-dark-link hover:underline hc-link"
                    >
                      <span>Cancel editing</span>
                    </button>
                  )}
                </div>

                <div className="flex flex-col gap-xs">
                  <label
                    htmlFor="ev-edit-title"
                    className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
                  >
                    Event title
                  </label>
                  <input
                    ref={eventTitleRef}
                    id="ev-edit-title"
                    type="text"
                    required
                    maxLength={120}
                    value={eventTitle}
                    onChange={(e) => setEventTitle(e.target.value)}
                    placeholder="e.g., Northern Region Disability Forum"
                    className="w-full min-h-12 px-md py-sm rounded border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface font-body text-body-md"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-md">
                  <div className="flex flex-col gap-xs">
                    <label
                      htmlFor="ev-edit-date"
                      className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
                    >
                      Date &amp; time
                    </label>
                    <input
                      id="ev-edit-date"
                      type="text"
                      required
                      maxLength={60}
                      value={eventDateLabel}
                      onChange={(e) => setEventDateLabel(e.target.value)}
                      placeholder="Dec 22 · 10:00 AM"
                      className="w-full min-h-12 px-md py-sm rounded border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface font-body text-body-md"
                    />
                  </div>
                  <div className="flex flex-col gap-xs">
                    <label
                      htmlFor="ev-edit-format"
                      className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
                    >
                      Venue format
                    </label>
                    <select
                      id="ev-edit-format"
                      value={eventLocationIcon}
                      onChange={(e) =>
                        setEventLocationIcon(
                          e.target.value === 'videocam' ? 'videocam' : 'location_on'
                        )
                      }
                      className="w-full min-h-12 px-md py-sm rounded border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface font-body text-body-md"
                    >
                      <option value="location_on">In-person / Hybrid hall</option>
                      <option value="videocam">Online meeting</option>
                    </select>
                  </div>
                </div>

                <div className="flex flex-col gap-xs">
                  <label
                    htmlFor="ev-edit-location"
                    className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
                  >
                    Location or platform
                  </label>
                  <input
                    id="ev-edit-location"
                    type="text"
                    required
                    maxLength={160}
                    value={eventLocation}
                    onChange={(e) => setEventLocation(e.target.value)}
                    placeholder="e.g., Tamale Cultural Centre, Ground Hall"
                    className="w-full min-h-12 px-md py-sm rounded border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface font-body text-body-md"
                  />
                </div>

                <div className="flex flex-col gap-xs">
                  <label
                    htmlFor="ev-edit-access"
                    className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
                  >
                    Accessibility provisions
                  </label>
                  <textarea
                    id="ev-edit-access"
                    rows={3}
                    required
                    maxLength={320}
                    value={eventAccessInfo}
                    onChange={(e) => setEventAccessInfo(e.target.value)}
                    placeholder="Access info: Step-free entrance, Ghana Sign Language, live captions, and Easy Read handouts."
                    className="w-full p-md rounded border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface font-body text-body-md"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-md">
                  <div className="flex flex-col gap-xs">
                    <label
                      htmlFor="ev-edit-cta"
                      className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
                    >
                      Button label
                    </label>
                    <input
                      id="ev-edit-cta"
                      type="text"
                      maxLength={60}
                      value={eventCtaLabel}
                      onChange={(e) => setEventCtaLabel(e.target.value)}
                      placeholder="Register to attend"
                      className="w-full min-h-12 px-md py-sm rounded border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface font-body text-body-md"
                    />
                  </div>
                  <div className="flex flex-col gap-xs">
                    <label
                      htmlFor="ev-edit-variant"
                      className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
                    >
                      Button style
                    </label>
                    <select
                      id="ev-edit-variant"
                      value={eventCtaVariant}
                      onChange={(e) =>
                        setEventCtaVariant(
                          e.target.value === 'primary' ? 'primary' : 'outline'
                        )
                      }
                      className="w-full min-h-12 px-md py-sm rounded border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface font-body text-body-md"
                    >
                      <option value="primary">Primary solid blue</option>
                      <option value="outline">Outline blue</option>
                    </select>
                  </div>
                </div>

                {eventError && (
                  <p
                    role="alert"
                    className="inline-flex items-center gap-xs font-body text-body-md text-light-error dark:text-dark-error"
                  >
                    <span className="material-symbols-outlined text-lg" aria-hidden="true">
                      error
                    </span>
                    <span>{eventError}</span>
                  </p>
                )}

                {eventStatus && (
                  <p
                    role="status"
                    className="inline-flex items-center gap-xs font-body text-body-md text-green-700 dark:text-dark-secondary"
                  >
                    <span className="material-symbols-outlined text-lg" aria-hidden="true">
                      check_circle
                    </span>
                    <span>{eventStatus}</span>
                  </p>
                )}

                <button
                  type="submit"
                  disabled={eventBusy}
                  className="w-full md:w-auto md:self-start inline-flex items-center justify-center min-h-12 px-xl py-sm rounded bg-blue-900 text-paper font-label text-label-lg hover:bg-blue-600 transition-colors duration-state-change disabled:opacity-60"
                >
                  <span>
                    {eventBusy
                      ? 'Saving...'
                      : editingEventId
                        ? 'Save event changes'
                        : 'Publish event'}
                  </span>
                </button>
              </form>

              {/* Manage Existing Events List */}
              <div className="lg:col-span-6 p-lg md:p-xl rounded-md border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface flex flex-col gap-md hc-surface">
                <div className="flex flex-wrap items-center justify-between gap-sm">
                  <h2 className="font-headline text-headline-md text-light-primary dark:text-dark-primary">
                    Published upcoming events
                  </h2>
                  <a
                    href="/?page=events"
                    onClick={(e) => {
                      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                      e.preventDefault();
                      navigate('events');
                    }}
                    className="inline-flex items-center gap-xs min-h-12 font-label text-label-sm text-light-link dark:text-dark-link hover:underline hc-link cursor-pointer"
                  >
                    View calendar
                  </a>
                </div>

                {events.length === 0 ? (
                  <p className="font-body text-body-md text-light-on-surface-muted dark:text-dark-on-surface-muted">
                    No events scheduled yet. Use the form to publish one.
                  </p>
                ) : (
                  <div className="flex flex-col divide-y divide-light-border dark:divide-dark-border">
                    {events.map((ev) => (
                      <div key={ev.id} className="py-md flex flex-col gap-sm">
                        <div className="flex flex-wrap items-center justify-between gap-sm">
                          <span className="font-label text-label-sm text-light-primary dark:text-dark-primary tabular-nums">
                            {ev.dateLabel}
                          </span>
                          {firestoreEventIds.includes(ev.id) && (
                            <span className="font-label text-label-sm text-green-700 dark:text-dark-secondary">
                              Synced
                            </span>
                          )}
                        </div>
                        <h3 className="font-title text-title-lg text-light-primary dark:text-dark-primary">
                          {ev.title}
                        </h3>
                        <p className="font-body text-body-md text-light-on-surface-muted dark:text-dark-on-surface-muted">
                          {ev.location}
                        </p>
                        <div className="flex flex-wrap items-center gap-sm pt-xs">
                          <button
                            type="button"
                            onClick={() => handleStartEditEvent(ev)}
                            className="inline-flex items-center justify-center min-h-12 px-md py-sm rounded border-2 border-blue-900 dark:border-dark-primary text-blue-900 dark:text-dark-primary font-label text-label-sm hover:bg-light-surface-alt dark:hover:bg-dark-surface-alt"
                          >
                            <span>Edit</span>
                          </button>
                          {confirmDeleteEventId === ev.id ? (
                            <div className="flex items-center gap-xs">
                              <button
                                type="button"
                                onClick={() => handleConfirmDeleteEvent(ev.id)}
                                className="inline-flex items-center justify-center min-h-12 px-md py-sm rounded bg-light-error text-paper font-label text-label-sm"
                              >
                                <span>Confirm delete</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteEventId(null)}
                                className="inline-flex items-center justify-center min-h-12 px-md py-sm rounded border border-light-border dark:border-dark-border font-label text-label-sm"
                              >
                                <span>Cancel</span>
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteEventId(ev.id)}
                              className="inline-flex items-center justify-center min-h-12 px-md py-sm rounded border border-light-error text-light-error dark:border-dark-error dark:text-dark-error font-label text-label-sm hover:bg-light-surface-alt"
                            >
                              <span>Delete</span>
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>
          )}
            </>
          )}
        </div>
      </main>
    </div>
  );
}
