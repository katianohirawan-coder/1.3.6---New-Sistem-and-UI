import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Bookmark,
  GitCompare,
  Moon,
  RotateCcw,
  Save,
  Sun,
  Trash2,
  X,
} from 'lucide-react';
import { PRESET_LOADOUTS } from '../data/researchCatalog';
import { createEmptyUniversalModifiers } from '../engine/arcanaCalculator';
import { CHARACTERS, ELEMENT_DEFINITIONS, getRaritiesForCharacter } from '../engine/memento';
import {
  GearSlotConfig,
  PartyElementBonusType,
  UnifiedEngineConfig,
  UnifiedEngineResult,
} from '../engine/types';
import { ArcanaPanel } from './sandbox/ArcanaPanel';
import { CharacterAccountPanel } from './sandbox/CharacterAccountPanel';
import { CompareSnapshot, SavedBuildEntry } from './sandbox/constants';
import { GearSlotsPanel } from './sandbox/GearSlotsPanel';
import { ManualOverridePanel } from './sandbox/ManualOverridePanel';

interface GearSandboxViewProps {
  config: UnifiedEngineConfig;
  onChangeConfig: (next: UnifiedEngineConfig) => void;
  result: UnifiedEngineResult;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  compareSnapshot: CompareSnapshot | null;
  onPinCompare: () => void;
  onClearCompare: () => void;
  onOpenBreakdown: () => void;
}

type StepTab = 'character' | 'arcana' | 'gear' | 'manual';

const STORAGE_KEY = 'mm_gear_lab_saved_builds_v1';

