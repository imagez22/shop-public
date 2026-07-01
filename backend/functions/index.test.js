const test = require('node:test');
const assert = require('node:assert/strict');

const {
  normalizePaystackAmount,
  normalizeCurrency,
  buildPaystackInitializePayload,
} = require('./index.js');

test('normalizePaystackAmount converts a decimal amount to pesewas', () => {
  assert.equal(normalizePaystackAmount(12.5), 1250);
  assert.equal(normalizePaystackAmount('12.5'), 1250);
});

test('normalizePaystackAmount rejects non-positive values', () => {
  assert.throws(() => normalizePaystackAmount(0), /positive amount/i);
  assert.throws(() => normalizePaystackAmount(-5), /positive amount/i);
});

test('normalizeCurrency defaults to GHS and uppercases values', () => {
  assert.equal(normalizeCurrency('ghs'), 'GHS');
  assert.equal(normalizeCurrency('usd'), 'USD');
  assert.equal(normalizeCurrency(undefined), 'GHS');
});

test('buildPaystackInitializePayload includes the callback URL only when present', () => {
  const payload = buildPaystackInitializePayload({
    email: 'customer@example.com',
    amount: '12.5',
    currency: 'ghs',
    callbackUrl: 'https://example.com/callback',
  });

  assert.deepEqual(payload, {
    email: 'customer@example.com',
    amount: 1250,
    currency: 'GHS',
    callback_url: 'https://example.com/callback',
  });
});

test('buildPaystackInitializePayload adds popup metadata and channels when requested', () => {
  const payload = buildPaystackInitializePayload({
    email: 'customer@example.com',
    amount: '12.5',
    currency: 'ghs',
    displayMode: 'popup',
    channels: ['card', 'bank'],
    metadata: { orderId: 'order-123' },
  });

  assert.deepEqual(payload, {
    email: 'customer@example.com',
    amount: 1250,
    currency: 'GHS',
    metadata: {
      orderId: 'order-123',
      payment_mode: 'popup',
      display_mode: 'popup',
    },
    channels: ['card', 'bank'],
  });
});
