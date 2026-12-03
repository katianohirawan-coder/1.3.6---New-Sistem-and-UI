import { useState } from 'react';
import { ChevronDown, ChevronUp, Copy } from 'lucide-react';
import {
  BATTLE_PARAM_META,
  RARITY_META,
  SLOT_META,
  allocateRefinement,
  getAvailableEquipmentLevels,
  lookupGearBaseStats,
  masterData,
} from '../../engine/gearCalculator';
import { CharacterEntry } from '../../engine/memento';
import {
  BaseParamId,
  GearCategory,
  GearSlotConfig,
  GearSlotId,
  RarityFlag,
  UnifiedEngineResult,
} from '../../engine/types';
import {
  JOB_TO_MAIN_PARAM,
  QUICK_ATTACK_RUNES,
  QUICK_DEFENSE_RUNES,
} from './constants';

interface GearSlotsPanelProps {
  character: CharacterEntry;
  gearSlots: GearSlotConfig[];
  result: UnifiedEngineResult;
  onChangeSlots: (nextSlots: GearSlotConfig[]) => void;
}

const INPUT_CLASS =
  'w-full rounded-xl border border-[var(--border-line)] bg-[var(--bg-subtle)] px-2.5 py-1.5 text-xs text-[var(--text-main)] transition-all duration-150 focus:border-[var(--accent)] focus:bg-[var(--bg-surface)] focus:outline-none';

