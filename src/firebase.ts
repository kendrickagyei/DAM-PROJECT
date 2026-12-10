import { initializeApp } from 'firebase/app';
import { getAnalytics, isSupported } from 'firebase/analytics';
import {
  getAuth,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from 'firebase/auth';
import {
  doc,
  getDocFromServer,
  getFirestore,
} from 'firebase/firestore';
import { getFunctions } from 'firebase/functions';
import firebaseConfig from '../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const functions = getFunctions(app, 'us-central1');

export const MAX_STORY_COVER_SIZE_BYTES = 5 * 1024 * 1024;
const STORY_COVER_CONTENT_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const STORY_UPLOAD_API_BASE_URL =
  import.meta.env.VITE_STORY_UPLOAD_API_URL?.replace(/\/+$/, '') ?? '';

export interface UploadedStoryCover {
  downloadUrl: string;
  storagePath: string;
}

function isUploadedStoryCover(value: unknown): value is UploadedStoryCover {
  return (
    typeof value === 'object' &&
    value !== null &&
    'downloadUrl' in value &&
    typeof value.downloadUrl === 'string' &&
    'storagePath' in value &&
    typeof value.storagePath === 'string'
  );
}

async function getStoryUploadError(response: Response): Promise<Error> {
  let message = 'Could not save the cover image to Hostinger. Please try again.';
  try {
    const body: unknown = await response.json();
    if (
      typeof body === 'object' &&
      body !== null &&
      'error' in body &&
      typeof body.error === 'string'
    ) {
      message = body.error;
    }
  } catch {
    // Keep the user-facing fallback when the upload service returns no JSON response.
  }
  return new Error(message);
}

async function getStoryUploadToken(): Promise<string> {
  if (!auth.currentUser) {
    throw new Error('Cover image upload requires signing in again.');
  }
  return auth.currentUser.getIdToken();
}

async function requestStoryUploadApi(url: string, init: RequestInit): Promise<Response> {
  try {
    return await fetch(url, init);
  } catch {
    throw new Error(
      'Could not connect to the Hostinger upload service. Check its URL and try again.'
    );
  }
}

export async function uploadStoryCover(file: File): Promise<UploadedStoryCover> {
  if (!STORY_COVER_CONTENT_TYPES.has(file.type)) {
    throw new Error('Choose a JPEG, PNG, or WebP image.');
  }
  if (file.size > MAX_STORY_COVER_SIZE_BYTES) {
    throw new Error('Cover images must be 5 MB or smaller.');
  }

  const formData = new FormData();
  formData.append('cover', file);
  const response = await requestStoryUploadApi(
    `${STORY_UPLOAD_API_BASE_URL}/api/story-covers`,
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${await getStoryUploadToken()}` },
      body: formData,
    }
  );
  if (!response.ok) throw await getStoryUploadError(response);

  const uploadedCover: unknown = await response.json();
  if (!isUploadedStoryCover(uploadedCover)) {
    throw new Error('Hostinger returned an invalid cover image response.');
  }
  return uploadedCover;
}

export async function deleteStoryCover(filename: string): Promise<void> {
  const response = await requestStoryUploadApi(
    `${STORY_UPLOAD_API_BASE_URL}/api/story-covers/${encodeURIComponent(filename)}`,
    {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${await getStoryUploadToken()}` },
    }
  );
  if (!response.ok) throw await getStoryUploadError(response);
}

void isSupported()
  .then((supported) => {
    if (supported) getAnalytics(app);
  })
  .catch((error: unknown) => {
    console.error('Firebase Analytics initialization failed:', error);
  });

export const firebaseConnectionInfo = {
  projectId: firebaseConfig.projectId,
  databaseId: firebaseConfig.firestoreDatabaseId,
  authDomain: firebaseConfig.authDomain,
};

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
      return false;
    }
    return true;
  }
}

export async function signInWithEmailPassword(
  email: string,
  password: string
): Promise<User> {
  const result = await signInWithEmailAndPassword(auth, email, password);
  return result.user;
}

export async function signOutFirebase(): Promise<void> {
  await signOut(auth);
}
