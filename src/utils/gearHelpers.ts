import {
  characterHasExclusiveWeapon,
  resolveAuthenticGearName,
} from '../data/equipmentNames';
import {
  RARITY_META,
  SLOT_META,
  formatParamChangeText,
  getAvailableEquipmentLevels,
  lookupGearBaseStats,
  masterData,
  resolveSetIdFromGear,
} from '../engine/gearCalculator';
import { CharacterEntry, JobType } from '../engine/memento';
import { GearCategory, GearSlotConfig, GearSlotId, RarityFlag } from '../engine/types';

export interface GearSetTierInfo {
  requiredCount: number;
  description: string;
  active: boolean;
}

export interface GearDisplayMeta {
  gearName: string;
  rarityLabel: string;
  setName: string;
  setId: number | null;
  equippedSetCount: number;
  setTiers: GearSetTierInfo[];
}

export function clampEnhancementToGearLevel(enhancementLv: number, equipmentLv: number): number {
  const maxEnh = Math.min(1000, Math.max(0, Math.floor(equipmentLv || 0)));
  const raw = Math.max(0, Math.floor(enhancementLv || 0));
  return Math.min(raw, maxEnh);
}

export function sanitizeSlotsForCharacter(
  slots: GearSlotConfig[],
  characterId: number
): GearSlotConfig[] {
  if (characterHasExclusiveWeapon(characterId)) return slots;
  return slots.map((slot) => {
    if (slot.slotId === 1 && slot.category === 'exclusive') {
      const nextRarity: RarityFlag = slot.rarity >= 32 ? slot.rarity : 128;
      const validLevels = getAvailableEquipmentLevels('series', nextRarity, 0);
      const nextLv = validLevels.includes(slot.equipmentLv)
        ? slot.equipmentLv
        : validLevels[0] ?? 180;
      return {
        ...slot,
        category: 'series',
        rarity: nextRarity,
        qualityLv: 0,
        equipmentLv: nextLv,
        enhancementLv: clampEnhancementToGearLevel(slot.enhancementLv, nextLv),
      };
    }
    return slot;
  });
}

export function isNormalMedalRankS(slot: Pick<GearSlotConfig, 'category' | 'rarity' | 'qualityLv'>): boolean {
  return slot.category === 'normal' && slot.rarity === 16 && (slot.qualityLv ?? 0) === 1;
}

export function getGearDisplayMeta(
  slot: GearSlotConfig,
  character: CharacterEntry,
  allSlots: GearSlotConfig[]
): GearDisplayMeta {
  const rarMeta = RARITY_META[slot.rarity];
  const slotMeta = SLOT_META[slot.slotId];
  const isMedalS = isNormalMedalRankS(slot);
  const { resolvedLv } = lookupGearBaseStats(
    slot.slotId,
    slot.category,
    slot.rarity,
    slot.equipmentLv,
    slot.qualityLv ?? 0
  );

  const setId =
    slot.category === 'series' || slot.category === 'exclusive'
      ? resolveSetIdFromGear(slot.rarity, resolvedLv)
      : null;

  const setDef = setId ? masterData.sets.find((s) => s.id === setId) ?? null : null;

  const equippedSetCount = setId
    ? allSlots.filter((s) => {
        if (!s.enabled) return false;
        if (s.category !== 'series' && s.category !== 'exclusive') return false;
        const { resolvedLv: otherLv } = lookupGearBaseStats(
          s.slotId,
          s.category,
          s.rarity,
          s.equipmentLv
        );
        return resolveSetIdFromGear(s.rarity, otherLv) === setId;
      }).length
    : 0;

  const setTiers: GearSetTierInfo[] = setDef
    ? setDef.effects.map((ef) => {
        const description = ef.base
          ? formatParamChangeText(true, ef.base.BaseParameterType, ef.base.ChangeParameterType, ef.base.Value)
          : ef.battle
          ? formatParamChangeText(
              false,
              ef.battle.BattleParameterType,
              ef.battle.ChangeParameterType,
              ef.battle.Value
            )
          : '';
        return {
          requiredCount: ef.count,
          description,
          active: slot.enabled && equippedSetCount >= ef.count,
        };
      })
    : [];

  const authenticName = resolveAuthenticGearName({
    slotId: slot.slotId,
    category: slot.category,
    characterId: character.id,
    job: character.job,
    setId,
    resolvedLv,
  });

  let gearName = authenticName ?? '';
  if (!gearName) {
    if (slot.category === 'normal') {
      gearName = isMedalS
        ? `${slotMeta.name} Rank S (Medali)`
        : `${slotMeta.name} Rank ${rarMeta.label}`;
    } else if (setDef) {
      const baseSetTitle = setDef.name.replace(/\s+Set$/i, '');
      gearName = `${baseSetTitle}'s ${slotMeta.name}`;
    } else {
      gearName = `${rarMeta.setName ?? rarMeta.label} ${slotMeta.name}`;
    }
  }

  return {
    gearName,
    rarityLabel: isMedalS ? 'S (Medali)' : rarMeta.label,
    setName:
      setDef?.name ??
      (slot.category === 'normal'
        ? isMedalS
          ? 'Normal Rank S Medali (S+)'
          : `Normal Rank ${rarMeta.label}`
        : 'Tanpa Set'),
    setId,
    equippedSetCount,
    setTiers,
  };
}

/**
 * Randomize Refinement (Polishing) following wazu_019 rules:
 * - Each of STR, DEX, MAG, STA is strictly <= floor(additionalTotal * 0.60)
 * - Sum of all 4 stats equals additionalTotal exactly
 */
