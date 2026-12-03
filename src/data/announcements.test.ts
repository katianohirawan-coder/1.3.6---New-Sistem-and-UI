import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ANNOUNCEMENTS,
  LATEST_APP_VERSION,
  formatLobbyBp,
  formatRankNumber,
} from './announcements';

test('announcements include version 1.4 as latest release with change entries', () => {
  assert.equal(LATEST_APP_VERSION, '1.4');
  assert.ok(ANNOUNCEMENTS.length >= 4);
  assert.equal(ANNOUNCEMENTS[0].version, '1.4');
  assert.equal(ANNOUNCEMENTS[0].isLatest, true);
  assert.ok(ANNOUNCEMENTS[0].changes.length >= 3);
});

test('formatRankNumber zero-pads ranks below 1000 to 3 digits and preserves 1000+', () => {
  assert.equal(formatRankNumber(1), '001');
  assert.equal(formatRankNumber(42), '042');
  assert.equal(formatRankNumber(438), '438');
  assert.equal(formatRankNumber(1100), '1100');
  assert.equal(formatRankNumber(0), '001');
});

test('formatLobbyBp formats integer battle power with commas safely', () => {
  assert.equal(formatLobbyBp(0), '0');
  assert.equal(formatLobbyBp(24790425.8), '24,790,425');
  assert.equal(formatLobbyBp(-50), '0');
});