export function GearSlotsPanel({
  character,
  gearSlots,
  result,
  onChangeSlots,
}: GearSlotsPanelProps) {
  const [selectedSlotId, setSelectedSlotId] = useState<GearSlotId>(1);
  const [bulkGearLv, setBulkGearLv] = useState<number>(300);
  const [bulkRarity, setBulkRarity] = useState<RarityFlag>(512);
  const [bulkHolyLv, setBulkHolyLv] = useState<number>(20);
  const [bulkDarkLv, setBulkDarkLv] = useState<number>(20);
  const [showManualOverride, setShowManualOverride] = useState<boolean>(false);

  const updateSlot = (slotId: GearSlotId, patch: Partial<GearSlotConfig>) => {
    onChangeSlots(gearSlots.map((s) => (s.slotId === slotId ? { ...s, ...patch } : s)));
  };

  const applyAllEnabled = (enabled: boolean) => {
    onChangeSlots(gearSlots.map((s) => ({ ...s, enabled })));
  };

  const applyBulkGearLevel = (targetLv: number, syncEnhancement: boolean) => {
    onChangeSlots(
      gearSlots.map((s) => {
        const valid = getAvailableEquipmentLevels(s.category, s.rarity);
        const resolvedLv = valid.includes(targetLv)
          ? targetLv
          : valid.reduce((prev, cur) => (cur <= targetLv ? cur : prev), valid[0] ?? targetLv);
        return {
          ...s,
          equipmentLv: resolvedLv,
          enhancementLv: syncEnhancement ? Math.min(1000, resolvedLv) : s.enhancementLv,
        };
      })
    );
  };

  const applyBulkRarity = (nextRarity: RarityFlag) => {
    setBulkRarity(nextRarity);
    onChangeSlots(
      gearSlots.map((s) => {
        const nextCat: GearCategory =
          s.slotId === 1 && s.category === 'exclusive' && nextRarity >= 128
            ? 'exclusive'
            : 'series';
        const valid = getAvailableEquipmentLevels(nextCat, nextRarity);
        return {
          ...s,
          category: nextCat,
          rarity: nextRarity,
          equipmentLv: valid.includes(s.equipmentLv)
            ? s.equipmentLv
            : valid[valid.length - 1] ?? s.equipmentLv,
        };
      })
    );
  };

  const applyBulkAugments = () => {
    onChangeSlots(
      gearSlots.map((s) => ({
        ...s,
        holyAugmentLv: Math.max(0, Math.min(40, bulkHolyLv)),
        darkAugmentLv: Math.max(0, Math.min(40, bulkDarkLv)),
      }))
    );
  };

  const applyRefinementPreset = (slotId: GearSlotId, modePreset: 'max60' | 'even25') => {
    const main = JOB_TO_MAIN_PARAM[character.job];
    const slot = gearSlots.find((s) => s.slotId === slotId);
    const nextRatio =
      modePreset === 'even25'
        ? { strPct: 25, dexPct: 25, magPct: 25, staPct: 25 }
        : {
            strPct: main === 1 ? 60 : 5,
            dexPct: main === 2 ? 60 : 5,
            magPct: main === 3 ? 60 : 5,
            staPct: 30,
          };

    if (slot?.refinement.mode === 'flat') {
      const { additionalTotal } = lookupGearBaseStats(
        slot.slotId,
        slot.category,
        slot.rarity,
        slot.equipmentLv
      );
      const alloc = allocateRefinement(additionalTotal, nextRatio);
      updateSlot(slotId, {
        refinement: {
          ...nextRatio,
          mode: 'flat',
          flatValues: { str: alloc[1], dex: alloc[2], mag: alloc[3], sta: alloc[4] },
        },
      });
      return;
    }

    updateSlot(slotId, {
      refinement: {
        ...nextRatio,
        mode: slot?.refinement.mode ?? 'pct',
        flatValues: slot?.refinement.flatValues,
      },
    });
  };

  const toggleRefinementMode = (
    slot: GearSlotConfig,
    nextMode: 'pct' | 'flat',
    currentAllocated: Record<BaseParamId, number>
  ) => {
    if (nextMode === 'flat') {
      const existing = slot.refinement.flatValues;
      updateSlot(slot.slotId, {
        refinement: {
          ...slot.refinement,
          mode: 'flat',
          flatValues: existing ?? {
            str: currentAllocated[1],
            dex: currentAllocated[2],
            mag: currentAllocated[3],
            sta: currentAllocated[4],
          },
        },
      });
      return;
    }
    updateSlot(slot.slotId, {
      refinement: {
        ...slot.refinement,
        mode: 'pct',
      },
    });
  };

  const toggleSlotManualOverride = (slot: GearSlotConfig, enabled: boolean) => {
    const breakdown = result.slots.find((s) => s.slotId === slot.slotId);
    if (!enabled) {
      updateSlot(slot.slotId, {
        manualOverride: slot.manualOverride
          ? { ...slot.manualOverride, enabled: false }
          : undefined,
      });
      return;
    }
    updateSlot(slot.slotId, {
      manualOverride: {
        enabled: true,
        enhancedBaseValue:
          slot.manualOverride?.enhancedBaseValue ?? breakdown?.enhancedBaseValue ?? 0,
        refinementStr:
          slot.manualOverride?.refinementStr ?? breakdown?.refinementAllocated[1] ?? 0,
        refinementDex:
          slot.manualOverride?.refinementDex ?? breakdown?.refinementAllocated[2] ?? 0,
        refinementMag:
          slot.manualOverride?.refinementMag ?? breakdown?.refinementAllocated[3] ?? 0,
        refinementSta:
          slot.manualOverride?.refinementSta ?? breakdown?.refinementAllocated[4] ?? 0,
        holyAugmentPct:
          slot.manualOverride?.holyAugmentPct ?? (breakdown ? breakdown.holyAugment.valueBp / 100 : 0),
        darkAugmentFlat:
          slot.manualOverride?.darkAugmentFlat ?? breakdown?.darkAugment.valueFlat ?? 0,
      },
    });
  };

  const syncManualOverrideFromMaster = (slot: GearSlotConfig) => {
    const { baseValueLv0, additionalTotal } = lookupGearBaseStats(
      slot.slotId,
      slot.category,
      slot.rarity,
      slot.equipmentLv
    );
    const coeff =
      masterData.reinforcementCoefficients[
        Math.max(0, Math.min(1000, Math.floor(slot.enhancementLv)))
      ] ?? 1.0;
    const alloc = allocateRefinement(additionalTotal, slot.refinement);
    const holyRow =
      masterData.holyAugment[Math.max(0, Math.min(40, Math.floor(slot.holyAugmentLv)))] ??
      masterData.holyAugment[0];
    const darkRow =
      masterData.darkAugment[Math.max(0, Math.min(40, Math.floor(slot.darkAugmentLv)))] ??
      masterData.darkAugment[0];
    const holyBpMap: Record<GearSlotId, number> = {
      1: holyRow.weaponAtkPct,
      2: holyRow.subAccPct,
      3: holyRow.gauntletCritDmgPct,
      4: holyRow.helmetPCritCutPct,
      5: holyRow.armorMCritCutPct,
      6: holyRow.shoesHpDrainPct,
    };
    const darkFlatMap: Record<GearSlotId, number> = {
      1: darkRow.weaponAtk,
      2: darkRow.subPDef,
      3: darkRow.gauntletMDef,
      4: darkRow.helmetCrit,
      5: darkRow.armorDefBreak,
      6: darkRow.shoesHp,
    };

    updateSlot(slot.slotId, {
      manualOverride: {
        enabled: true,
        enhancedBaseValue: Math.floor(baseValueLv0 * coeff),
        refinementStr:
          slot.refinement.mode === 'flat' && slot.refinement.flatValues
            ? slot.refinement.flatValues.str
            : alloc[1],
        refinementDex:
          slot.refinement.mode === 'flat' && slot.refinement.flatValues
            ? slot.refinement.flatValues.dex
            : alloc[2],
        refinementMag:
          slot.refinement.mode === 'flat' && slot.refinement.flatValues
            ? slot.refinement.flatValues.mag
            : alloc[3],
        refinementSta:
          slot.refinement.mode === 'flat' && slot.refinement.flatValues
            ? slot.refinement.flatValues.sta
            : alloc[4],
        holyAugmentPct: holyBpMap[slot.slotId] / 100,
        darkAugmentFlat: darkFlatMap[slot.slotId],
      },
    });
  };

  const copyRunesToSameSide = (sourceSlot: GearSlotConfig) => {
    const isAttack = SLOT_META[sourceSlot.slotId].isAttackRuneSide;
    onChangeSlots(
      gearSlots.map((s) =>
        SLOT_META[s.slotId].isAttackRuneSide === isAttack
          ? { ...s, runes: sourceSlot.runes.map((r) => ({ ...r })) as GearSlotConfig['runes'] }
          : s
      )
    );
  };

  const fillQuickRunesForSlot = (slotId: GearSlotId) => {
    const isAttack = SLOT_META[slotId].isAttackRuneSide;
    const template = isAttack ? QUICK_ATTACK_RUNES : QUICK_DEFENSE_RUNES;
    updateSlot(slotId, {
      runes: template.map((r) => ({ ...r })) as GearSlotConfig['runes'],
    });
  };

  const clearSlotRunes = (slotId: GearSlotId) => {
    updateSlot(slotId, {
      runes: [
        { categoryId: null, lv: 1 },
        { categoryId: null, lv: 1 },
        { categoryId: null, lv: 1 },
        { categoryId: null, lv: 1 },
      ],
    });
  };

  const activeSlot = gearSlots.find((s) => s.slotId === selectedSlotId) ?? gearSlots[0];
  const activeMeta = SLOT_META[activeSlot.slotId];
  const activeBreakdown = result.slots.find((s) => s.slotId === activeSlot.slotId)!;
  const holyStatLabel = BATTLE_PARAM_META[activeBreakdown.holyAugment.paramId].label;
  const darkStatLabel = BATTLE_PARAM_META[activeBreakdown.darkAugment.paramId].label;
  const validLevels = getAvailableEquipmentLevels(activeSlot.category, activeSlot.rarity);
  const allowedRunes = masterData.runes.filter(
    (r) => r.isAttack === activeMeta.isAttackRuneSide
  );
  const enabledCount = gearSlots.filter((s) => s.enabled).length;

  return (
    <div className="space-y-5">
      {/* Quick Batch Toolbar */}
      <div className="rounded-xl bg-[var(--bg-subtle)]/70 p-4 space-y-3 border border-[var(--border-line)]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-semibold text-[var(--text-main)]">
            Aksi Cepat 6 Slot ({enabledCount}/6 Aktif)
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => applyAllEnabled(true)}
              className="rounded-lg border border-[var(--border-line)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--text-main)] transition-colors hover:bg-[var(--bg-hover)] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Aktifkan Semua
            </button>
            <button
              type="button"
              onClick={() => applyAllEnabled(false)}
              className="rounded-lg border border-[var(--border-line)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--text-main)] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Nonaktifkan Semua
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2.5 border-t border-[var(--border-line)] pt-3 sm:grid-cols-3">
          {/* Batch Rarity */}
          <div className="flex items-center gap-1.5">
            <select
              aria-label="Set Rarity Semua Slot"
              value={bulkRarity}
              onChange={(e) => applyBulkRarity(Number(e.target.value) as RarityFlag)}
              className="w-full rounded-lg border border-[var(--border-line)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs text-[var(--text-main)] cursor-pointer focus:border-[var(--accent)] focus:outline-none"
            >
              {([32, 64, 128, 256, 512] as RarityFlag[]).map((r) => (
                <option key={r} value={r}>
                  Semua {RARITY_META[r].label} ({RARITY_META[r].setName})
                </option>
              ))}
            </select>
          </div>

          {/* Batch Level + Enh */}
          <div className="flex items-center gap-1.5">
            <select
              aria-label="Pilih Gear Level Massal"
              value={bulkGearLv}
              onChange={(e) => setBulkGearLv(Number(e.target.value))}
              className="w-24 rounded-lg border border-[var(--border-line)] bg-[var(--bg-surface)] px-2 py-1.5 font-mono text-xs text-[var(--text-main)] tabular-nums cursor-pointer focus:border-[var(--accent)] focus:outline-none"
            >
              {getAvailableEquipmentLevels('series', 256).map((lv) => (
                <option key={lv} value={lv}>
                  Lv {lv}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => applyBulkGearLevel(bulkGearLv, false)}
              className="rounded-lg border border-[var(--border-line)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-main)] hover:bg-[var(--bg-hover)] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Set Lv
            </button>
            <button
              type="button"
              onClick={() => applyBulkGearLevel(bulkGearLv, true)}
              className="rounded-lg bg-[var(--accent)] px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-[var(--accent-hover)] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Lv + Enh
            </button>
          </div>

          {/* Batch Holy/Dark */}
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] font-medium text-[var(--warm-text)] shrink-0">H</span>
            <input
              type="number"
              aria-label="Holy Augment Massal"
              min={0}
              max={40}
              value={bulkHolyLv}
              onChange={(e) => setBulkHolyLv(Number(e.target.value) || 0)}
              className="w-12 rounded-lg border border-[var(--border-line)] bg-[var(--bg-surface)] px-1.5 py-1.5 font-mono text-xs text-center text-[var(--text-main)] tabular-nums"
            />
            <span className="text-[11px] font-medium text-[var(--accent-text)] shrink-0">D</span>
            <input
              type="number"
              aria-label="Dark Augment Massal"
              min={0}
              max={40}
              value={bulkDarkLv}
              onChange={(e) => setBulkDarkLv(Number(e.target.value) || 0)}
              className="w-12 rounded-lg border border-[var(--border-line)] bg-[var(--bg-surface)] px-1.5 py-1.5 font-mono text-xs text-center text-[var(--text-main)] tabular-nums"
            />
            <button
              type="button"
              onClick={applyBulkAugments}
              className="flex-1 rounded-lg border border-[var(--border-line)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-main)] hover:bg-[var(--bg-hover)] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Set Aug
            </button>
          </div>
        </div>
      </div>

      {/* 6-Slot Visual Selector Grid */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        {gearSlots.map((slot) => {
          const meta = SLOT_META[slot.slotId];
          const brk = result.slots.find((s) => s.slotId === slot.slotId)!;
          const rarMeta = RARITY_META[slot.rarity];
          const isSelected = slot.slotId === selectedSlotId;
          const runeCount = slot.runes.filter((r) => r.categoryId !== null).length;

          return (
            <div
              key={slot.slotId}
              onClick={() => setSelectedSlotId(slot.slotId)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setSelectedSlotId(slot.slotId);
                }
              }}
              className={`rounded-xl border p-3.5 transition-all duration-150 cursor-pointer select-none ${
                isSelected
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                  : slot.enabled
                  ? 'border-[var(--border-line)] bg-[var(--bg-subtle)]/50 hover:border-[var(--border-strong)] hover:bg-[var(--bg-subtle)]'
                  : 'border-[var(--border-line)] bg-[var(--bg-subtle)]/25 opacity-70 hover:opacity-100'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="font-mono text-[11px] text-[var(--text-faint)] tabular-nums">
                    0{slot.slotId}
                  </span>
                  <span className="text-xs font-bold text-[var(--text-main)] truncate">
                    {meta.name}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    updateSlot(slot.slotId, { enabled: !slot.enabled });
                  }}
                  className={`rounded-lg px-2 py-0.5 text-[11px] font-semibold transition-colors cursor-pointer shrink-0 ${
                    slot.enabled
                      ? 'bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)]'
                      : 'bg-[var(--bg-hover)] text-[var(--text-muted)] hover:text-[var(--text-main)]'
                  }`}
                >
                  {slot.enabled ? 'Aktif' : 'Off'}
                </button>
              </div>

              <div className="mt-1.5 text-[11px] font-mono text-[var(--accent-text)] truncate tabular-nums">
                {slot.enabled
                  ? `${rarMeta.label}${rarMeta.setName ? ` ${rarMeta.setName}` : ''} · Lv${slot.equipmentLv} +${slot.enhancementLv}`
                  : 'Slot nonaktif'}
              </div>

              <div className="mt-1 flex items-center justify-between text-[11px] font-mono text-[var(--text-muted)] tabular-nums">
                <span className="truncate">
                  {slot.enabled
                    ? `+${brk.enhancedBaseValue.toLocaleString('en-US')} ${meta.primaryStatLabel}`
                    : 'Klik untuk atur'}
                </span>
                <span className="shrink-0 ml-1">{runeCount}/4 Rune</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Focused Single Slot Editor */}
      <div className="rounded-xl border border-[var(--border-line)] bg-[var(--bg-subtle)]/35 p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-line)] pb-3.5">
          <div>
            <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
              <span className="font-mono text-[var(--accent-text)] tabular-nums">
                Slot 0{activeSlot.slotId}
              </span>
              <span aria-hidden="true">·</span>
              <span>{activeMeta.isAttackRuneSide ? 'Attack Side' : 'Defense Side'}</span>
              {activeBreakdown.isManualOverride && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[var(--warm-text)] font-medium">Manual Override</span>
                </>
              )}
            </div>
            <h3 className="text-base font-bold text-[var(--text-main)] mt-0.5">{activeMeta.name}</h3>
          </div>

          <div className="flex items-center gap-3">
            {activeSlot.enabled && (
              <div className="text-right font-mono text-xs tabular-nums">
                <div className="text-[var(--text-main)] font-semibold">
                  +{activeBreakdown.enhancedBaseValue.toLocaleString('en-US')}{' '}
                  {activeMeta.primaryStatLabel}
                </div>
                <div className="text-[11px] text-[var(--text-muted)]">
                  Add +{activeBreakdown.additionalParamTotal.toLocaleString('en-US')} · PP{' '}
                  {activeBreakdown.performancePoint.toLocaleString('en-US')}
                </div>
              </div>
            )}
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--text-main)] cursor-pointer">
              <input
                type="checkbox"
                checked={activeSlot.enabled}
                onChange={(e) => updateSlot(activeSlot.slotId, { enabled: e.target.checked })}
                className="h-4 w-4 rounded accent-[var(--accent)]"
              />
              <span>Aktifkan</span>
            </label>
          </div>
        </div>

        {/* Row 1: Category, Rarity, Lv, Enh */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div>
            <label className="block text-xs font-medium text-[var(--text-muted)] mb-1">
              Kategori
            </label>
            <select
              value={activeSlot.category}
              onChange={(e) => {
                const nextCat = e.target.value as GearCategory;
                const nextRarity =
                  nextCat === 'normal' && activeSlot.rarity > 16
                    ? 16
                    : nextCat === 'exclusive' && activeSlot.rarity < 128
                    ? 128
                    : nextCat === 'series' && activeSlot.rarity < 32
                    ? 128
                    : activeSlot.rarity;
                const nextLvs = getAvailableEquipmentLevels(nextCat, nextRarity);
                updateSlot(activeSlot.slotId, {
                  category: nextCat,
                  rarity: nextRarity,
                  equipmentLv: nextLvs.includes(activeSlot.equipmentLv)
                    ? activeSlot.equipmentLv
                    : nextLvs[0] ?? 180,
                });
              }}
              className={`cursor-pointer ${INPUT_CLASS}`}
            >
              {activeSlot.slotId === 1 && <option value="exclusive">Exclusive Weapon</option>}
              <option value="series">Series Gear</option>
              <option value="normal">Normal (D–S)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--text-muted)] mb-1">Rarity</label>
            <select
              value={activeSlot.rarity}
              onChange={(e) => {
                const nextRarity = Number(e.target.value) as RarityFlag;
                const nextLvs = getAvailableEquipmentLevels(activeSlot.category, nextRarity);
                updateSlot(activeSlot.slotId, {
                  rarity: nextRarity,
                  equipmentLv: nextLvs.includes(activeSlot.equipmentLv)
                    ? activeSlot.equipmentLv
                    : nextLvs[0] ?? 240,
                });
              }}
              className={`cursor-pointer ${INPUT_CLASS}`}
            >
              {activeSlot.category === 'normal'
                ? ([1, 2, 4, 8, 16] as RarityFlag[]).map((r) => (
                    <option key={r} value={r}>
                      Rank {RARITY_META[r].label}
                    </option>
                  ))
                : (activeSlot.category === 'exclusive'
                    ? ([128, 256, 512] as RarityFlag[])
                    : ([32, 64, 128, 256, 512] as RarityFlag[])
                  ).map((r) => (
                    <option key={r} value={r}>
                      {RARITY_META[r].label} ({RARITY_META[r].setName})
                    </option>
                  ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--text-muted)] mb-1">
              Gear Lv
            </label>
            <select
              value={activeSlot.equipmentLv}
              onChange={(e) =>
                updateSlot(activeSlot.slotId, { equipmentLv: Number(e.target.value) })
              }
              className={`font-mono tabular-nums cursor-pointer ${INPUT_CLASS}`}
            >
              {validLevels.map((lv) => (
                <option key={lv} value={lv}>
                  Lv {lv}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-medium text-[var(--text-muted)]">Enhancement</label>
              <button
                type="button"
                onClick={() =>
                  updateSlot(activeSlot.slotId, {
                    enhancementLv: Math.min(1000, activeSlot.equipmentLv),
                  })
                }
                className="text-[10px] font-mono font-semibold text-[var(--accent-text)] hover:underline cursor-pointer"
              >
                = Lv {activeSlot.equipmentLv}
              </button>
            </div>
            <input
              type="number"
              min={0}
              max={1000}
              value={activeSlot.enhancementLv}
              onChange={(e) =>
                updateSlot(activeSlot.slotId, {
                  enhancementLv: Math.max(0, Math.min(1000, Number(e.target.value) || 0)),
                })
              }
              className={`font-mono tabular-nums ${INPUT_CLASS}`}
            />
          </div>
        </div>

        {/* Exclusive Passive Indicator */}
        {activeSlot.slotId === 1 && activeSlot.category === 'exclusive' && (
          <div className="rounded-xl bg-[var(--warm-soft)] px-4 py-3 text-xs">
            {result.exclusivePassiveSummary ? (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-[var(--warm-text)]">
                  Pasif Unik: {result.exclusivePassiveSummary.characterName} (
                  {result.exclusivePassiveSummary.tierMemo})
                </span>
                <span className="font-mono text-[var(--text-main)] tabular-nums">
                  {result.exclusivePassiveSummary.effects.join(' · ')}
                </span>
              </div>
            ) : (
              <span className="text-[var(--text-muted)]">
                {character.nameEn} tidak memiliki pasif Exclusive Weapon di Master table (stat dasar senjata 2.3× tetap dihitung).
              </span>
            )}
          </div>
        )}

        {/* Row 2: Holy & Dark Augments */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 border-t border-[var(--border-line)] pt-4">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[var(--warm-text)]">
                Holy Augment · {holyStatLabel} (Lv {activeSlot.holyAugmentLv}/40)
              </span>
              <span className="font-mono text-[var(--warm-text)] tabular-nums">
                +{(activeBreakdown.holyAugment.valueBp / 100).toFixed(2)}%
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <input
                type="range"
                min={0}
                max={40}
                value={activeSlot.holyAugmentLv}
                onChange={(e) =>
                  updateSlot(activeSlot.slotId, { holyAugmentLv: Number(e.target.value) })
                }
                className="flex-1 accent-[var(--warm)]"
              />
              <input
                type="number"
                min={0}
                max={40}
                value={activeSlot.holyAugmentLv}
                onChange={(e) =>
                  updateSlot(activeSlot.slotId, {
                    holyAugmentLv: Math.max(0, Math.min(40, Number(e.target.value) || 0)),
                  })
                }
                className="w-14 rounded-lg border border-[var(--border-line)] bg-[var(--bg-subtle)] px-2 py-1 font-mono text-xs text-center text-[var(--text-main)] tabular-nums"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[var(--accent-text)]">
                Dark Augment · {darkStatLabel} (Lv {activeSlot.darkAugmentLv}/40)
              </span>
              <span className="font-mono text-[var(--accent-text)] tabular-nums">
                +{activeBreakdown.darkAugment.valueFlat.toLocaleString('en-US')}
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <input
                type="range"
                min={0}
                max={40}
                value={activeSlot.darkAugmentLv}
                onChange={(e) =>
                  updateSlot(activeSlot.slotId, { darkAugmentLv: Number(e.target.value) })
                }
                className="flex-1 accent-[var(--accent)]"
              />
              <input
                type="number"
                min={0}
                max={40}
                value={activeSlot.darkAugmentLv}
                onChange={(e) =>
                  updateSlot(activeSlot.slotId, {
                    darkAugmentLv: Math.max(0, Math.min(40, Number(e.target.value) || 0)),
                  })
                }
                className="w-14 rounded-lg border border-[var(--border-line)] bg-[var(--bg-subtle)] px-2 py-1 font-mono text-xs text-center text-[var(--text-main)] tabular-nums"
              />
            </div>
          </div>
        </div>

        {/* Row 3: Refinement */}
        {(() => {
          const isFlatMode = activeSlot.refinement.mode === 'flat';
          const isRow5Locked = Boolean(activeSlot.manualOverride?.enabled);
          const sumPct =
            activeSlot.refinement.strPct +
            activeSlot.refinement.dexPct +
            activeSlot.refinement.magPct +
            activeSlot.refinement.staPct;
          const flatValues = activeSlot.refinement.flatValues ?? {
            str: activeBreakdown.refinementAllocated[1],
            dex: activeBreakdown.refinementAllocated[2],
            mag: activeBreakdown.refinementAllocated[3],
            sta: activeBreakdown.refinementAllocated[4],
          };
          const flatSum = flatValues.str + flatValues.dex + flatValues.mag + flatValues.sta;
          const flatDiff = flatSum - activeBreakdown.additionalParamTotal;

          return (
            <div className="border-t border-[var(--border-line)] pt-4 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-semibold text-[var(--text-main)]">
                  Refinement (Total Master:{' '}
                  <span className="font-mono text-[var(--accent-text)] tabular-nums">
                    +{activeBreakdown.additionalParamTotal.toLocaleString('en-US')}
                  </span>
                  )
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <div className="flex rounded-lg bg-[var(--bg-subtle)] p-0.5 text-[11px]">
                    <button
                      type="button"
                      disabled={isRow5Locked}
                      onClick={() =>
                        toggleRefinementMode(activeSlot, 'pct', activeBreakdown.refinementAllocated)
                      }
                      className={`rounded-md px-2 py-0.5 font-medium cursor-pointer disabled:opacity-50 ${
                        !isFlatMode
                          ? 'bg-[var(--bg-surface)] text-[var(--text-main)] shadow-xs'
                          : 'text-[var(--text-muted)]'
                      }`}
                    >
                      Rasio %
                    </button>
                    <button
                      type="button"
                      disabled={isRow5Locked}
                      onClick={() =>
                        toggleRefinementMode(
                          activeSlot,
                          'flat',
                          activeBreakdown.refinementAllocated
                        )
                      }
                      className={`rounded-md px-2 py-0.5 font-medium cursor-pointer disabled:opacity-50 ${
                        isFlatMode
                          ? 'bg-[var(--bg-surface)] text-[var(--accent-text)] shadow-xs'
                          : 'text-[var(--text-muted)]'
                      }`}
                    >
                      Input Flat
                    </button>
                  </div>
                  <button
                    type="button"
                    disabled={isRow5Locked}
                    onClick={() => applyRefinementPreset(activeSlot.slotId, 'max60')}
                    className="rounded-lg border border-[var(--border-line)] bg-[var(--bg-surface)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-main)] hover:bg-[var(--bg-hover)] cursor-pointer disabled:opacity-50"
                  >
                    Max Utama (60/30/5/5)
                  </button>
                  <button
                    type="button"
                    disabled={isRow5Locked}
                    onClick={() => applyRefinementPreset(activeSlot.slotId, 'even25')}
                    className="rounded-lg border border-[var(--border-line)] bg-[var(--bg-surface)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-main)] hover:bg-[var(--bg-hover)] cursor-pointer disabled:opacity-50"
                  >
                    Rata 25%
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {(
                  [
                    ['strPct', 'str', 1, 'STR'],
                    ['dexPct', 'dex', 2, 'DEX'],
                    ['magPct', 'mag', 3, 'MAG'],
                    ['staPct', 'sta', 4, 'STA'],
                  ] as const
                ).map(([pctKey, flatKey, paramId, label]) => {
                  const allocated = activeBreakdown.refinementAllocated[paramId];
                  return (
                    <div key={pctKey}>
                      <div className="flex items-center justify-between text-[11px] mb-1">
                        <span className="font-medium text-[var(--text-muted)]">{label}</span>
                        <span className="font-mono text-[var(--text-main)] tabular-nums">
                          +{allocated.toLocaleString('en-US')}
                        </span>
                      </div>
                      {isFlatMode ? (
                        <input
                          type="number"
                          min={0}
                          disabled={isRow5Locked}
                          value={flatValues[flatKey]}
                          onChange={(e) => {
                            const nextFlat = {
                              str:
                                activeSlot.refinement.flatValues?.str ??
                                activeBreakdown.refinementAllocated[1],
                              dex:
                                activeSlot.refinement.flatValues?.dex ??
                                activeBreakdown.refinementAllocated[2],
                              mag:
                                activeSlot.refinement.flatValues?.mag ??
                                activeBreakdown.refinementAllocated[3],
                              sta:
                                activeSlot.refinement.flatValues?.sta ??
                                activeBreakdown.refinementAllocated[4],
                              [flatKey]: Math.max(0, Math.floor(Number(e.target.value) || 0)),
                            };
                            updateSlot(activeSlot.slotId, {
                              refinement: {
                                ...activeSlot.refinement,
                                mode: 'flat',
                                flatValues: nextFlat,
                              },
                            });
                          }}
                          className="w-full rounded-lg border border-[var(--accent)]/40 bg-[var(--accent-soft)] px-2.5 py-1.5 font-mono text-xs text-[var(--text-main)] tabular-nums disabled:opacity-40"
                        />
                      ) : (
                        <input
                          type="number"
                          min={0}
                          max={100}
                          step="0.1"
                          disabled={isRow5Locked}
                          value={activeSlot.refinement[pctKey]}
                          onChange={(e) =>
                            updateSlot(activeSlot.slotId, {
                              refinement: {
                                ...activeSlot.refinement,
                                [pctKey]: Math.max(0, Math.min(100, Number(e.target.value) || 0)),
                              },
                            })
                          }
                          className="w-full rounded-lg border border-[var(--border-line)] bg-[var(--bg-subtle)] px-2.5 py-1.5 font-mono text-xs text-[var(--text-main)] tabular-nums disabled:opacity-40"
                        />
                      )}
                    </div>
                  );
                })}
              </div>

              {isRow5Locked ? (
                <p className="text-[11px] text-[var(--warm-text)]">
                  Input Refinement terkunci karena Override Manual di bawah sedang aktif.
                </p>
              ) : isFlatMode ? (
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono tabular-nums text-[var(--text-muted)]">
                  <span>
                    Total Flat:{' '}
                    <strong className="text-[var(--text-main)]">
                      {flatSum.toLocaleString('en-US')}
                    </strong>{' '}
                    / Master {activeBreakdown.additionalParamTotal.toLocaleString('en-US')}
                  </span>
                  <span
                    className={
                      flatDiff === 0
                        ? 'text-[var(--positive-text)] font-semibold'
                        : 'text-[var(--warm-text)] font-semibold'
                    }
                  >
                    {flatDiff === 0
                      ? 'Cocok 100% dengan Total Master'
                      : `Selisih: ${flatDiff > 0 ? '+' : ''}${flatDiff.toLocaleString('en-US')}`}
                  </span>
                </div>
              ) : Math.abs(sumPct - 100) > 0.01 ? (
                <p className="text-[11px] text-[var(--warm-text)] font-mono tabular-nums">
                  Total rasio {sumPct.toFixed(1)}% (dinormalisasi ke 100%). Gunakan Input Flat untuk angka persis.
                </p>
              ) : null}
            </div>
          );
        })()}

        {/* Row 4: 4 Rune Sockets */}
        <div className="border-t border-[var(--border-line)] pt-4 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-[var(--text-main)]">
              4 Socket Rune ({activeMeta.isAttackRuneSide ? 'Attack Runes' : 'Defense Runes'})
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => fillQuickRunesForSlot(activeSlot.slotId)}
                className="rounded-lg border border-[var(--border-line)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-main)] hover:bg-[var(--bg-hover)] cursor-pointer"
              >
                Isi Rune Meta Lv9
              </button>
              <button
                type="button"
                onClick={() => copyRunesToSameSide(activeSlot)}
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--accent)]/35 bg-[var(--accent-soft)] px-2.5 py-1 text-[11px] font-medium text-[var(--accent-text)] hover:opacity-90 cursor-pointer"
              >
                <Copy className="h-3 w-3" aria-hidden="true" />
                <span>
                  Salin ke Semua Slot {activeMeta.isAttackRuneSide ? 'Attack' : 'Defense'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => clearSlotRunes(activeSlot.slotId)}
                className="rounded-lg border border-[var(--border-line)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-muted)] hover:bg-[var(--bg-hover)] cursor-pointer"
              >
                Kosongkan
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {activeSlot.runes.map((socket, idx) => {
              const usedElsewhere = new Set(
                activeSlot.runes
                  .filter((_, i) => i !== idx)
                  .map((r) => r.categoryId)
                  .filter(Boolean)
              );
              return (
                <div key={idx} className="flex items-center gap-2">
                  <select
                    aria-label={`Socket ${idx + 1}`}
                    value={socket.categoryId ?? ''}
                    onChange={(e) => {
                      const nextRunes = [...activeSlot.runes] as GearSlotConfig['runes'];
                      nextRunes[idx] = {
                        ...socket,
                        categoryId: e.target.value ? Number(e.target.value) : null,
                      };
                      updateSlot(activeSlot.slotId, { runes: nextRunes });
                    }}
                    className={`flex-1 cursor-pointer ${INPUT_CLASS}`}
                  >
                    <option value="">— Kosong —</option>
                    {allowedRunes.map((r) => (
                      <option
                        key={r.categoryId}
                        value={r.categoryId}
                        disabled={usedElsewhere.has(r.categoryId)}
                      >
                        {r.name}
                      </option>
                    ))}
                  </select>
                  <select
                    aria-label={`Level Socket ${idx + 1}`}
                    value={socket.lv}
                    disabled={!socket.categoryId}
                    onChange={(e) => {
                      const nextRunes = [...activeSlot.runes] as GearSlotConfig['runes'];
                      nextRunes[idx] = { ...socket, lv: Number(e.target.value) };
                      updateSlot(activeSlot.slotId, { runes: nextRunes });
                    }}
                    className="w-20 rounded-xl border border-[var(--border-line)] bg-[var(--bg-subtle)] px-2 py-1.5 font-mono text-xs text-[var(--text-main)] tabular-nums disabled:opacity-40 cursor-pointer"
                  >
                    {Array.from({ length: 15 }, (_, k) => k + 1).map((lv) => (
                      <option key={lv} value={lv}>
                        Lv {lv}
                      </option>
                    ))}
                  </select>
                </div>
              );
            })}
          </div>
        </div>

        {/* Row 5: Collapsible Per-Slot Manual Override */}
        <div className="border-t border-[var(--border-line)] pt-3.5 space-y-3">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setShowManualOverride((v) => !v)}
              className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-main)] cursor-pointer"
            >
              <span>Override Manual Stat &amp; Augment Slot Ini</span>
              {showManualOverride ? (
                <ChevronUp className="h-3.5 w-3.5" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" />
              )}
            </button>
            {activeSlot.manualOverride?.enabled && (
              <span className="text-[11px] font-medium text-[var(--warm-text)]">
                Override Aktif
              </span>
            )}
          </div>

          {(showManualOverride || activeSlot.manualOverride?.enabled) && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="flex items-center gap-2 text-xs font-medium text-[var(--text-main)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(activeSlot.manualOverride?.enabled)}
                    onChange={(e) => toggleSlotManualOverride(activeSlot, e.target.checked)}
                    className="h-4 w-4 rounded accent-[var(--accent)]"
                  />
                  <span>Gunakan angka manual (abaikan tabel Master untuk slot ini)</span>
                </label>
                {activeSlot.manualOverride?.enabled && (
                  <button
                    type="button"
                    onClick={() => syncManualOverrideFromMaster(activeSlot)}
                    className="text-xs font-semibold text-[var(--accent-text)] hover:underline cursor-pointer whitespace-nowrap"
                  >
                    Ambil Ulang dari Master
                  </button>
                )}
              </div>

              {activeSlot.manualOverride?.enabled && (
                <div className="grid grid-cols-2 gap-3 rounded-xl bg-[var(--bg-subtle)]/70 p-3.5 sm:grid-cols-4">
                  <div>
                    <label className="block text-[11px] font-medium text-[var(--text-muted)] mb-1">
                      Enhanced {activeMeta.primaryStatLabel}
                    </label>
                    <input
                      type="number"
                      value={activeSlot.manualOverride.enhancedBaseValue}
                      onChange={(e) =>
                        updateSlot(activeSlot.slotId, {
                          manualOverride: {
                            ...activeSlot.manualOverride!,
                            enhancedBaseValue: Number(e.target.value) || 0,
                          },
                        })
                      }
                      className="w-full rounded-lg border border-[var(--border-line)] bg-[var(--bg-surface)] px-2.5 py-1.5 font-mono text-xs text-[var(--text-main)] tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-[var(--text-muted)] mb-1">
                      Holy · {holyStatLabel} (%)
                    </label>
                    <input
                      type="number"
                      step="0.05"
                      value={activeSlot.manualOverride.holyAugmentPct}
                      onChange={(e) =>
                        updateSlot(activeSlot.slotId, {
                          manualOverride: {
                            ...activeSlot.manualOverride!,
                            holyAugmentPct: Number(e.target.value) || 0,
                          },
                        })
                      }
                      className="w-full rounded-lg border border-[var(--border-line)] bg-[var(--bg-surface)] px-2.5 py-1.5 font-mono text-xs text-[var(--text-main)] tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-[var(--text-muted)] mb-1">
                      Dark · {darkStatLabel} (Flat)
                    </label>
                    <input
                      type="number"
                      value={activeSlot.manualOverride.darkAugmentFlat}
                      onChange={(e) =>
                        updateSlot(activeSlot.slotId, {
                          manualOverride: {
                            ...activeSlot.manualOverride!,
                            darkAugmentFlat: Number(e.target.value) || 0,
                          },
                        })
                      }
                      className="w-full rounded-lg border border-[var(--border-line)] bg-[var(--bg-surface)] px-2.5 py-1.5 font-mono text-xs text-[var(--text-main)] tabular-nums"
                    />
                  </div>
                  <div />
                  {(
                    [
                      ['refinementStr', 'Refine STR'],
                      ['refinementDex', 'Refine DEX'],
                      ['refinementMag', 'Refine MAG'],
                      ['refinementSta', 'Refine STA'],
                    ] as const
                  ).map(([field, label]) => (
                    <div key={field}>
                      <label className="block text-[11px] font-medium text-[var(--text-muted)] mb-1">
                        {label}
                      </label>
                      <input
                        type="number"
                        value={activeSlot.manualOverride![field]}
                        onChange={(e) =>
                          updateSlot(activeSlot.slotId, {
                            manualOverride: {
                              ...activeSlot.manualOverride!,
                              [field]: Number(e.target.value) || 0,
                            },
                          })
                        }
                        className="w-full rounded-lg border border-[var(--border-line)] bg-[var(--bg-surface)] px-2.5 py-1.5 font-mono text-xs text-[var(--text-main)] tabular-nums"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
