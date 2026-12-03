import bundledAvatarIdsRaw from '../data/bundledAvatarIds.json';
import { CharacterEntry } from '../engine/memento';

export const SCOBRA_SPRITES_BASE_URL =
  'https://raw.githubusercontent.com/ScobraCK/MementoMori-data/main/Assets/Characters/Sprites';
export const ALL_AVATAR_REPO_URL =
  'https://github.com/katianohirawan-coder/ALL-AVATAR';

export const BUNDLED_AVATAR_IDS: readonly number[] = bundledAvatarIdsRaw as number[];
const BUNDLED_AVATAR_SET = new Set<number>(BUNDLED_AVATAR_IDS);

/**
 * Formats official ScobraCK portrait sprite filename from numeric character ID.
 * Example: id=1 -> CHR_000001_00_s.png
 */
export function getCharacterSpriteFilename(charId: number): string {
  const safeId = Math.max(1, Math.floor(charId));
  return `CHR_${String(safeId).padStart(6, '0')}_00_s.png`;
}

export function hasBundledAvatar(charId: number): boolean {
  return BUNDLED_AVATAR_SET.has(charId);
}

/**
 * Returns local static asset path for bundled portraits, or null if not yet bundled.
 */
export function getCharacterAvatarLocalSrc(charId: number): string | null {
  if (!hasBundledAvatar(charId)) return null;
  return `/assets/avatars/${getCharacterSpriteFilename(charId)}`;
}

/**
 * Upstream ScobraCK raw sprite URL for documentation / external verification.
 */
export function getCharacterAvatarRemoteUrl(charId: number): string {
  return `${SCOBRA_SPRITES_BASE_URL}/${getCharacterSpriteFilename(charId)}`;
}

export function getCharacterInitials(char: Pick<CharacterEntry, 'nameEn'>): string {
  const words = char.nameEn
    .replace(/[()]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return '?';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}
