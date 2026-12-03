import bundledEquipmentIdsRaw from '../data/bundledEquipmentIds.json';
import {
  EXCLUSIVE_WEAPON_ICONS,
  NORMAL_GEAR_ICONS,
  SERIES_GEAR_ICONS,
} from '../data/equipmentIcons';
import { getJobFlagForSlot } from '../data/equipmentNames';
import {
  lookupGearBaseStats,
  resolveSetIdFromGear,
} from '../engine/gearCalculator';
import { CharacterEntry } from '../engine/memento';
import { GearSlotConfig, RarityFlag } from '../engine/types';
import { isNormalMedalRankS } from './gearHelpers';

export const SCOBRA_EQUIPMENT_BASE_URL =
  'https://raw.githubusercontent.com/ScobraCK/MementoMori-data/main/Assets/Equipment';

export const BUNDLED_EQUIPMENT_IDS: readonly number[] =
  bundledEquipmentIdsRaw as number[];
const BUNDLED_EQUIPMENT_SET = new Set<number>(BUNDLED_EQUIPMENT_IDS);

export interface GearRarityFrameStyle {
  label: string;
  borderClass: string;
  bgGradientClass: string;
  isMedalS: boolean;
}

/**
 * Transparent gear background (`bg-transparent`) with border-only rarity colors:
 * - Normal (D–S, S+): colorless neutral border
 * - R: Gray (abu)
 * - SR: Yellow (kuning)
 * - SSR: Purple (ungu)
 * - UR: Red (merah)
 * - LR: Black (hitam)
 */
const RARITY_FRAME_THEMES: Record<RarityFlag, Omit<GearRarityFrameStyle, 'isMedalS' | 'label'>> = {
  1: { borderClass: 'border-[#cbc1ba]', bgGradientClass: 'bg-transparent' },
  2: { borderClass: 'border-[#cbc1ba]', bgGradientClass: 'bg-transparent' },
  4: { borderClass: 'border-[#cbc1ba]', bgGradientClass: 'bg-transparent' },
  8: { borderClass: 'border-[#cbc1ba]', bgGradientClass: 'bg-transparent' },
  16: { borderClass: 'border-[#cbc1ba]', bgGradientClass: 'bg-transparent' },
  32: { borderClass: 'border-[#787878]', bgGradientClass: 'bg-transparent' },
  64: { borderClass: 'border-[#eab308]', bgGradientClass: 'bg-transparent' },
  128: { borderClass: 'border-[#8b5cf6]', bgGradientClass: 'bg-transparent' },
  256: { borderClass: 'border-[#dc2626]', bgGradientClass: 'bg-transparent' },
  512: { borderClass: 'border-[#0b0a0a]', bgGradientClass: 'bg-transparent' },
};

export function getGearRarityFrameStyle(
  rarity: RarityFlag,
  isMedalS: boolean
): GearRarityFrameStyle {
  const base = RARITY_FRAME_THEMES[rarity] ?? RARITY_FRAME_THEMES[1];
  const labels: Record<RarityFlag, string> = {
    1: 'D',
    2: 'C',
    4: 'B',
    8: 'A',
    16: isMedalS ? 'S+' : 'S',
    32: 'R',
    64: 'SR',
    128: 'SSR',
    256: 'UR',
    512: 'LR',
  };
  return {
    label: labels[rarity] ?? 'D',
    ...base,
    isMedalS: rarity === 16 && isMedalS,
  };
}

export function getEquipmentIconFilename(iconId: number): string {
  const safe = Math.max(1, Math.floor(iconId));
  return `EQP_${String(safe).padStart(6, '0')}.png`;
}

export function isEquipmentIconBundled(iconId: number): boolean {
  return BUNDLED_EQUIPMENT_SET.has(iconId);
}

/**
 * Resolves the authentic MementoMori IconId for any gear configuration
 * (Normal by slot/job/equipmentLv, Series by setId/slot/job, Exclusive by characterId/setId).
 * If a brand-new character's exclusive EQP sprite is not yet in Assets/Equipment,
 * falls back cleanly to the matching Series Weapon sprite so no 404 image occurs.
 */
export function resolveEquipmentIconId(params: {
  slot: Pick<GearSlotConfig, 'slotId' | 'category' | 'rarity' | 'equipmentLv' | 'qualityLv'>;
  character: Pick<CharacterEntry, 'id' | 'job'>;
}): number | null {
  const { slot, character } = params;
  const quality: 0 | 1 =
    slot.category === 'normal' && slot.rarity === 16 ? (slot.qualityLv ?? 0) : 0;

  const { resolvedLv } = lookupGearBaseStats(
    slot.slotId,
    slot.category,
    slot.rarity,
    slot.equipmentLv,
    quality
  );
  const jobFlag = getJobFlagForSlot(slot.slotId, character.job);

  if (slot.category === 'normal') {
    const iconId = NORMAL_GEAR_ICONS[`${slot.slotId}_${jobFlag}_${resolvedLv}`];
    return iconId && isEquipmentIconBundled(iconId) ? iconId : null;
  }

  const setId = resolveSetIdFromGear(slot.rarity, resolvedLv);
  if (!setId) return null;

  if (slot.category === 'exclusive' && slot.slotId === 1) {
    const exclIcon = EXCLUSIVE_WEAPON_ICONS[`${character.id}_${setId}`];
    if (exclIcon && isEquipmentIconBundled(exclIcon)) {
      return exclIcon;
    }
  }

  const seriesIcon = SERIES_GEAR_ICONS[`${setId}_${slot.slotId}_${jobFlag}`];
  return seriesIcon && isEquipmentIconBundled(seriesIcon) ? seriesIcon : null;
}

export function getEquipmentIconLocalSrc(params: {
  slot: Pick<GearSlotConfig, 'slotId' | 'category' | 'rarity' | 'equipmentLv' | 'qualityLv'>;
  character: Pick<CharacterEntry, 'id' | 'job'>;
}): string | null {
  const iconId = resolveEquipmentIconId(params);
  if (!iconId) return null;
  return `/assets/equipment/${getEquipmentIconFilename(iconId)}`;
}

export function getGearAvatarMeta(
  slot: Pick<GearSlotConfig, 'slotId' | 'category' | 'rarity' | 'equipmentLv' | 'qualityLv'>,
  character: Pick<CharacterEntry, 'id' | 'job'>
) {
  const isMedalS = isNormalMedalRankS(slot);
  const rarityStyle = getGearRarityFrameStyle(slot.rarity, isMedalS);
  const src = getEquipmentIconLocalSrc({ slot, character });
  return { src, rarityStyle, isMedalS };
}
