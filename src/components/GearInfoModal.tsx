import { useEffect, useState } from 'react';
import { Award, Dices, RefreshCw, Sparkles, X } from 'lucide-react';
import {
  BATTLE_PARAM_META,
  SLOT_META,
  allocateRefinement,
  getAvailableEquipmentLevels,
  lookupGearBaseStats,
  masterData,
} from '../engine/gearCalculator';
import {
  GearCategory,
  GearSlotConfig,
  GearSlotId,
  RarityFlag,
  UnifiedEngineConfig,
  UnifiedEngineResult,
} from '../engine/types';
import { characterHasExclusiveWeapon } from '../data/equipmentNames';
import { getGearAvatarMeta } from '../utils/equipmentIcons';
import {
  awakenSlotRarity,
  clampEnhancementToGearLevel,
  getAwakenOptionsForCategory,
  getGearDisplayMeta,
  randomizeRefinementWazu,
  updateSlotEquipmentLevel,
} from '../utils/gearHelpers';
import { GearAvatar } from './GearAvatar';
import { JOB_TO_MAIN_PARAM, QUICK_ATTACK_RUNES, QUICK_DEFENSE_RUNES } from './sandbox/constants';

export type GearInfoTab = 'equip' | 'upgrade' | 'reforge' | 'augment' | 'enchance' | 'rune';

interface GearInfoModalProps {
  isOpen: boolean;
  slotId: GearSlotId;
  config: UnifiedEngineConfig;
  result: UnifiedEngineResult;
  onUpdateSlot: (slotId: GearSlotId, patch: Partial<GearSlotConfig>) => void;
  onChangeAllSlots: (nextSlots: GearSlotConfig[]) => void;
  onSelectSlotId: (slotId: GearSlotId) => void;
  onClose: () => void;
}

const LEFT_TABS: { id: GearInfoTab; label: string }[] = [
  { id: 'equip', label: 'Equip' },
  { id: 'upgrade', label: 'Upgrade' },
  { id: 'reforge', label: 'Reforge' },
  { id: 'augment', label: 'Augment' },
  { id: 'enchance', label: 'Enchance' },
  { id: 'rune', label: 'Rune' },
];

const INPUT_CLASS =
  'w-full rounded-xl border border-[var(--border-line)] bg-[var(--bg-subtle)] px-3 py-2 text-xs text-[var(--text-main)] transition-colors focus:border-[var(--accent)] focus:bg-[var(--bg-surface)] focus:outline-none';