export function GearSandboxView({
  config,
  onChangeConfig,
  result,
  theme,
  onToggleTheme,
  compareSnapshot,
  onPinCompare,
  onClearCompare,
  onOpenBreakdown,
}: GearSandboxViewProps) {
  const [stepTab, setStepTab] = useState<StepTab>('character');
  const [savedBuilds, setSavedBuilds] = useState<SavedBuildEntry[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [showSavedDrawer, setShowSavedDrawer] = useState<boolean>(false);
  const [buildNameInput, setBuildNameInput] = useState<string>('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedBuilds));
    } catch {
      // ignore storage quota errors
    }
  }, [savedBuilds]);

  const updateConfig = (patch: Partial<UnifiedEngineConfig>) => {
    onChangeConfig({ ...config, ...patch });
  };

  const selectCharacter = (nextChar: typeof config.character) => {
    const rars = getRaritiesForCharacter(nextChar);
    const matchingRar = rars.find((r) => r.label === config.rarity.label) ?? rars[0];
    updateConfig({
      character: nextChar,
      rarity: matchingRar,
      baseOverride: config.baseOverride.enabled
        ? config.baseOverride
        : { ...config.baseOverride, baseSpeed: nextChar.baseSpeed },
    });
  };

  const applyGearPreset = (presetId: string) => {
    const found = PRESET_LOADOUTS.find((p) => p.id === presetId);
    if (!found) return;
    updateConfig({
      ...(presetId === 'empty-naked'
        ? { partyElementBonus: 'none' as PartyElementBonusType }
        : {}),
      gearSlots: found.slots.map((s) => ({
        ...s,
        runes: [...s.runes] as GearSlotConfig['runes'],
      })),
    });
    if (presetId !== 'empty-naked') {
      setStepTab('gear');
    }
  };

  const handleResetAllClean = () => {
    const defaultChar = CHARACTERS[0];
    const rars = getRaritiesForCharacter(defaultChar);
    const nakedSlots =
      PRESET_LOADOUTS.find((p) => p.id === 'empty-naked')?.slots ?? PRESET_LOADOUTS[0].slots;
    onChangeConfig({
      character: defaultChar,
      rarity: rars[0],
      level: 1,
      subLevel: 0,
      mode: 'account_mirror',
      playerRank: 1,
      arcanaSelections: {},
      manualModifiers: createEmptyUniversalModifiers(),
      baseOverride: {
        enabled: false,
        str: 0,
        dex: 0,
        mag: 0,
        sta: 0,
        baseSpeed: defaultChar.baseSpeed,
      },
      partyElementBonus: 'none',
      exclusiveTierIndex: -1,
      gearSlots: nakedSlots.map((s) => ({
        ...s,
        enabled: false,
        runes: [...s.runes] as GearSlotConfig['runes'],
      })),
      roundingMethod: 'floor_grand',
      defRatioMode: 'screenshot_decimal',
    });
  };

  const handleSaveBuild = () => {
    const trimmed = buildNameInput.trim();
    const defaultLabel = `${config.character.nameEn} ${config.rarity.label} Lv${config.level}`;
    const entry: SavedBuildEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: trimmed || defaultLabel,
      savedAt: new Date().toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      }),
      summary: `${config.character.nameEn} · ${config.rarity.label} · Lv ${config.level}.${config.subLevel} · Rank ${config.playerRank}`,
      cpWithGear: result.combatPower.withGearCp,
      cpWithoutGear: result.combatPower.withoutGearCp,
      config: JSON.parse(JSON.stringify(config)),
    };
    setSavedBuilds((prev) => [entry, ...prev]);
    setBuildNameInput('');
  };

  const handleDeleteBuild = (id: string) => {
    setSavedBuilds((prev) => prev.filter((b) => b.id !== id));
  };

  const enabledGearCount = useMemo(
    () => config.gearSlots.filter((s) => s.enabled).length,
    [config.gearSlots]
  );

  const elementInfo = ELEMENT_DEFINITIONS[config.character.elementType];

  const deltaNum =
    result.combatPower.withGearCp > 0
      ? (result.combatPower.gearDeltaCp / result.combatPower.withGearCp) * 100
      : 0;
  const baseSharePct =
    result.combatPower.withGearCp > 0
      ? Math.max(
          0,
          Math.min(100, (result.combatPower.withoutGearCp / result.combatPower.withGearCp) * 100)
        )
      : 100;

  const compareDiffCp = compareSnapshot
    ? result.combatPower.withGearCp - compareSnapshot.result.combatPower.withGearCp
    : 0;
  const compareDiffPct =
    compareSnapshot && compareSnapshot.result.combatPower.withGearCp > 0
      ? ((compareDiffCp / compareSnapshot.result.combatPower.withGearCp) * 100).toFixed(2)
      : '0.00';

  return (
    <div className="space-y-6">
      {/* Compact Workspace Header & Quick Tools */}
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--border-line)] pb-5 xl:flex-row xl:items-end">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
            <span className="font-semibold text-[var(--text-main)]">{config.character.nameEn}</span>
            <span aria-hidden="true">·</span>
            <span>{config.character.job}</span>
            <span aria-hidden="true">·</span>
            <span>{elementInfo.name}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {config.rarity.label} · Lv {config.level}.{config.subLevel} · Rank {config.playerRank}
            </span>
          </div>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[var(--text-main)] sm:text-3xl">
            Kalkulator Karakter, Gear &amp; Combat Power
          </h1>
        </div>

        {/* Utility Toolbar */}
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Terapkan Preset Gear"
            value=""
            onChange={(e) => {
              if (e.target.value) applyGearPreset(e.target.value);
            }}
            className="rounded-xl border border-[var(--border-line)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-medium text-[var(--text-main)] transition-colors hover:bg-[var(--bg-hover)] cursor-pointer focus:border-[var(--accent)] focus:outline-none"
          >
            <option value="">Terapkan Preset Gear...</option>
            {PRESET_LOADOUTS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={onPinCompare}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-medium transition-all duration-150 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer ${
              compareSnapshot
                ? 'border-[var(--accent)]/40 bg-[var(--accent-soft)] text-[var(--accent-text)]'
                : 'border-[var(--border-line)] bg-[var(--bg-surface)] text-[var(--text-main)] hover:bg-[var(--bg-hover)]'
            }`}
          >
            <GitCompare className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{compareSnapshot ? 'Perbarui Pembanding A' : 'Bandingkan (A/B)'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowSavedDrawer((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-medium transition-all duration-150 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer ${
              showSavedDrawer
                ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                : 'border-[var(--border-line)] bg-[var(--bg-surface)] text-[var(--text-main)] hover:bg-[var(--bg-hover)]'
            }`}
          >
            <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Build Tersimpan ({savedBuilds.length})</span>
          </button>

          <button
            type="button"
            onClick={handleResetAllClean}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-line)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-medium text-[var(--text-muted)] transition-all duration-150 hover:bg-[var(--bg-hover)] hover:text-[var(--text-main)] active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset Awal</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            title={theme === 'dark' ? 'Beralih ke Mode Terang Lembut' : 'Beralih ke Mode Gelap Lembut'}
            aria-label={theme === 'dark' ? 'Mode Terang Lembut' : 'Mode Gelap Lembut'}
            className="inline-flex items-center justify-center rounded-xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-2 text-[var(--text-muted)] transition-all duration-150 hover:bg-[var(--bg-hover)] hover:text-[var(--text-main)] active:scale-[0.97] cursor-pointer"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4 text-[var(--warm-text)]" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4 text-[var(--accent-text)]" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Top Character CP Summary Banner */}
      <section
        aria-label="Ringkasan Combat Power Karakter"
        className="rounded-2xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-5 shadow-[var(--card-shadow)] space-y-4"
      >
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-12 lg:items-center">
          {/* Primary Hero CP */}
          <div className="lg:col-span-4 lg:border-r lg:border-[var(--border-line)] lg:pr-5">
            <div className="text-xs font-medium text-[var(--text-muted)]">
              Total Combat Power Karakter
            </div>
            <div className="mt-1 font-mono text-3xl font-bold tracking-tight text-[var(--text-main)] tabular-nums sm:text-4xl">
              {result.combatPower.withGearCp.toLocaleString('en-US')}
            </div>
            <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)] font-mono tabular-nums">
              <span>{enabledGearCount}/6 slot aktif</span>
              <span aria-hidden="true">·</span>
              <span>{result.arcanaActiveCount} Arcana</span>
              {result.activeSets.length > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[var(--accent-text)]">
                    {result.activeSets.map((s) => `${s.setName} ${s.equippedCount}pc`).join(', ')}
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Gear Contribution */}
          <div className="lg:col-span-3 lg:border-r lg:border-[var(--border-line)] lg:pr-5">
            <div className="text-xs font-medium text-[var(--text-muted)]">
              Total CP Gear (+Delta)
            </div>
            <div className="mt-1 font-mono text-2xl font-bold text-[var(--warm-text)] tabular-nums">
              +{result.combatPower.gearDeltaCp.toLocaleString('en-US')}
            </div>
            <div className="mt-1 font-mono text-xs text-[var(--text-faint)] tabular-nums">
              {deltaNum.toFixed(1)}% kontribusi ke total CP
            </div>
          </div>

          {/* Without Gear & Pure Base */}
          <div className="lg:col-span-3 lg:border-r lg:border-[var(--border-line)] lg:pr-5">
            <div className="text-xs font-medium text-[var(--text-muted)]">
              Baseline Tanpa Gear
            </div>
            <div className="mt-1 font-mono text-2xl font-bold text-[var(--accent-text)] tabular-nums">
              {result.combatPower.withoutGearCp.toLocaleString('en-US')}
            </div>
            <div className="mt-1 font-mono text-xs text-[var(--text-faint)] tabular-nums">
              Pure Base: {result.combatPower.pureBaseCp.toLocaleString('en-US')} · SPD{' '}
              {result.speedWithGear.toLocaleString('en-US')}
            </div>
          </div>

          {/* Action to Detailed Breakdown Page */}
          <div className="lg:col-span-2 flex flex-col justify-center gap-2">
            <button
              type="button"
              onClick={onOpenBreakdown}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-xs font-semibold text-white transition-all duration-150 hover:bg-[var(--accent-hover)] active:scale-[0.98] whitespace-nowrap cursor-pointer"
            >
              <span>Lihat Rincian Stat</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <div className="text-center font-mono text-[11px] text-[var(--text-faint)] tabular-nums">
              BaseSum {result.sumPotentialWithGear.toLocaleString('en-US')}
            </div>
          </div>
        </div>

        {/* Base vs Gear Ratio Bar & Optional A/B Diff */}
        <div className="border-t border-[var(--border-line)] pt-3.5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex-1 space-y-1.5">
            <div className="flex justify-between text-[11px] font-mono text-[var(--text-muted)] tabular-nums">
              <span>Tanpa Gear ({baseSharePct.toFixed(1)}%)</span>
              <span>Kontribusi Gear ({deltaNum.toFixed(1)}%)</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)] flex">
              <div
                className="bg-[var(--accent)] transition-all duration-300"
                style={{ width: `${baseSharePct}%` }}
              />
              <div
                className="bg-[var(--warm)] transition-all duration-300"
                style={{ width: `${100 - baseSharePct}%` }}
              />
            </div>
          </div>

          {compareSnapshot && (
            <div className="flex items-center justify-between gap-3 rounded-xl bg-[var(--bg-subtle)]/80 px-3.5 py-2 text-xs border border-[var(--border-line)] shrink-0">
              <span className="text-[var(--text-muted)]">
                vs <strong className="text-[var(--text-main)]">{compareSnapshot.label}</strong>:
              </span>
              <span
                className={`font-mono font-bold tabular-nums ${
                  compareDiffCp > 0
                    ? 'text-[var(--positive-text)]'
                    : compareDiffCp < 0
                    ? 'text-[var(--danger-text)]'
                    : 'text-[var(--text-muted)]'
                }`}
              >
                {compareDiffCp > 0 ? '+' : ''}
                {compareDiffCp.toLocaleString('en-US')} ({compareDiffCp > 0 ? '+' : ''}
                {compareDiffPct}%)
              </span>
              <button
                type="button"
                onClick={onClearCompare}
                aria-label="Hapus Pembanding"
                className="rounded-lg p-1 text-[var(--text-faint)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-main)] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Collapsible Saved Builds Manager */}
      <AnimatePresence initial={false}>
        {showSavedDrawer && (
          <motion.section
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
            className="rounded-2xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-5 shadow-[var(--card-shadow)] space-y-4"
          >
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-base font-semibold text-[var(--text-main)]">
                  Simpan &amp; Muat Build (Penyimpanan Lokal Browser)
                </h2>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                  Simpan konfigurasi karakter, Arcana, dan 6 slot Gear untuk dimuat ulang atau dibandingkan kapan saja.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={buildNameInput}
                  onChange={(e) => setBuildNameInput(e.target.value)}
                  placeholder={`${config.character.nameEn} ${config.rarity.label} Lv${config.level}`}
                  className="w-56 rounded-xl border border-[var(--border-line)] bg-[var(--bg-subtle)] px-3 py-2 text-xs text-[var(--text-main)] placeholder:text-[var(--text-faint)] focus:border-[var(--accent)] focus:bg-[var(--bg-surface)] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleSaveBuild}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white transition-all hover:bg-[var(--accent-hover)] active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Save className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Simpan</span>
                </button>
              </div>
            </div>

            {savedBuilds.length === 0 ? (
              <div className="rounded-xl bg-[var(--bg-subtle)]/70 px-4 py-5 text-center text-xs text-[var(--text-muted)]">
                Belum ada build tersimpan. Klik <strong className="text-[var(--text-main)]">Simpan</strong> di kanan atas untuk menyimpan konfigurasi saat ini.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {savedBuilds.map((entry) => (
                  <div
                    key={entry.id}
                    className="rounded-xl border border-[var(--border-line)] bg-[var(--bg-subtle)]/55 p-3.5 flex flex-col justify-between gap-3 transition-colors hover:bg-[var(--bg-subtle)]"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="font-semibold text-xs text-[var(--text-main)] truncate">
                          {entry.name}
                        </div>
                        <span className="font-mono text-[11px] text-[var(--text-faint)] shrink-0">
                          {entry.savedAt}
                        </span>
                      </div>
                      <div className="mt-1 text-[11px] text-[var(--text-muted)] truncate">
                        {entry.summary}
                      </div>
                      <div className="mt-1.5 font-mono text-xs font-semibold text-[var(--accent-text)] tabular-nums">
                        CP {entry.cpWithGear.toLocaleString('en-US')}
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-2 border-t border-[var(--border-line)] pt-2.5">
                      <button
                        type="button"
                        onClick={() => onChangeConfig(entry.config)}
                        className="rounded-lg bg-[var(--accent)] px-3 py-1 text-[11px] font-semibold text-white hover:bg-[var(--accent-hover)] cursor-pointer"
                      >
                        Muat Build
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteBuild(entry.id)}
                        aria-label={`Hapus ${entry.name}`}
                        className="rounded-lg p-1.5 text-[var(--text-faint)] hover:bg-[var(--danger-soft)] hover:text-[var(--danger-text)] cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.section>
        )}
      </AnimatePresence>

      {/* Full-Width 4-Step Configuration Editor */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-1.5 shadow-[var(--card-shadow)]">
          {(
            [
              { id: 'character', label: '1. Karakter & Akun' },
              { id: 'arcana', label: `2. Arcana (${result.arcanaActiveCount})` },
              { id: 'gear', label: `3. Gear (${enabledGearCount}/6)` },
              { id: 'manual', label: '4. Override Manual' },
            ] as { id: StepTab; label: string }[]
          ).map((tab) => {
            const active = stepTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStepTab(tab.id)}
                className={`flex-1 min-w-[140px] rounded-xl px-4 py-2.5 text-xs font-semibold transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[var(--accent)] text-white shadow-sm'
                    : 'text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-main)]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="rounded-2xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-6 shadow-[var(--card-shadow)]">
          <AnimatePresence mode="wait">
            <motion.div
              key={stepTab}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.14, ease: 'easeOut' }}
            >
              {stepTab === 'character' && (
                <CharacterAccountPanel
                  config={config}
                  result={result}
                  onUpdateConfig={updateConfig}
                  onSelectCharacter={selectCharacter}
                />
              )}

              {stepTab === 'arcana' && (
                <ArcanaPanel
                  character={config.character}
                  arcanaSelections={config.arcanaSelections}
                  onChangeSelections={(arcanaSelections) => updateConfig({ arcanaSelections })}
                />
              )}

              {stepTab === 'gear' && (
                <GearSlotsPanel
                  character={config.character}
                  gearSlots={config.gearSlots}
                  result={result}
                  onChangeSlots={(gearSlots) => updateConfig({ gearSlots })}
                />
              )}

              {stepTab === 'manual' && (
                <ManualOverridePanel
                  config={config}
                  result={result}
                  onUpdateConfig={updateConfig}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
