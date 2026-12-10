import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import express from 'express';
import multer from 'multer';
import { getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

const app = express();
const projectDir = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.join(projectDir, 'dist');
const uploadDir = path.resolve(process.env.UPLOAD_DIR || path.join(projectDir, 'uploads'));
const storyCoverDir = path.join(uploadDir, 'story-covers');
const firebaseConfig = JSON.parse(
  readFileSync(path.join(projectDir, 'firebase-applet-config.json'), 'utf8')
);
const maxStoryCoverSizeBytes = 5 * 1024 * 1024;
const allowedOrigins = new Set(
  (process.env.APP_ORIGINS || '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean)
);

app.set('trust proxy', 1);

function getFirebaseApp() {
  const existingApp = getApps().find((candidate) => candidate.name === '[DEFAULT]');
  if (existingApp) return existingApp;

  return initializeApp({ projectId: firebaseConfig.projectId });
}

function isBootstrappedAdmin(user) {
  return (
    user.email === 'agyeikendrick9@gmail.com' ||
    (user.uid === 'F1IjYBAu04To8SpokmEWxau9kje2' &&
      user.email === 'ephraimoraccatetteh@gmail.com')
  );
}

function allowConfiguredOrigin(req, res, next) {
  const origin = req.get('origin');
  if (!origin) return next();

  let parsedOrigin;
  try {
    parsedOrigin = new URL(origin);
  } catch {
    return res.status(403).json({ error: 'This site is not allowed to upload images.' });
  }

  const isSameHost = parsedOrigin.host.toLowerCase() === req.get('host')?.toLowerCase();
  if (!isSameHost && !allowedOrigins.has(parsedOrigin.origin)) {
    return res.status(403).json({ error: 'This site is not allowed to upload images.' });
  }

  res.setHeader('Access-Control-Allow-Origin', parsedOrigin.origin);
  res.setHeader('Access-Control-Allow-Methods', 'POST, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type');
  res.setHeader('Vary', 'Origin');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  return next();
}

async function requireEditorialAccess(req, res, next) {
  const authorization = req.get('authorization') || '';
  const tokenMatch = authorization.match(/^Bearer (.+)$/i);
  if (!tokenMatch) {
    return res.status(401).json({ error: 'Cover image upload requires signing in again.' });
  }

  let firebaseApp;
  try {
    firebaseApp = getFirebaseApp();
  } catch (error) {
    console.error('Hostinger cover upload authentication is not configured:', error);
    return res.status(503).json({
      error: 'Hostinger cover uploads are not configured. Contact the site administrator.',
    });
  }

  let decodedToken;
  try {
    decodedToken = await getAuth(firebaseApp).verifyIdToken(tokenMatch[1]);
  } catch {
    return res.status(401).json({ error: 'Cover image upload requires signing in again.' });
  }

  if (isBootstrappedAdmin(decodedToken)) return next();
  if (decodedToken.email_verified !== true) {
    return res.status(403).json({
      error: 'Cover image uploads are restricted to authorized DAM editors.',
    });
  }

  try {
    const adminDocumentUrl = new URL(
      `https://firestore.googleapis.com/v1/projects/${firebaseConfig.projectId}` +
        `/databases/${firebaseConfig.firestoreDatabaseId}/documents/admins/${encodeURIComponent(decodedToken.uid)}`
    );
    adminDocumentUrl.searchParams.set('key', firebaseConfig.apiKey);
    const response = await fetch(adminDocumentUrl, {
      headers: { Authorization: `Bearer ${tokenMatch[1]}` },
    });
    if (response.status === 403 || response.status === 404) {
      return res.status(403).json({
        error: 'Cover image uploads are restricted to authorized DAM editors.',
      });
    }
    if (!response.ok) {
      throw new Error(`Firestore admin record lookup failed with HTTP ${response.status}.`);
    }
    return next();
  } catch (error) {
    console.error('Could not check editorial access for a cover upload:', error);
    return res.status(503).json({
      error: 'Editorial access could not be checked. Please try again later.',
    });
  }
}

const acceptCoverFile = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: maxStoryCoverSizeBytes, files: 1 },
  fileFilter: (_req, file, callback) => {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype)) {
      callback(new Error('unsupported-cover-type'));
      return;
    }
    callback(null, true);
  },
});