export function GearInfoModal({
  isOpen,
  slotId,
  config,
  result,
  onUpdateSlot,
  onChangeAllSlots,
  onSelectSlotId,
  onClose,
}: GearInfoModalProps) {
  const [activeTab, setActiveTab] = useState<GearInfoTab>('equip');

  useEffect(() => {
    if (!isOpen) return;
    setActiveTab('equip');
  }, [isOpen, slotId]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const slot = config.gearSlots.find((s) => s.slotId === slotId) ?? config.gearSlots[0];
  const slotMeta = SLOT_META[slot.slotId];
  const breakdown = result.slots.find((s) => s.slotId === slot.slotId)!;
  const gearMeta = getGearDisplayMeta(slot, config.character, config.gearSlots);
  const gearAvatarMeta = getGearAvatarMeta(slot, config.character);

  const slotQuality: 0 | 1 = slot.category === 'normal' && slot.rarity === 16 ? (slot.qualityLv ?? 0) : 0;
  const masterLookup = lookupGearBaseStats(
    slot.slotId,
    slot.category,
    slot.rarity,
    slot.equipmentLv,
    slotQuality
  );
  const effectiveEnhancementLv = clampEnhancementToGearLevel(slot.enhancementLv, slot.equipmentLv);

  const previewCoeff = breakdown.reinforcementCoeff;
  const previewBaseLv0 = slot.enabled ? breakdown.baseValueLv0 : masterLookup.baseValueLv0;
  const previewEnhancedBase = slot.enabled
    ? breakdown.enhancedBaseValue
    : Math.floor(masterLookup.baseValueLv0 * previewCoeff);
  const previewAddTotal = slot.enabled ? breakdown.additionalParamTotal : masterLookup.additionalTotal;
  const previewAllocated = slot.enabled
    ? breakdown.refinementAllocated
    : slot.refinement.mode === 'flat' && slot.refinement.flatValues
    ? {
        1: slot.refinement.flatValues.str,
        2: slot.refinement.flatValues.dex,
        3: slot.refinement.flatValues.mag,
        4: slot.refinement.flatValues.sta,
      }
    : allocateRefinement(masterLookup.additionalTotal, slot.refinement);

  const previewPP =
    Math.floor(masterLookup.baseValueLv0 * slotMeta.performanceFactor) +
    Math.floor(masterLookup.additionalTotal * 2.5);

  const holyStatLabel = BATTLE_PARAM_META[breakdown.holyAugment.paramId].label;
  const darkStatLabel = BATTLE_PARAM_META[breakdown.darkAugment.paramId].label;
  const validLevels = getAvailableEquipmentLevels(slot.category, slot.rarity, slotQuality);
  const awakenOptions = getAwakenOptionsForCategory(slot.category);
  const currentAwakenIndex = awakenOptions.findIndex(
    (opt) => opt.rarity === slot.rarity && opt.qualityLv === slotQuality
  );
  const nextAwakenOption =
    currentAwakenIndex >= 0 && currentAwakenIndex < awakenOptions.length - 1
      ? awakenOptions[currentAwakenIndex + 1]
      : null;

  const allowedRunes = masterData.runes.filter((r) => r.isAttack === slotMeta.isAttackRuneSide);

  const handleSetEnhancement = (rawVal: number) => {
    const clamped = clampEnhancementToGearLevel(rawVal, slot.equipmentLv);
    onUpdateSlot(slot.slotId, { enhancementLv: clamped });
  };

  const handleRandomReforge = () => {
    const randomized = randomizeRefinementWazu(masterLookup.additionalTotal);
    onUpdateSlot(slot.slotId, {
      refinement: {
        mode: 'flat',
        strPct: randomized.strPct,
        dexPct: randomized.dexPct,
        magPct: randomized.magPct,
        staPct: randomized.staPct,
        flatValues: {
          str: randomized.str,
          dex: randomized.dex,
          mag: randomized.mag,
          sta: randomized.sta,
        },
      },
    });
  };

  const handlePresetReforge = (preset: 'max60' | 'even25') => {
    const main = JOB_TO_MAIN_PARAM[config.character.job];
    const ratio =
      preset === 'even25'
        ? { strPct: 25, dexPct: 25, magPct: 25, staPct: 25 }
        : {
            strPct: main === 1 ? 60 : 5,
            dexPct: main === 2 ? 60 : 5,
            magPct: main === 3 ? 60 : 5,
            staPct: 30,
          };
    const alloc = allocateRefinement(masterLookup.additionalTotal, ratio);
    onUpdateSlot(slot.slotId, {
      refinement: {
        mode: slot.refinement.mode ?? 'pct',
        ...ratio,
        flatValues: { str: alloc[1], dex: alloc[2], mag: alloc[3], sta: alloc[4] },
      },
    });
  };

  const hasCharExclusive = characterHasExclusiveWeapon(config.character.id);
  const isExclusiveWeapon = slot.slotId === 1 && slot.category === 'exclusive' && hasCharExclusive;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 sm:p-6 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="gear-info-modal-title"
        className="relative flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-2xl"
      >
        {/* Top bar of modal */}
        <div className="flex items-center justify-between gap-3 border-b border-[var(--border-line)] px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`h-8 w-8 shrink-0 overflow-hidden rounded-lg border-2 bg-transparent ${gearAvatarMeta.rarityStyle.borderClass}`}
            >
              <GearAvatar
                slot={slot}
                character={config.character}
                alt=""
                size="card"
                dimWhenUnequipped
              />
            </div>
            <h2
              id="gear-info-modal-title"
              className="text-sm font-bold text-[var(--text-main)] truncate"
            >
              Info Gear · {slotMeta.name}
            </h2>
            <select
              aria-label="Ganti slot gear"
              value={slot.slotId}
              onChange={(e) => onSelectSlotId(Number(e.target.value) as GearSlotId)}
              className="rounded-lg border border-[var(--border-line)] bg-[var(--bg-subtle)] px-2.5 py-1 text-xs font-medium text-[var(--text-main)] focus:border-[var(--accent)] focus:outline-none cursor-pointer"
            >
              {([1, 2, 3, 4, 5, 6] as GearSlotId[]).map((id) => (
                <option key={id} value={id}>
                  {SLOT_META[id].name}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Info Gear"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--border-line)] bg-[var(--bg-subtle)] text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--text-main)] cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Body matching INFO_GEAR sketch: Left 6 vertical buttons + Right content pane */}
        <div className="flex flex-1 flex-col overflow-hidden md:flex-row">
          {/* Left sidebar: Equip, Upgrade, Reforge, Augment, Enchance, Rune */}
          <aside
            aria-label="Menu Info Gear"
            className="flex shrink-0 gap-1.5 overflow-x-auto border-b border-[var(--border-line)] bg-[var(--bg-subtle)]/45 p-3 md:w-44 md:flex-col md:border-b-0 md:border-r md:p-4"
          >
            {LEFT_TABS.map((t) => {
              const active = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`min-h-[40px] rounded-xl border px-3.5 py-2 text-left text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                      : 'border-[var(--border-line)] bg-[var(--bg-surface)] text-[var(--text-main)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-hover)]'
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </aside>

          {/* Right detail pane */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6">
            {activeTab === 'equip' && (
              <div className="space-y-4">
                {/* Top Header: LV + Upg box + Nama / Rarity / Total Performance Point / Set */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex items-start gap-4">
                    <div
                      className={`relative flex h-20 w-20 shrink-0 overflow-hidden rounded-xl border-[3px] bg-transparent font-mono tabular-nums ${gearAvatarMeta.rarityStyle.borderClass}`}
                    >
                      <GearAvatar
                        slot={slot}
                        character={config.character}
                        alt={gearMeta.gearName}
                        size="card"
                        dimWhenUnequipped
                      />
                      <span className="pointer-events-none absolute left-1 top-1 z-10 rounded bg-[#1b1614]/75 px-1 py-0.5 text-[10px] font-semibold leading-none text-white">
                        LV {slot.equipmentLv}
                      </span>
                      <span className="pointer-events-none absolute bottom-1 right-1 z-10 rounded bg-[#1b1614]/80 px-1 py-0.5 text-[11px] font-bold leading-none text-[#ffe29a]">
                        +{effectiveEnhancementLv}
                      </span>
                    </div>

                    <div className="space-y-1 text-xs">
                      <div className="font-display text-base font-bold text-[var(--text-main)]">
                        {gearMeta.gearName}
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-[var(--text-muted)]">
                        <span>Rarity:</span>
                        <span className="font-mono font-semibold text-[var(--text-main)]">
                          {gearMeta.rarityLabel}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-[var(--text-muted)]">
                        <span>Total Performance Point:</span>
                        <span className="font-mono font-semibold text-[var(--accent-text)] tabular-nums">
                          {previewPP.toLocaleString('en-US')}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-[var(--text-muted)]">
                        <span>Set:</span>
                        <span className="font-semibold text-[var(--text-main)]">
                          {gearMeta.setName}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Quick Equip/Unequip & Category Selector */}
                  <div className="flex flex-wrap items-center gap-2 sm:flex-col sm:items-end">
                    <button
                      type="button"
                      onClick={() => onUpdateSlot(slot.slotId, { enabled: !slot.enabled })}
                      className={`min-h-[38px] rounded-xl px-4 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        slot.enabled
                          ? 'border border-[var(--danger-border)] bg-[var(--danger-soft)] text-[var(--danger-text)] hover:opacity-90'
                          : 'bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)]'
                      }`}
                    >
                      {slot.enabled ? 'Lepas Gear' : 'Pasang Gear'}
                    </button>

                      <select
                        aria-label="Pilih tipe gear"
                        value={
                          slot.category === 'exclusive' && !hasCharExclusive
                            ? 'series'
                            : slot.category
                        }
                        onChange={(e) => {
                          const nextCat = e.target.value as GearCategory;
                          const nextRarity: RarityFlag =
                            nextCat === 'normal' && slot.rarity > 16
                              ? 16
                              : nextCat === 'exclusive' && slot.rarity < 128
                              ? 128
                              : nextCat === 'series' && slot.rarity < 32
                              ? 128
                              : slot.rarity;
                          const nextLvs = getAvailableEquipmentLevels(nextCat, nextRarity, 0);
                          const nextLv = nextLvs.includes(slot.equipmentLv)
                            ? slot.equipmentLv
                            : nextLvs[0] ?? 180;
                          onUpdateSlot(slot.slotId, {
                            category: nextCat,
                            rarity: nextRarity,
                            qualityLv: 0,
                            equipmentLv: nextLv,
                            enhancementLv: clampEnhancementToGearLevel(slot.enhancementLv, nextLv),
                          });
                        }}
                        className="rounded-xl border border-[var(--border-line)] bg-[var(--bg-subtle)] px-2.5 py-1.5 text-xs text-[var(--text-main)] focus:border-[var(--accent)] focus:outline-none cursor-pointer"
                      >
                        {slot.slotId === 1 && hasCharExclusive && (
                          <option value="exclusive">Exclusive Weapon</option>
                        )}
                        <option value="series">Series Set Gear</option>
                        <option value="normal">Normal (D–S)</option>
                      </select>
                      {slot.slotId === 1 && !hasCharExclusive && (
                        <span className="text-[10px] text-[var(--text-faint)] sm:text-right">
                          {config.character.nameEn} tidak memiliki Exclusive Weapon.
                        </span>
                      )}
                  </div>
                </div>

                {/* Section 1: Base effect */}
                <div className="border-t border-[var(--border-line)] pt-3.5 space-y-1.5">
                  <div className="text-xs font-semibold text-[var(--text-muted)]">Base effect</div>
                  <div className="flex items-center justify-between font-mono text-sm font-bold text-[var(--text-main)] tabular-nums">
                    <span>{slotMeta.primaryStatLabel}</span>
                    <span>+{previewEnhancedBase.toLocaleString('en-US')}</span>
                  </div>
                  {!slot.enabled && (
                    <div className="text-[11px] text-[var(--text-faint)]">
                      Gear belum terpasang — pratinjau nilai dihitung dari level &amp; upgrade saat ini.
                    </div>
                  )}
                </div>

                {/* Section 2: Bonus effect (4 Potensial stats) */}
                <div className="border-t border-[var(--border-line)] pt-3.5 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[var(--text-muted)]">Bonus effect</span>
                    <span className="font-mono text-[11px] text-[var(--text-faint)] tabular-nums">
                      Total +{previewAddTotal.toLocaleString('en-US')}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-x-6 gap-y-1.5 font-mono text-xs tabular-nums sm:grid-cols-4">
                    {(
                      [
                        [1, 'STR'],
                        [2, 'DEX'],
                        [3, 'MAG'],
                        [4, 'STA'],
                      ] as const
                    ).map(([id, label]) => (
                      <div key={id} className="flex items-center justify-between gap-2">
                        <span className="text-[var(--text-muted)]">{label}</span>
                        <span className="font-semibold text-[var(--text-main)]">
                          +{previewAllocated[id].toLocaleString('en-US')}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Section 3: Aug stat */}
                <div className="border-t border-[var(--border-line)] pt-3.5 space-y-2">
                  <div className="text-xs font-semibold text-[var(--text-muted)]">Aug stat</div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 text-xs font-mono tabular-nums">
                    <div className="flex items-center justify-between rounded-xl bg-[var(--bg-subtle)]/70 px-3 py-2">
                      <span className="text-[var(--warm-text)]">
                        Holy Lv {slot.holyAugmentLv} · {holyStatLabel}
                      </span>
                      <span className="font-semibold text-[var(--text-main)]">
                        +{(breakdown.holyAugment.valueBp / 100).toFixed(1)}%
                      </span>
                    </div>
                    <div className="flex items-center justify-between rounded-xl bg-[var(--bg-subtle)]/70 px-3 py-2">
                      <span className="text-[var(--accent-text)]">
                        Dark Lv {slot.darkAugmentLv} · {darkStatLabel}
                      </span>
                      <span className="font-semibold text-[var(--text-main)]">
                        +{breakdown.darkAugment.valueFlat.toLocaleString('en-US')}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Section 4: Gear set effect */}
                <div className="border-t border-[var(--border-line)] pt-3.5 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[var(--text-muted)]">Gear set effect</span>
                    <span className="font-mono text-[11px] text-[var(--text-main)] tabular-nums">
                      {gearMeta.setName} ({gearMeta.equippedSetCount}/6)
                    </span>
                  </div>
                  {gearMeta.setTiers.length > 0 ? (
                    <div className="space-y-1.5 text-xs">
                      {gearMeta.setTiers.map((tier) => (
                        <div
                          key={tier.requiredCount}
                          className={`flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 font-mono tabular-nums ${
                            tier.active
                              ? 'bg-[var(--positive-soft)] text-[var(--positive-text)] font-semibold'
                              : 'bg-[var(--bg-subtle)]/50 text-[var(--text-faint)]'
                          }`}
                        >
                          <span>
                            {tier.requiredCount}pc: {tier.description}
                          </span>
                          <span>{tier.active ? 'Aktif' : 'Belum aktif'}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-xs text-[var(--text-faint)]">
                      Gear Normal tidak memiliki efek Set.
                    </div>
                  )}
                </div>

                {/* Section 5: Unique passive effect (ONLY if Exclusive Weapon) */}
                {isExclusiveWeapon && (
                  <div className="border-t border-[var(--border-line)] pt-3.5 space-y-1.5">
                    <div className="text-xs font-semibold text-[var(--warm-text)]">
                      Unique passive effect
                    </div>
                    {result.exclusivePassiveSummary ? (
                      <div className="rounded-xl bg-[var(--warm-soft)] px-3 py-2 text-xs">
                        <div className="font-semibold text-[var(--text-main)]">
                          {result.exclusivePassiveSummary.characterName} ({result.exclusivePassiveSummary.tierMemo})
                        </div>
                        <div className="mt-1 font-mono text-[var(--warm-text)] tabular-nums">
                          {result.exclusivePassiveSummary.effects.join(' · ')}
                        </div>
                      </div>
                    ) : (
                      <div className="text-xs text-[var(--text-muted)]">
                        {slot.enabled
                          ? `${config.character.nameEn} belum memiliki pasif Exclusive khusus di Master table.`
                          : 'Pasang Exclusive Weapon untuk mengaktifkan Unique passive effect.'}
                      </div>
                    )}
                  </div>
                )}

                {/* Section 6: Runes */}
                <div className="border-t border-[var(--border-line)] pt-3.5 space-y-2">
                  <div className="text-xs font-semibold text-[var(--text-muted)]">Runes</div>
                  <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 text-xs font-mono tabular-nums">
                    {slot.runes.map((socket, idx) => {
                      const runeDef = socket.categoryId
                        ? masterData.runes.find((r) => r.categoryId === socket.categoryId)
                        : null;
                      const val =
                        runeDef && socket.lv >= 1
                          ? runeDef.values[Math.min(15, Math.max(1, socket.lv)) - 1] ?? 0
                          : 0;
                      return (
                        <div
                          key={idx}
                          className="flex items-center justify-between rounded-lg bg-[var(--bg-subtle)]/65 px-2.5 py-1.5"
                        >
                          <span className={runeDef ? 'text-[var(--text-main)]' : 'text-[var(--text-faint)]'}>
                            {runeDef ? `${runeDef.name} Lv ${socket.lv}` : `Socket ${idx + 1}: Kosong`}
                          </span>
                          {runeDef && (
                            <span className="font-semibold text-[var(--accent-text)]">
                              +{val.toLocaleString('en-US')}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'upgrade' && (
              <div className="space-y-5">
                <div className="space-y-1">
                  <h3 className="text-sm font-bold text-[var(--text-main)]">
                    Upgrade / Enchantment ({slotMeta.name})
                  </h3>
                  <p className="text-xs text-[var(--text-muted)]">
                    Level upgrade maksimal mengikuti Level Gear saat ini (+0 hingga +{slot.equipmentLv}).
                  </p>
                </div>

                <div className="rounded-xl border border-[var(--border-line)] bg-[var(--bg-subtle)]/65 p-4 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[var(--text-muted)]">Base Effect ({slotMeta.primaryStatLabel})</span>
                    <span className="font-mono text-[var(--text-faint)] tabular-nums">
                      Lv0: {previewBaseLv0.toLocaleString('en-US')} × {previewCoeff.toFixed(4)}
                    </span>
                  </div>
                  <div className="font-mono text-2xl font-bold text-[var(--accent-text)] tabular-nums">
                    +{previewEnhancedBase.toLocaleString('en-US')}
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label
                      htmlFor="gear-upgrade-input"
                      className="text-xs font-semibold text-[var(--text-main)]"
                    >
                      Nilai Upgrade (0 – {slot.equipmentLv})
                    </label>
                    <span className="font-mono text-xs text-[var(--text-muted)] tabular-nums">
                      Saat ini: +{effectiveEnhancementLv} / +{slot.equipmentLv}
                    </span>
                  </div>

                  <input
                    id="gear-upgrade-input"
                    type="number"
                    min={0}
                    max={Math.min(1000, slot.equipmentLv)}
                    value={effectiveEnhancementLv}
                    onChange={(e) => handleSetEnhancement(Number(e.target.value) || 0)}
                    className={`font-mono text-sm font-bold tabular-nums ${INPUT_CLASS}`}
                  />

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleSetEnhancement(effectiveEnhancementLv - 10)}
                      className="min-h-[38px] rounded-xl border border-[var(--border-line)] bg-[var(--bg-subtle)] px-3 py-1.5 font-mono text-xs font-semibold text-[var(--text-main)] hover:bg-[var(--bg-hover)] cursor-pointer"
                    >
                      -10
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSetEnhancement(effectiveEnhancementLv + 1)}
                      className="min-h-[38px] rounded-xl border border-[var(--border-line)] bg-[var(--bg-subtle)] px-3 py-1.5 font-mono text-xs font-semibold text-[var(--text-main)] hover:bg-[var(--bg-hover)] cursor-pointer"
                    >
                      +1
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSetEnhancement(effectiveEnhancementLv + 10)}
                      className="min-h-[38px] rounded-xl bg-[var(--accent)] px-3.5 py-1.5 font-mono text-xs font-semibold text-white hover:bg-[var(--accent-hover)] cursor-pointer"
                    >
                      +10
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSetEnhancement(slot.equipmentLv)}
                      className="min-h-[38px] rounded-xl border border-[var(--accent)]/40 bg-[var(--accent-soft)] px-3.5 py-1.5 font-mono text-xs font-semibold text-[var(--accent-text)] hover:opacity-90 cursor-pointer"
                    >
                      Max (+{Math.min(1000, slot.equipmentLv)})
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSetEnhancement(0)}
                      className="min-h-[38px] rounded-xl border border-[var(--border-line)] bg-[var(--bg-subtle)] px-3 py-1.5 font-mono text-xs text-[var(--text-muted)] hover:bg-[var(--bg-hover)] cursor-pointer"
                    >
                      Reset (+0)
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'reforge' && (() => {
              const isFlatMode = slot.refinement.mode === 'flat';
              const maxPerStat = Math.floor(previewAddTotal * 0.6);
              const flatValues = slot.refinement.flatValues ?? {
                str: previewAllocated[1],
                dex: previewAllocated[2],
                mag: previewAllocated[3],
                sta: previewAllocated[4],
              };
              const flatSum = flatValues.str + flatValues.dex + flatValues.mag + flatValues.sta;

              return (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-bold text-[var(--text-main)]">
                        Reforge / Refinement
                      </h3>
                      <p className="text-xs text-[var(--text-muted)] font-mono tabular-nums">
                        Total Pool: +{previewAddTotal.toLocaleString('en-US')} · Maks/Stat (60%):{' '}
                        {maxPerStat.toLocaleString('en-US')}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={handleRandomReforge}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[var(--accent)] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[var(--accent-hover)] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Dices className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Acak Reforge</span>
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <div className="flex rounded-lg bg-[var(--bg-subtle)] p-1 text-xs">
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateSlot(slot.slotId, {
                            refinement: { ...slot.refinement, mode: 'pct' },
                          })
                        }
                        className={`rounded-md px-2.5 py-1 font-medium cursor-pointer ${
                          !isFlatMode
                            ? 'bg-[var(--bg-surface)] text-[var(--text-main)] shadow-xs'
                            : 'text-[var(--text-muted)]'
                        }`}
                      >
                        Rasio %
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateSlot(slot.slotId, {
                            refinement: {
                              ...slot.refinement,
                              mode: 'flat',
                              flatValues: slot.refinement.flatValues ?? {
                                str: previewAllocated[1],
                                dex: previewAllocated[2],
                                mag: previewAllocated[3],
                                sta: previewAllocated[4],
                              },
                            },
                          })
                        }
                        className={`rounded-md px-2.5 py-1 font-medium cursor-pointer ${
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
                      onClick={() => handlePresetReforge('max60')}
                      className="rounded-xl border border-[var(--border-line)] bg-[var(--bg-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--text-main)] hover:bg-[var(--bg-hover)] cursor-pointer"
                    >
                      Max Job (60%)
                    </button>
                    <button
                      type="button"
                      onClick={() => handlePresetReforge('even25')}
                      className="rounded-xl border border-[var(--border-line)] bg-[var(--bg-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--text-main)] hover:bg-[var(--bg-hover)] cursor-pointer"
                    >
                      Rata 25%
                    </button>
                  </div>

                  {/* 4 vertical rows: STR, DEX, MAG, STA */}
                  <div className="space-y-2.5">
                    {(
                      [
                        ['strPct', 'str', 1, 'STR'],
                        ['dexPct', 'dex', 2, 'DEX'],
                        ['magPct', 'mag', 3, 'MAG'],
                        ['staPct', 'sta', 4, 'STA'],
                      ] as const
                    ).map(([pctKey, flatKey, paramId, label]) => {
                      const val = previewAllocated[paramId];
                      const actualPct =
                        previewAddTotal > 0 ? ((val / previewAddTotal) * 100).toFixed(1) : '0.0';
                      return (
                        <div
                          key={pctKey}
                          className="flex flex-col gap-2 rounded-xl border border-[var(--border-line)] bg-[var(--bg-subtle)]/50 p-3 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div className="flex items-center justify-between gap-4 sm:w-44">
                            <span className="font-mono text-xs font-bold text-[var(--text-main)]">
                              {label}
                            </span>
                            <span className="font-mono text-xs font-semibold text-[var(--accent-text)] tabular-nums">
                              +{val.toLocaleString('en-US')} ({actualPct}%)
                            </span>
                          </div>

                          <div className="flex items-center gap-2 sm:w-56">
                            {isFlatMode ? (
                              <input
                                type="number"
                                aria-label={`Reforge Flat ${label}`}
                                min={0}
                                value={flatValues[flatKey]}
                                onChange={(e) => {
                                  const nextFlat = {
                                    ...flatValues,
                                    [flatKey]: Math.max(0, Math.floor(Number(e.target.value) || 0)),
                                  };
                                  onUpdateSlot(slot.slotId, {
                                    refinement: {
                                      ...slot.refinement,
                                      mode: 'flat',
                                      flatValues: nextFlat,
                                    },
                                  });
                                }}
                                className={`font-mono tabular-nums ${INPUT_CLASS}`}
                              />
                            ) : (
                              <input
                                type="number"
                                aria-label={`Reforge Persen ${label}`}
                                min={0}
                                max={100}
                                step="0.1"
                                value={slot.refinement[pctKey]}
                                onChange={(e) =>
                                  onUpdateSlot(slot.slotId, {
                                    refinement: {
                                      ...slot.refinement,
                                      [pctKey]: Math.max(0, Math.min(100, Number(e.target.value) || 0)),
                                    },
                                  })
                                }
                                className={`font-mono tabular-nums ${INPUT_CLASS}`}
                              />
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {isFlatMode && (
                    <div className="text-xs font-mono text-[var(--text-muted)] tabular-nums">
                      Total Input Flat: {flatSum.toLocaleString('en-US')} /{' '}
                      {previewAddTotal.toLocaleString('en-US')}
                    </div>
                  )}
                </div>
              );
            })()}

            {activeTab === 'augment' && (
              <div className="space-y-5">
                <div>
                  <h3 className="text-sm font-bold text-[var(--text-main)]">
                    Augment ({slotMeta.name})
                  </h3>
                  <p className="text-xs text-[var(--text-muted)]">
                    Atur Holy Effect (persentase) dan Dark Effect (nilai tetap) dari Lv 0 hingga Lv 40.
                  </p>
                </div>

                {/* Holy Effect */}
                <div className="rounded-xl border border-[var(--border-line)] bg-[var(--bg-subtle)]/55 p-4 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[var(--warm-text)]">
                      Holy Effect · {holyStatLabel} (Lv {slot.holyAugmentLv}/40)
                    </span>
                    <span className="font-mono font-bold text-[var(--text-main)] tabular-nums">
                      +{(breakdown.holyAugment.valueBp / 100).toFixed(2)}%
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <input
                      type="range"
                      aria-label="Holy Augment Slider"
                      min={0}
                      max={40}
                      value={slot.holyAugmentLv}
                      onChange={(e) =>
                        onUpdateSlot(slot.slotId, { holyAugmentLv: Number(e.target.value) })
                      }
                      className="flex-1 accent-[var(--warm)]"
                    />
                    <input
                      type="number"
                      aria-label="Holy Augment Level"
                      min={0}
                      max={40}
                      value={slot.holyAugmentLv}
                      onChange={(e) =>
                        onUpdateSlot(slot.slotId, {
                          holyAugmentLv: Math.max(0, Math.min(40, Math.floor(Number(e.target.value) || 0))),
                        })
                      }
                      className="w-16 rounded-xl border border-[var(--border-line)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-center font-mono text-xs font-bold text-[var(--text-main)] tabular-nums"
                    />
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => onUpdateSlot(slot.slotId, { holyAugmentLv: 0 })}
                      className="rounded-lg border border-[var(--border-line)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs text-[var(--text-muted)] hover:text-[var(--text-main)] cursor-pointer"
                    >
                      Lv 0
                    </button>
                    <button
                      type="button"
                      onClick={() => onUpdateSlot(slot.slotId, { holyAugmentLv: 40 })}
                      className="rounded-lg border border-[var(--border-line)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--warm-text)] hover:bg-[var(--bg-hover)] cursor-pointer"
                    >
                      Max Lv 40
                    </button>
                  </div>
                </div>

                {/* Dark Effect */}
                <div className="rounded-xl border border-[var(--border-line)] bg-[var(--bg-subtle)]/55 p-4 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[var(--accent-text)]">
                      Dark Effect · {darkStatLabel} (Lv {slot.darkAugmentLv}/40)
                    </span>
                    <span className="font-mono font-bold text-[var(--text-main)] tabular-nums">
                      +{breakdown.darkAugment.valueFlat.toLocaleString('en-US')}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <input
                      type="range"
                      aria-label="Dark Augment Slider"
                      min={0}
                      max={40}
                      value={slot.darkAugmentLv}
                      onChange={(e) =>
                        onUpdateSlot(slot.slotId, { darkAugmentLv: Number(e.target.value) })
                      }
                      className="flex-1 accent-[var(--accent)]"
                    />
                    <input
                      type="number"
                      aria-label="Dark Augment Level"
                      min={0}
                      max={40}
                      value={slot.darkAugmentLv}
                      onChange={(e) =>
                        onUpdateSlot(slot.slotId, {
                          darkAugmentLv: Math.max(0, Math.min(40, Math.floor(Number(e.target.value) || 0))),
                        })
                      }
                      className="w-16 rounded-xl border border-[var(--border-line)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-center font-mono text-xs font-bold text-[var(--text-main)] tabular-nums"
                    />
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => onUpdateSlot(slot.slotId, { darkAugmentLv: 0 })}
                      className="rounded-lg border border-[var(--border-line)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs text-[var(--text-muted)] hover:text-[var(--text-main)] cursor-pointer"
                    >
                      Lv 0
                    </button>
                    <button
                      type="button"
                      onClick={() => onUpdateSlot(slot.slotId, { darkAugmentLv: 40 })}
                      className="rounded-lg border border-[var(--border-line)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--accent-text)] hover:bg-[var(--bg-hover)] cursor-pointer"
                    >
                      Max Lv 40
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'enchance' && (
              <div className="space-y-5">
                <div>
                  <h3 className="text-sm font-bold text-[var(--text-main)]">
                    Enchance · Level Gear &amp; Awaken Gear
                  </h3>
                  <p className="text-xs text-[var(--text-muted)]">
                    Naikkan Level Gear atau lakukan Awaken Gear (misalnya Satan → Michael → Metatron).
                  </p>
                </div>

                {/* Gear Level */}
                <div className="rounded-xl border border-[var(--border-line)] bg-[var(--bg-subtle)]/55 p-4 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[var(--text-main)]">Level Gear</span>
                    <span className="font-mono text-[var(--accent-text)] font-bold tabular-nums">
                      Lv {slot.equipmentLv}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      aria-label="Pilih Level Gear"
                      value={slot.equipmentLv}
                      onChange={(e) =>
                        onUpdateSlot(slot.slotId, updateSlotEquipmentLevel(slot, Number(e.target.value)))
                      }
                      className={`flex-1 font-mono tabular-nums cursor-pointer ${INPUT_CLASS}`}
                    >
                      {validLevels.map((lv) => (
                        <option key={lv} value={lv}>
                          Lv {lv}
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      onClick={() => {
                        const idx = validLevels.indexOf(slot.equipmentLv);
                        if (idx > 0) {
                          onUpdateSlot(
                            slot.slotId,
                            updateSlotEquipmentLevel(slot, validLevels[idx - 1])
                          );
                        }
                      }}
                      disabled={validLevels.indexOf(slot.equipmentLv) <= 0}
                      className="min-h-[36px] rounded-xl border border-[var(--border-line)] bg-[var(--bg-surface)] px-3 py-1.5 font-mono text-xs font-medium text-[var(--text-main)] hover:bg-[var(--bg-hover)] disabled:opacity-40 cursor-pointer"
                    >
                      Turunkan Lv
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const idx = validLevels.indexOf(slot.equipmentLv);
                        if (idx >= 0 && idx < validLevels.length - 1) {
                          onUpdateSlot(
                            slot.slotId,
                            updateSlotEquipmentLevel(slot, validLevels[idx + 1])
                          );
                        }
                      }}
                      disabled={
                        validLevels.indexOf(slot.equipmentLv) < 0 ||
                        validLevels.indexOf(slot.equipmentLv) >= validLevels.length - 1
                      }
                      className="min-h-[36px] rounded-xl bg-[var(--accent)] px-3 py-1.5 font-mono text-xs font-semibold text-white hover:bg-[var(--accent-hover)] disabled:opacity-40 cursor-pointer"
                    >
                      Naikkan Lv
                    </button>
                  </div>
                </div>

                {/* Awaken Gear */}
                <div className="rounded-xl border border-[var(--border-line)] bg-[var(--bg-subtle)]/55 p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="text-xs font-semibold text-[var(--text-main)]">
                        Awaken Gear (Evolusi Rarity &amp; Set)
                      </div>
                      <div className="text-[11px] text-[var(--text-muted)]">
                        Saat ini: {gearMeta.rarityLabel} · {gearMeta.setName}
                      </div>
                    </div>

                    {nextAwakenOption && (
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateSlot(
                            slot.slotId,
                            awakenSlotRarity(slot, nextAwakenOption.rarity, nextAwakenOption.qualityLv)
                          )
                        }
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[var(--accent)] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[var(--accent-hover)] whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Awaken → {nextAwakenOption.shortLabel}</span>
                      </button>
                    )}
                  </div>

                  {slot.category === 'normal' && (
                    <div className="rounded-lg border border-[var(--border-line)] bg-[var(--bg-surface)] px-3 py-2 text-[11px] text-[var(--text-muted)]">
                      Normal Rank <strong className="text-[var(--text-main)]">S (Biasa)</strong> memiliki base ATK/DEF standar, sedangkan{' '}
                      <strong className="text-[var(--warm-text)]">S (Medali)</strong> memberi{' '}
                      <strong className="font-mono text-[var(--text-main)]">+10%</strong> Base Stat, Additional Parameter, dan Performance Point.
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {awakenOptions.map((opt) => {
                      const active = slot.rarity === opt.rarity && slotQuality === opt.qualityLv;
                      const isMedalOpt = opt.rarity === 16 && opt.qualityLv === 1;
                      return (
                        <button
                          key={`${opt.rarity}-${opt.qualityLv}`}
                          type="button"
                          onClick={() =>
                            onUpdateSlot(slot.slotId, awakenSlotRarity(slot, opt.rarity, opt.qualityLv))
                          }
                          className={`inline-flex items-center justify-between gap-1.5 rounded-xl border px-3 py-2 text-left text-xs font-semibold transition-colors cursor-pointer ${
                            active
                              ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-text)]'
                              : 'border-[var(--border-line)] bg-[var(--bg-surface)] text-[var(--text-main)] hover:border-[var(--border-strong)]'
                          }`}
                        >
                          <span>{opt.label}</span>
                          {isMedalOpt && (
                            <Award className="h-3.5 w-3.5 shrink-0 text-[var(--warm-text)]" aria-hidden="true" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'rune' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-[var(--text-main)]">
                      Runes · {slotMeta.isAttackRuneSide ? 'Attack Side' : 'Defense Side'}
                    </h3>
                    <p className="text-xs text-[var(--text-muted)]">
                      Maksimal 4 socket per gear. Tipe rune tidak dapat duplikat pada slot yang sama.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        const template = slotMeta.isAttackRuneSide
                          ? QUICK_ATTACK_RUNES
                          : QUICK_DEFENSE_RUNES;
                        onUpdateSlot(slot.slotId, {
                          runes: template.map((r) => ({ ...r })) as GearSlotConfig['runes'],
                        });
                      }}
                      className="rounded-xl border border-[var(--border-line)] bg-[var(--bg-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--text-main)] hover:bg-[var(--bg-hover)] cursor-pointer"
                    >
                      Isi Meta Lv9
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const isAtk = slotMeta.isAttackRuneSide;
                        onChangeAllSlots(
                          config.gearSlots.map((s) =>
                            SLOT_META[s.slotId].isAttackRuneSide === isAtk
                              ? {
                                  ...s,
                                  runes: slot.runes.map((r) => ({ ...r })) as GearSlotConfig['runes'],
                                }
                              : s
                          )
                        );
                      }}
                      className="inline-flex items-center gap-1 rounded-xl border border-[var(--accent)]/40 bg-[var(--accent-soft)] px-3 py-1.5 text-xs font-medium text-[var(--accent-text)] hover:opacity-90 cursor-pointer"
                    >
                      <RefreshCw className="h-3 w-3" aria-hidden="true" />
                      <span>Salin ke Sisi Sama</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateSlot(slot.slotId, {
                          runes: [
                            { categoryId: null, lv: 1 },
                            { categoryId: null, lv: 1 },
                            { categoryId: null, lv: 1 },
                            { categoryId: null, lv: 1 },
                          ],
                        })
                      }
                      className="rounded-xl border border-[var(--border-line)] bg-[var(--bg-subtle)] px-3 py-1.5 text-xs text-[var(--text-muted)] hover:text-[var(--text-main)] cursor-pointer"
                    >
                      Kosongkan
                    </button>
                  </div>
                </div>

                <div className="space-y-2.5">
                  {slot.runes.map((socket, idx) => {
                    const usedElsewhere = new Set(
                      slot.runes
                        .filter((_, i) => i !== idx)
                        .map((r) => r.categoryId)
                        .filter(Boolean)
                    );
                    const runeDef = socket.categoryId
                      ? masterData.runes.find((r) => r.categoryId === socket.categoryId)
                      : null;
                    const runeVal =
                      runeDef && socket.lv >= 1
                        ? runeDef.values[Math.min(15, Math.max(1, socket.lv)) - 1] ?? 0
                        : 0;

                    return (
                      <div
                        key={idx}
                        className="flex flex-wrap items-center gap-2 rounded-xl border border-[var(--border-line)] bg-[var(--bg-subtle)]/50 p-2.5"
                      >
                        <span className="w-16 font-mono text-xs text-[var(--text-faint)]">
                          Socket {idx + 1}
                        </span>
                        <select
                          aria-label={`Rune Socket ${idx + 1}`}
                          value={socket.categoryId ?? ''}
                          onChange={(e) => {
                            const nextRunes = [...slot.runes] as GearSlotConfig['runes'];
                            nextRunes[idx] = {
                              ...socket,
                              categoryId: e.target.value ? Number(e.target.value) : null,
                            };
                            onUpdateSlot(slot.slotId, { runes: nextRunes });
                          }}
                          className={`flex-1 min-w-[140px] cursor-pointer ${INPUT_CLASS}`}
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
                          aria-label={`Level Rune Socket ${idx + 1}`}
                          value={socket.lv}
                          disabled={!socket.categoryId}
                          onChange={(e) => {
                            const nextRunes = [...slot.runes] as GearSlotConfig['runes'];
                            nextRunes[idx] = { ...socket, lv: Number(e.target.value) };
                            onUpdateSlot(slot.slotId, { runes: nextRunes });
                          }}
                          className="w-24 rounded-xl border border-[var(--border-line)] bg-[var(--bg-subtle)] px-2.5 py-2 font-mono text-xs text-[var(--text-main)] tabular-nums disabled:opacity-40 cursor-pointer"
                        >
                          {Array.from({ length: 15 }, (_, k) => k + 1).map((lv) => (
                            <option key={lv} value={lv}>
                              Lv {lv}
                            </option>
                          ))}
                        </select>
                        <span className="w-24 text-right font-mono text-xs font-semibold text-[var(--accent-text)] tabular-nums">
                          {runeDef ? `+${runeVal.toLocaleString('en-US')}` : '—'}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
