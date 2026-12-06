const assert = require('node:assert/strict');
const test = require('node:test');
const { parseDonationInput, parseDonationReference } = require('../lib/validation.js');

test('accepts a supported amount and normalizes donor email', () => {
  assert.deepEqual(parseDonationInput({ amountGhs: 150, email: '  DONOR@Example.com ' }), {
    amountGhs: 150,
    email: 'donor@example.com',
  });
});

test('rejects unsupported amounts and malformed email addresses', () => {
  assert.equal(parseDonationInput({ amountGhs: 151, email: 'donor@example.com' }), null);
  assert.equal(parseDonationInput({ amountGhs: 50, email: 'not-an-email' }), null);
});

test('accepts only references generated for DAM donation transactions', () => {
  assert.equal(parseDonationReference(`dam_${'a'.repeat(32)}`), `dam_${'a'.repeat(32)}`);
  assert.equal(parseDonationReference('customer-supplied-reference'), null);
});