function detectCoverImage(buffer) {
  if (
    buffer.length >= 3 &&
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff
  ) {
    return { extension: 'jpg', contentType: 'image/jpeg' };
  }
  if (
    buffer.length >= 8 &&
    buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
  ) {
    return { extension: 'png', contentType: 'image/png' };
  }
  if (
    buffer.length >= 12 &&
    buffer.toString('ascii', 0, 4) === 'RIFF' &&
    buffer.toString('ascii', 8, 12) === 'WEBP'
  ) {
    return { extension: 'webp', contentType: 'image/webp' };
  }
  return null;
}

function getPublicBaseUrl(req) {
  const configuredUrl = process.env.PUBLIC_BASE_URL;
  const publicUrl = configuredUrl
    ? new URL(configuredUrl)
    : new URL(`${req.protocol}://${req.get('host')}`);

  if (
    publicUrl.protocol !== 'https:' &&
    publicUrl.hostname !== 'localhost' &&
    publicUrl.hostname !== '127.0.0.1'
  ) {
    throw new Error('PUBLIC_BASE_URL must use HTTPS.');
  }
  return publicUrl;
}

app.use('/api', allowConfiguredOrigin);

app.post('/api/story-covers', requireEditorialAccess, acceptCoverFile.single('cover'), async (req, res) => {
  const uploadedFile = req.file;
  if (!uploadedFile) {
    return res.status(400).json({ error: 'Choose a JPEG, PNG, or WebP cover image.' });
  }

  const detectedImage = detectCoverImage(uploadedFile.buffer);
  if (!detectedImage || detectedImage.contentType !== uploadedFile.mimetype) {
    return res.status(400).json({
      error: 'The selected file is not a valid JPEG, PNG, or WebP image.',
    });
  }

  const filename = `${randomUUID()}.${detectedImage.extension}`;
  try {
    await mkdir(storyCoverDir, { recursive: true });
    await writeFile(path.join(storyCoverDir, filename), uploadedFile.buffer, { flag: 'wx' });
    const downloadUrl = new URL(
      `/uploads/story-covers/${filename}`,
      getPublicBaseUrl(req)
    ).toString();
    return res.status(201).json({ downloadUrl, storagePath: filename });
  } catch (error) {
    try {
      await unlink(path.join(storyCoverDir, filename));
    } catch (cleanupError) {
      if (cleanupError.code !== 'ENOENT') {
        console.error('Could not clean up an incomplete Hostinger cover upload:', cleanupError);
      }
    }
    console.error('Could not save a cover image to Hostinger storage:', error);
    return res.status(500).json({
      error: 'Could not save the cover image to Hostinger. Please try again.',
    });
  }
});

app.delete('/api/story-covers/:filename', requireEditorialAccess, async (req, res) => {
  const { filename } = req.params;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp)$/.test(filename)) {
    return res.status(400).json({ error: 'The cover image reference is invalid.' });
  }

  try {
    await unlink(path.join(storyCoverDir, filename));
    return res.sendStatus(204);
  } catch (error) {
    if (error.code === 'ENOENT') return res.sendStatus(204);
    console.error('Could not remove an unused Hostinger cover image:', error);
    return res.status(500).json({
      error: 'Could not remove the unused cover image from Hostinger.',
    });
  }
});

app.use('/uploads', express.static(uploadDir, {
  maxAge: '1y',
  immutable: true,
  setHeaders: (res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
  },
}));

app.use(express.static(distDir));
app.get('*', (_req, res) => {
  res.sendFile(path.join(distDir, 'index.html'));
});

app.use((error, _req, res, _next) => {
  if (error instanceof multer.MulterError && error.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({ error: 'Cover images must be 5 MB or smaller.' });
  }
  if (error.message === 'unsupported-cover-type') {
    return res.status(400).json({ error: 'Choose a JPEG, PNG, or WebP cover image.' });
  }
  console.error('Unhandled Hostinger server error:', error);
  return res.status(500).json({ error: 'The Hostinger upload service encountered an error.' });
});

const port = process.env.PORT || 3000;
export { app, detectCoverImage, isBootstrappedAdmin };

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  app.listen(port, () => {
    console.log(`Server listening on port ${port}`);
  });
}
