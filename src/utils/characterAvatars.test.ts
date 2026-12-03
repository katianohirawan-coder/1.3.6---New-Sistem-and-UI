import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { CHARACTERS } from '../engine/memento';
import {
  BUNDLED_AVATAR_IDS,
  getCharacterAvatarLocalSrc,
  getCharacterAvatarRemoteUrl,
  getCharacterInitials,
  getCharacterSpriteFilename,
  hasBundledAvatar,
} from './characterAvatars';

test('getCharacterSpriteFilename pads character IDs cleanly to 6 digits', () => {
  assert.equal(getCharacterSpriteFilename(1), 'CHR_000001_00_s.png');
  assert.equal(getCharacterSpriteFilename(51), 'CHR_000051_00_s.png');
  assert.equal(getCharacterSpriteFilename(157), 'CHR_000157_00_s.png');
  assert.equal(getCharacterSpriteFilename(158), 'CHR_000158_00_s.png');
});

test('bundled character avatars exist on disk for all mapped characters', () => {
  assert.ok(BUNDLED_AVATAR_IDS.length >= 138);
  for (const id of BUNDLED_AVATAR_IDS) {
    assert.equal(hasBundledAvatar(id), true);
    const localPath = getCharacterAvatarLocalSrc(id);
    assert.ok(localPath);
    const absPath = path.join(process.cwd(), 'public', localPath);
    assert.equal(fs.existsSync(absPath), true, `Missing bundled avatar: ${absPath}`);
  }
});

test('unbundled newest character gracefully returns null localSrc and safe initials fallback', () => {
  const tillieWinter = CHARACTERS.find((c) => c.id === 158);
  assert.ok(tillieWinter);
  assert.equal(getCharacterAvatarLocalSrc(158), null);
  assert.equal(
    getCharacterAvatarRemoteUrl(158),
    'https://raw.githubusercontent.com/ScobraCK/MementoMori-data/main/Assets/Characters/Sprites/CHR_000158_00_s.png'
  );
  assert.equal(getCharacterInitials(tillieWinter), 'TW');
});