export function randomizeRefinementWazu(
  additionalTotal: number,
  rng: () => number = Math.random
): {
  str: number;
  dex: number;
  mag: number;
  sta: number;
  strPct: number;
  dexPct: number;
  magPct: number;
  staPct: number;
} {
  const total = Math.max(0, Math.floor(additionalTotal));
  if (total === 0) {
    return {
      str: 0,
      dex: 0,
      mag: 0,
      sta: 0,
      strPct: 25,
      dexPct: 25,
      magPct: 25,
      staPct: 25,
    };
  }

  const maxPerStat = Math.floor(total * 0.6);
  const values = [0, 0, 0, 0];

  // Generate random weights with a realistic primary skew, then repair to obey 60% cap & exact total
  const rawWeights = [0.2 + rng(), 0.2 + rng(), 0.2 + rng(), 0.2 + rng()];
  const weightSum = rawWeights.reduce((a, b) => a + b, 0);

  let assigned = 0;
  for (let i = 0; i < 4; i++) {
    const val = Math.min(maxPerStat, Math.floor((total * rawWeights[i]) / weightSum));
    values[i] = val;
    assigned += val;
  }

  let remainder = total - assigned;
  // Shuffle indices for remainder distribution while respecting maxPerStat
  const indices = [0, 1, 2, 3].sort(() => rng() - 0.5);
  let guard = 0;
  while (remainder > 0 && guard < 16) {
    guard++;
    let progressed = false;
    for (const idx of indices) {
      if (remainder <= 0) break;
      const room = maxPerStat - values[idx];
      if (room <= 0) continue;
      const add = Math.min(room, remainder);
      values[idx] += add;
      remainder -= add;
      progressed = true;
    }
    if (!progressed) break;
  }

  const [str, dex, mag, sta] = values;
  const toPct = (v: number) => Number(((v / total) * 100).toFixed(1));

  return {
    str,
    dex,
    mag,
    sta,
    strPct: toPct(str),
    dexPct: toPct(dex),
    magPct: toPct(mag),
    staPct: toPct(sta),
  };
}

export interface AwakenTierOption {
  rarity: RarityFlag;
  qualityLv: 0 | 1;
  label: string;
  shortLabel: string;
}

export function getAwakenRaritiesForCategory(category: GearCategory): RarityFlag[] {
  if (category === 'normal') return [1, 2, 4, 8, 16];
  if (category === 'exclusive') return [128, 256, 512];
  return [32, 64, 128, 256, 512];
}

export function getAwakenOptionsForCategory(category: GearCategory): AwakenTierOption[] {
  if (category === 'normal') {
    return [
      { rarity: 1, qualityLv: 0, label: 'Rank D', shortLabel: 'D' },
      { rarity: 2, qualityLv: 0, label: 'Rank C', shortLabel: 'C' },
      { rarity: 4, qualityLv: 0, label: 'Rank B', shortLabel: 'B' },
      { rarity: 8, qualityLv: 0, label: 'Rank A', shortLabel: 'A' },
      { rarity: 16, qualityLv: 0, label: 'Rank S (Biasa)', shortLabel: 'S' },
      { rarity: 16, qualityLv: 1, label: 'Rank S (Medali)', shortLabel: 'S+' },
    ];
  }
  const rarities = getAwakenRaritiesForCategory(category);
  return rarities.map((r) => {
    const info = RARITY_META[r];
    return {
      rarity: r,
      qualityLv: 0,
      label: info.setName ? `${info.label} · ${r === 128 ? 'Satan/Astaroth' : info.setName}` : info.label,
      shortLabel: info.setName ? `${info.label} (${info.setName})` : info.label,
    };
  });
}

export function awakenSlotRarity(
  slot: GearSlotConfig,
  nextRarity: RarityFlag,
  nextQualityLv: 0 | 1 = 0
): Partial<GearSlotConfig> {
  const effectiveQuality: 0 | 1 =
    slot.category === 'normal' && nextRarity === 16 ? nextQualityLv : 0;
  const validLevels = getAvailableEquipmentLevels(slot.category, nextRarity, effectiveQuality);
  const minValid = validLevels[0] ?? 180;
  const nextLv = validLevels.includes(slot.equipmentLv)
    ? slot.equipmentLv
    : slot.equipmentLv < minValid
    ? minValid
    : validLevels[validLevels.length - 1] ?? minValid;

  return {
    rarity: nextRarity,
    qualityLv: effectiveQuality,
    equipmentLv: nextLv,
    enhancementLv: clampEnhancementToGearLevel(slot.enhancementLv, nextLv),
  };
}

export function updateSlotEquipmentLevel(
  slot: GearSlotConfig,
  nextLv: number
): Partial<GearSlotConfig> {
  return {
    equipmentLv: nextLv,
    enhancementLv: clampEnhancementToGearLevel(slot.enhancementLv, nextLv),
  };
}

export function buildEquipAllSlots(
  currentSlots: GearSlotConfig[],
  job: JobType
): GearSlotConfig[] {
  const defaultMainPct =
    job === 'Warrior'
      ? { strPct: 60, dexPct: 5, magPct: 5, staPct: 30 }
      : job === 'Sniper'
      ? { strPct: 5, dexPct: 60, magPct: 5, staPct: 30 }
      : { strPct: 5, dexPct: 5, magPct: 60, staPct: 30 };

  return currentSlots.map((slot) => {
    const nextLv = slot.equipmentLv || 240;
    const isFresh = !slot.enabled && slot.enhancementLv === 0;
    return {
      ...slot,
      enabled: true,
      equipmentLv: nextLv,
      enhancementLv: clampEnhancementToGearLevel(slot.enhancementLv, nextLv),
      refinement: isFresh ? { ...slot.refinement, ...defaultMainPct } : slot.refinement,
    };
  });
}
