import { UniversalArcanaModifiers } from '../../engine/arcanaCalculator';
import {
  BaseParamId,
  DefRatioMode,
  GearSlotConfig,
  JobType,
  PartyElementBonusType,
  RoundingMethod,
  UnifiedEngineConfig,
  UnifiedEngineResult,
} from '../../engine/types';

export const JOB_TO_MAIN_PARAM: Record<JobType, BaseParamId> = {
  Warrior: 1,
  Sniper: 2,
  Sorcerer: 3,
};

export const PARTY_BONUS_OPTIONS: { value: PartyElementBonusType; label: string }[] = [
  { value: 'none', label: 'Tanpa Bonus Party (Stat 1 Karakter)' },
  { value: 'regular_3', label: 'Regular 3 Sama (+10% HP/ATK)' },
  { value: 'regular_3_2', label: 'Regular 3+2 (+15% HP/ATK)' },
  { value: 'regular_4', label: 'Regular 4 Sama (+20% HP, +15% ATK)' },
  { value: 'regular_5', label: 'Regular 5 Sama (+25% HP/ATK)' },
  { value: 'chaos_1', label: 'Chaos 1 (+25% DEF)' },
  { value: 'chaos_2', label: 'Chaos 2 (+DEF, +5% Drain)' },
  { value: 'chaos_3', label: 'Chaos 3 (+DEF, Drain, +1k Break)' },
  { value: 'chaos_4', label: 'Chaos 4 (+DEF, Drain, Break, +10% Counter)' },
  { value: 'chaos_5', label: 'Chaos 5 (+Full Chaos + 30% CritDmg)' },
];

export const ROUNDING_OPTIONS: { value: RoundingMethod; label: string }[] = [
  { value: 'floor_grand', label: 'Floor Grand Total (3.1 Default)' },
  { value: 'floor_each', label: 'Floor Per Baris' },
  { value: 'round_grand', label: 'Round Grand Total' },
  { value: 'floor_end', label: 'Float Penuh → Floor Akhir' },
];

export const DEF_RATIO_OPTIONS: { value: DefRatioMode; label: string }[] = [
  { value: 'screenshot_decimal', label: '2.33 (Default Game & Artikel wazu_019)' },
  { value: 'exact_fraction', label: '7/3 Eksak (2.3333...)' },
];

export type ParamModifierKey = Exclude<
  keyof UniversalArcanaModifiers,
  'critDmgBoostPct' | 'pCritCutPct' | 'mCritCutPct' | 'counterPct' | 'hpDrainPct'
>;

export const PARAM_MODIFIER_ROWS: {
  key: ParamModifierKey;
  label: string;
}[] = [
  { key: 'str', label: 'STR' },
  { key: 'dex', label: 'DEX' },
  { key: 'mag', label: 'MAG' },
  { key: 'sta', label: 'STA' },
  { key: 'hp', label: 'HP' },
  { key: 'atk', label: 'ATK' },
  { key: 'def', label: 'DEF' },
  { key: 'pDef', label: 'P. DEF' },
  { key: 'mDef', label: 'M. DEF' },
  { key: 'hit', label: 'ACC' },
  { key: 'evasion', label: 'EVD' },
  { key: 'crit', label: 'CRIT' },
  { key: 'critRes', label: 'CRIT RES' },
  { key: 'debuffHit', label: 'Debuff ACC' },
  { key: 'debuffRes', label: 'Debuff RES' },
  { key: 'defPen', label: 'DEF Break' },
  { key: 'pmDefBreak', label: 'PM. DEF Break' },
  { key: 'damageEnhance', label: 'Damage Enhance' },
  { key: 'speed', label: 'SPD' },
];

export type PctModifierKey =
  | 'critDmgBoostPct'
  | 'pCritCutPct'
  | 'mCritCutPct'
  | 'counterPct'
  | 'hpDrainPct';

export const PCT_MODIFIER_FIELDS: {
  key: PctModifierKey;
  label: string;
}[] = [
  { key: 'critDmgBoostPct', label: 'CRIT DMG Boost (%)' },
  { key: 'pCritCutPct', label: 'P.CRIT Cut (%)' },
  { key: 'mCritCutPct', label: 'M.CRIT Cut (%)' },
  { key: 'counterPct', label: 'Counter (%)' },
  { key: 'hpDrainPct', label: 'HP Drain (%)' },
];

export interface SavedBuildEntry {
  id: string;
  name: string;
  savedAt: string;
  summary: string;
  cpWithGear: number;
  cpWithoutGear: number;
  config: UnifiedEngineConfig;
}

export interface CompareSnapshot {
  label: string;
  result: UnifiedEngineResult;
}

export const QUICK_ATTACK_RUNES: GearSlotConfig['runes'] = [
  { categoryId: 9, lv: 9 }, // Speed
  { categoryId: 5, lv: 9 }, // PM DEF Break
  { categoryId: 4, lv: 9 }, // ATK
  { categoryId: 7, lv: 9 }, // CRIT
];

export const QUICK_DEFENSE_RUNES: GearSlotConfig['runes'] = [
  { categoryId: 10, lv: 9 }, // HP
  { categoryId: 11, lv: 9 }, // STA
  { categoryId: 14, lv: 9 }, // CRIT RES
  { categoryId: 12, lv: 9 }, // P.DEF
];
