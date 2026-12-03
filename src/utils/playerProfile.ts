import { MAX_PLAYER_RANK, getPlayerRankBonus } from '../engine/memento';

export interface PlayerProfile {
  userName: string;
  rank: number;
  playerId: string;
  comment: string;
  guild: string;
  birthday: string;
  vipLabel: string;
  publisher: string;
  showcaseCharId: number | null;
  isConfigured: boolean;
}

export const PLAYER_PROFILE_STORAGE_KEY = 'new_star_player_profile_v1';

export const DEFAULT_PLAYER_PROFILE: PlayerProfile = {
  userName: 'Player',
  rank: 1,
  playerId: '',
  comment: '',
  guild: '',
  birthday: '',
  vipLabel: 'VIP?',
  publisher: 'New Star · MementoMori',
  showcaseCharId: null,
  isConfigured: false,
};

export function normalizePlayerProfile(raw: Partial<PlayerProfile> | null | undefined): PlayerProfile {
  if (!raw || typeof raw !== 'object') return DEFAULT_PLAYER_PROFILE;
  const rankNum = Number(raw.rank);
  const validRank =
    Number.isInteger(rankNum) && rankNum >= 1 && rankNum <= MAX_PLAYER_RANK ? rankNum : 1;
  const showcaseNum = Number(raw.showcaseCharId);
  return {
    userName:
      typeof raw.userName === 'string' && raw.userName.trim() ? raw.userName : DEFAULT_PLAYER_PROFILE.userName,
    rank: validRank,
    playerId: typeof raw.playerId === 'string' ? raw.playerId : '',
    comment: typeof raw.comment === 'string' ? raw.comment : '',
    guild: typeof raw.guild === 'string' ? raw.guild : '',
    birthday: typeof raw.birthday === 'string' ? raw.birthday : '',
    vipLabel:
      typeof raw.vipLabel === 'string' && raw.vipLabel.trim()
        ? raw.vipLabel
        : DEFAULT_PLAYER_PROFILE.vipLabel,
    publisher:
      typeof raw.publisher === 'string' && raw.publisher.trim()
        ? raw.publisher
        : DEFAULT_PLAYER_PROFILE.publisher,
    showcaseCharId: Number.isInteger(showcaseNum) && showcaseNum > 0 ? showcaseNum : null,
    isConfigured: Boolean(raw.isConfigured),
  };
}

export interface RankValidationResult {
  valid: boolean;
  value: number;
  error: string | null;
}

export function validatePlayerRankInput(raw: string): RankValidationResult {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { valid: false, value: 0, error: 'Rank wajib diisi (1–1100).' };
  }
  if (!/^\d+$/.test(trimmed)) {
    return { valid: false, value: 0, error: 'Rank harus berupa angka bulat 1–1100.' };
  }
  const parsed = Number(trimmed);
  if (!Number.isInteger(parsed) || parsed < 1 || parsed > MAX_PLAYER_RANK) {
    return {
      valid: false,
      value: parsed,
      error: `Rank harus berada di rentang 1–${MAX_PLAYER_RANK}.`,
    };
  }
  return { valid: true, value: parsed, error: null };
}

export interface RankBonusItem {
  label: string;
  value: string;
}

export function formatPlayerRankBonuses(rank: number): RankBonusItem[] {
  const safeRank = Math.max(1, Math.min(MAX_PLAYER_RANK, Math.floor(rank || 1)));
  const b = getPlayerRankBonus(safeRank);
  const items: RankBonusItem[] = [];

  if (b.atk) items.push({ label: 'ATK', value: `+${b.atk.toLocaleString('en-US')}` });
  if (b.atkPct) items.push({ label: 'ATK %', value: `+${b.atkPct}%` });
  if (b.hp) items.push({ label: 'HP', value: `+${b.hp.toLocaleString('en-US')}` });
  if (b.hpPct) items.push({ label: 'HP %', value: `+${b.hpPct}%` });
  if (b.hit) items.push({ label: 'ACC', value: `+${b.hit.toLocaleString('en-US')}` });
  if (b.evasion) items.push({ label: 'EVD', value: `+${b.evasion.toLocaleString('en-US')}` });
  if (b.crit) items.push({ label: 'CRIT', value: `+${b.crit.toLocaleString('en-US')}` });
  if (b.debuffHit)
    items.push({ label: 'Debuff ACC', value: `+${b.debuffHit.toLocaleString('en-US')}` });
  if (b.defPen)
    items.push({ label: 'DEF Break', value: `+${b.defPen.toLocaleString('en-US')}` });
  if (b.damageEnhance)
    items.push({ label: 'Dmg Enhance', value: `+${b.damageEnhance.toLocaleString('en-US')}` });
  if (b.speed) items.push({ label: 'SPD', value: `+${b.speed.toLocaleString('en-US')}` });
  if (b.critDmgBoostPct) items.push({ label: 'CRIT DMG', value: `+${b.critDmgBoostPct}%` });
  if (b.counterPct) items.push({ label: 'Counter', value: `+${b.counterPct}%` });
  if (b.hpDrainPct) items.push({ label: 'HP Drain', value: `+${b.hpDrainPct}%` });
  if (b.slots) items.push({ label: 'Party Slots', value: `+${b.slots}` });

  return items;
}
