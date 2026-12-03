import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatPlayerRankBonuses,
  normalizePlayerProfile,
  validatePlayerRankInput,
} from './playerProfile';

test('validatePlayerRankInput enforces integer range 1..1100', () => {
  assert.deepEqual(validatePlayerRankInput('438'), { valid: true, value: 438, error: null });
  assert.deepEqual(validatePlayerRankInput('1'), { valid: true, value: 1, error: null });
  assert.deepEqual(validatePlayerRankInput('1100'), { valid: true, value: 1100, error: null });

  assert.equal(validatePlayerRankInput('').valid, false);
  assert.equal(validatePlayerRankInput('0').valid, false);
  assert.equal(validatePlayerRankInput('1101').valid, false);
  assert.equal(validatePlayerRankInput('438.5').valid, false);
  assert.equal(validatePlayerRankInput('abc').valid, false);
});

test('formatPlayerRankBonuses returns exact Master Rank bonuses', () => {
  assert.deepEqual(formatPlayerRankBonuses(1), []);

  const r438 = formatPlayerRankBonuses(438);
  assert.ok(r438.some((i) => i.label === 'ATK' && i.value === '+349,881'));
  assert.ok(r438.some((i) => i.label === 'HP' && i.value === '+3,122,029'));
  assert.ok(r438.some((i) => i.label === 'HP %' && i.value === '+40%'));
  assert.ok(r438.some((i) => i.label === 'Party Slots' && i.value === '+47'));
});

test('normalizePlayerProfile safely migrates partial storage objects with extended fields', () => {
  const migrated = normalizePlayerProfile({
    userName: 'Katia',
    rank: 438,
    playerId: '100234891',
    comment: 'Cordie LR+5 main',
    guild: 'New Star',
    birthday: '08/12',
    isConfigured: true,
  });
  assert.equal(migrated.userName, 'Katia');
  assert.equal(migrated.rank, 438);
  assert.equal(migrated.comment, 'Cordie LR+5 main');
  assert.equal(migrated.guild, 'New Star');
  assert.equal(migrated.birthday, '08/12');
  assert.equal(migrated.vipLabel, 'VIP?');
});
