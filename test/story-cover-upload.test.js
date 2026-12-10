import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';

let server;
let baseUrl;
let app;
let detectCoverImage;
let isBootstrappedAdmin;

before(async () => {
  process.env.START_SERVER = '0';
  ({ app, detectCoverImage, isBootstrappedAdmin } = await import('../server.js'));
  server = app.listen(0);
  await new Promise((resolve, reject) => {
    server.once('listening', resolve);
    server.once('error', reject);
  });
  const address = server.address();
  assert.ok(address && typeof address === 'object');
  baseUrl = `http://127.0.0.1:${address.port}`;
});

after(async () => {
  if (!server) return;
  const closed = new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
  server.closeAllConnections();
  await closed;
});

test('recognizes bootstrapped admins using the configured identity rules', () => {
  assert.equal(isBootstrappedAdmin({ email: 'agyeikendrick9@gmail.com', uid: 'any-uid' }), true);
  assert.equal(
    isBootstrappedAdmin({
      email: 'ephraimoraccatetteh@gmail.com',
      uid: 'F1IjYBAu04To8SpokmEWxau9kje2',
    }),
    true
  );
  assert.equal(
    isBootstrappedAdmin({
      email: 'ephraimoraccatetteh@gmail.com',
      uid: 'different-uid',
    }),
    false
  );
  assert.equal(isBootstrappedAdmin({ email: 'other@example.com', uid: 'any-uid' }), false);
});

test('detects supported cover image formats from their file signatures', () => {
  assert.deepEqual(
    detectCoverImage(Buffer.from([0xff, 0xd8, 0xff, 0x00])),
    { extension: 'jpg', contentType: 'image/jpeg' }
  );
  assert.deepEqual(
    detectCoverImage(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])),
    { extension: 'png', contentType: 'image/png' }
  );
  assert.deepEqual(
    detectCoverImage(Buffer.from('RIFF0000WEBP')),
    { extension: 'webp', contentType: 'image/webp' }
  );
  assert.equal(detectCoverImage(Buffer.from('not an image')), null);
});

test('rejects uploads without a Firebase bearer token', async () => {
  const response = await fetch(`${baseUrl}/api/story-covers`, { method: 'POST' });
  assert.equal(response.status, 401);
  assert.match((await response.json()).error, /signing in/i);
});

test('rejects malformed Firebase ID tokens', async () => {
  const response = await fetch(`${baseUrl}/api/story-covers`, {
    method: 'POST',
    headers: { Authorization: 'Bearer invalid-token' },
  });
  assert.equal(response.status, 401);
});

test('allows same-origin upload preflight and rejects an unconfigured origin', async () => {
  const allowedResponse = await fetch(`${baseUrl}/api/story-covers`, {
    method: 'OPTIONS',
    headers: {
      Origin: baseUrl,
      'Access-Control-Request-Method': 'POST',
    },
  });
  assert.equal(allowedResponse.status, 204);
  assert.equal(allowedResponse.headers.get('access-control-allow-origin'), baseUrl);

  const rejectedResponse = await fetch(`${baseUrl}/api/story-covers`, {
    method: 'OPTIONS',
    headers: {
      Origin: 'https://unauthorized.example',
      'Access-Control-Request-Method': 'POST',
    },
  });
  assert.equal(rejectedResponse.status, 403);
});
