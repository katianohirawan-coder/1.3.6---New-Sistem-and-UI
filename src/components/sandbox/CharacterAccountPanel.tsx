import { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Search } from 'lucide-react';
import { masterData } from '../../engine/gearCalculator';
import {
  CHARACTERS,
  CharacterEntry,
  ELEMENT_DEFINITIONS,
  ElementId,
  JobType,
  MAX_PLAYER_RANK,
  getPlayerRankBonus,
  getRaritiesForCharacter,
} from '../../engine/memento';
import {
  DefRatioMode,
  PartyElementBonusType,
  RoundingMethod,
  UnifiedEngineConfig,
  UnifiedEngineResult,
} from '../../engine/types';
import { DEF_RATIO_OPTIONS, PARTY_BONUS_OPTIONS, ROUNDING_OPTIONS } from './constants';

interface CharacterAccountPanelProps {
  config: UnifiedEngineConfig;
  result: UnifiedEngineResult;
  onUpdateConfig: (patch: Partial<UnifiedEngineConfig>) => void;
  onSelectCharacter: (char: CharacterEntry) => void;
}

const ELEMENT_FILTERS: { id: 'all' | ElementId; label: string }[] = [
  { id: 'all', label: 'Semua' },
  { id: 1, label: 'Azure' },
  { id: 2, label: 'Crimson' },
  { id: 3, label: 'Emerald' },
  { id: 4, label: 'Amber' },
  { id: 5, label: 'Radiance' },
  { id: 6, label: 'Chaos' },
];

const JOB_FILTERS: { id: 'all' | JobType; label: string }[] = [
  { id: 'all', label: 'Semua Job' },
  { id: 'Warrior', label: 'Warrior' },
  { id: 'Sniper', label: 'Sniper' },
  { id: 'Sorcerer', label: 'Sorcerer' },
];

const LEVEL_MILESTONES = [1, 240, 300, 333, 400];

const INPUT_CLASS =
  'w-full rounded-xl border border-[var(--border-line)] bg-[var(--bg-subtle)] px-3 py-2 text-xs text-[var(--text-main)] transition-all duration-150 focus:border-[var(--accent)] focus:bg-[var(--bg-surface)] focus:outline-none';

export function CharacterAccountPanel({
  config,
  result,
  onUpdateConfig,
  onSelectCharacter,
}: CharacterAccountPanelProps) {
  const [charSearch, setCharSearch] = useState('');
  const [elementFilter, setElementFilter] = useState<'all' | ElementId>('all');
  const [jobFilter, setJobFilter] = useState<'all' | JobType>('all');
  const [showAdvanced, setShowAdvanced] = useState(false);

  const filteredCharacters = useMemo(() => {
    const q = charSearch.trim().toLowerCase();
    return CHARACTERS.filter((c) => {
      if (elementFilter !== 'all' && c.elementType !== elementFilter) return false;
      if (jobFilter !== 'all' && c.job !== jobFilter) return false;
      if (!q) return true;
      return (
        c.nameEn.toLowerCase().includes(q) ||
        c.nameJp.toLowerCase().includes(q) ||
        c.job.toLowerCase().includes(q)
      );
    });
  }, [charSearch, elementFilter, jobFilter]);

  const availableRarities = useMemo(
    () => getRaritiesForCharacter(config.character),
    [config.character]
  );

  const rankBonus = useMemo(() => getPlayerRankBonus(config.playerRank), [config.playerRank]);

  const exclusiveCharPreset =
    masterData.exclusivePresets.find((p) => p.characterId === config.character.id) ??
    masterData.exclusivePresets.find(
      (p) => p.characterName.toLowerCase() === config.character.nameEn.toLowerCase()
    ) ??
    null;

  const elementInfo = ELEMENT_DEFINITIONS[config.character.elementType];

  return (
    <div className="space-y-6">
      {/* Character Picker */}
      <div className="space-y-3.5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-[var(--text-main)]">Pilih Karakter</h2>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              {config.character.nameEn} · {config.character.job} · {elementInfo.name} · Base SPD{' '}
              <span className="font-mono tabular-nums">
                {config.character.baseSpeed.toLocaleString('en-US')}
              </span>
            </p>
          </div>
          <span className="text-xs font-mono text-[var(--text-faint)] tabular-nums">
            {filteredCharacters.length} / {CHARACTERS.length} karakter
          </span>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-12">
          <div className="relative sm:col-span-5">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-[var(--text-faint)]" />
            <input
              type="text"
              value={charSearch}
              onChange={(e) => setCharSearch(e.target.value)}
              placeholder="Cari nama (Florence, Cordie...)"
              className="w-full rounded-xl border border-[var(--border-line)] bg-[var(--bg-subtle)] pl-8.5 pr-3 py-2 text-xs text-[var(--text-main)] placeholder:text-[var(--text-faint)] transition-all duration-150 focus:border-[var(--accent)] focus:bg-[var(--bg-surface)] focus:outline-none"
            />
          </div>

          <select
            aria-label="Filter Job"
            value={jobFilter}
            onChange={(e) => setJobFilter(e.target.value as 'all' | JobType)}
            className={`sm:col-span-3 font-medium cursor-pointer ${INPUT_CLASS}`}
          >
            {JOB_FILTERS.map((j) => (
              <option key={j.id} value={j.id}>
                {j.label}
              </option>
            ))}
          </select>

          <select
            aria-label="Pilih Karakter"
            value={config.character.id}
            onChange={(e) => {
              const found = CHARACTERS.find((c) => c.id === Number(e.target.value));
              if (found) onSelectCharacter(found);
            }}
            className="sm:col-span-4 rounded-xl border border-[var(--accent)]/40 bg-[var(--accent-soft)] px-3 py-2 text-xs font-semibold text-[var(--text-main)] transition-all duration-150 cursor-pointer focus:border-[var(--accent)] focus:outline-none"
          >
            {filteredCharacters.length === 0 ? (
              <option value={config.character.id}>{config.character.nameEn} (tidak cocok filter)</option>
            ) : (
              filteredCharacters.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nameEn} ({c.job} · {ELEMENT_DEFINITIONS[c.elementType].name})
                </option>
              ))
            )}
          </select>
        </div>

        {/* Element Segmented Filter */}
        <div className="flex flex-wrap items-center gap-1 rounded-xl bg-[var(--bg-subtle)] p-1">
          {ELEMENT_FILTERS.map((ef) => {
            const active = elementFilter === ef.id;
            return (
              <button
                key={String(ef.id)}
                type="button"
                onClick={() => setElementFilter(ef.id)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[var(--bg-surface)] text-[var(--text-main)] shadow-xs'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                }`}
              >
                {ef.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Progression Inputs */}
      <div className="grid grid-cols-1 gap-4 border-t border-[var(--border-line)] pt-5 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
            Rarity Karakter
          </label>
          <select
            value={config.rarity.label}
            onChange={(e) => {
              const nextRar =
                availableRarities.find((r) => r.label === e.target.value) ?? availableRarities[0];
              onUpdateConfig({ rarity: nextRar });
            }}
            className={`font-mono cursor-pointer ${INPUT_CLASS}`}
          >
            {availableRarities.map((r) => (
              <option key={r.label} value={r.label}>
                {r.label} (m={r.m})
              </option>
            ))}
          </select>
          <div className="mt-1.5 text-[11px] font-mono text-[var(--text-faint)] tabular-nums">
            RawLvBase: {result.rawLevelBase.toLocaleString('en-US')}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-medium text-[var(--text-muted)]">Level &amp; Sub</label>
            <div className="flex items-center gap-1">
              {LEVEL_MILESTONES.map((lv) => (
                <button
                  key={lv}
                  type="button"
                  onClick={() => onUpdateConfig({ level: lv, subLevel: 0 })}
                  className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] font-medium cursor-pointer transition-colors ${
                    config.level === lv
                      ? 'bg-[var(--accent)] text-white'
                      : 'bg-[var(--bg-subtle)] text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-main)]'
                  }`}
                >
                  {lv}
                </button>
              ))}
            </div>
          </div>
          <div className="flex gap-1.5">
            <input
              type="number"
              min={1}
              max={1000}
              value={config.level}
              onChange={(e) =>
                onUpdateConfig({
                  level: Math.max(1, Math.min(1000, Number(e.target.value) || 1)),
                })
              }
              className={`font-mono tabular-nums ${INPUT_CLASS}`}
            />
            <select
              aria-label="Sub-Level"
              value={config.subLevel}
              onChange={(e) => onUpdateConfig({ subLevel: Number(e.target.value) })}
              className="w-20 rounded-xl border border-[var(--border-line)] bg-[var(--bg-subtle)] px-2 py-2 font-mono text-xs text-[var(--text-main)] tabular-nums focus:border-[var(--accent)] focus:bg-[var(--bg-surface)] focus:outline-none cursor-pointer"
            >
              {Array.from({ length: 10 }, (_, i) => i).map((sub) => (
                <option key={sub} value={sub}>
                  .{sub}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
            Player Rank (1–{MAX_PLAYER_RANK})
          </label>
          <input
            type="number"
            min={1}
            max={MAX_PLAYER_RANK}
            value={config.playerRank}
            onChange={(e) =>
              onUpdateConfig({
                playerRank: Math.max(1, Math.min(MAX_PLAYER_RANK, Number(e.target.value) || 1)),
              })
            }
            className={`font-mono tabular-nums ${INPUT_CLASS}`}
          />
          <div className="mt-1.5 text-[11px] font-mono text-[var(--text-faint)] tabular-nums">
            +{rankBonus.atk.toLocaleString('en-US')} ATK · +{rankBonus.atkPct}% ATK
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
            Mode Kalkulasi Dasar
          </label>
          <select
            value={config.mode}
            onChange={(e) =>
              onUpdateConfig({ mode: e.target.value as 'pure_base' | 'account_mirror' })
            }
            className={`font-medium cursor-pointer ${INPUT_CLASS}`}
          >
            <option value="account_mirror">Account Mirror (Rank + Arcana)</option>
            <option value="pure_base">Pure Base Only (Tanpa Rank/Arcana)</option>
          </select>
          <div className="mt-1.5 text-[11px] text-[var(--text-faint)]">
            {config.mode === 'account_mirror'
              ? 'Termasuk bonus Rank & Arcana'
              : 'Mengisolasi stat dasar murni'}
          </div>
        </div>
      </div>

      {/* Collapsible Advanced Settings */}
      <div className="border-t border-[var(--border-line)] pt-4">
        <button
          type="button"
          onClick={() => setShowAdvanced((v) => !v)}
          className="flex w-full items-center justify-between text-left text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-main)] transition-colors cursor-pointer"
        >
          <span>Pengaturan Lanjutan: Party Bonus, Exclusive Tier &amp; Pembulatan CP</span>
          <span className="inline-flex items-center gap-1.5 text-[var(--accent-text)] font-medium">
            <span>{showAdvanced ? 'Tutup' : 'Ubah'}</span>
            {showAdvanced ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </span>
        </button>

        {showAdvanced && (
          <div className="mt-4 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="block text-xs font-medium text-[var(--text-muted)] mb-1">
                  Bonus Party (Opsional Battle)
                </label>
                <select
                  value={config.partyElementBonus}
                  onChange={(e) =>
                    onUpdateConfig({ partyElementBonus: e.target.value as PartyElementBonusType })
                  }
                  className={`cursor-pointer ${INPUT_CLASS}`}
                >
                  {PARTY_BONUS_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <div className="mt-1 text-[11px] text-[var(--text-faint)]">
                  Tidak aktif di layar stat 1 karakter.
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[var(--text-muted)] mb-1">
                  Exclusive Passive Tier
                </label>
                <select
                  value={config.exclusiveTierIndex}
                  onChange={(e) => onUpdateConfig({ exclusiveTierIndex: Number(e.target.value) })}
                  className={`cursor-pointer ${INPUT_CLASS}`}
                >
                  <option value={-1}>Auto (Sesuai Rarity Weapon)</option>
                  {exclusiveCharPreset?.tiers.map((t, idx) => (
                    <option key={t.id} value={idx}>
                      {t.memo}
                    </option>
                  ))}
                </select>
                <div className="mt-1 text-[11px] text-[var(--text-faint)] truncate">
                  {exclusiveCharPreset
                    ? `${exclusiveCharPreset.characterName} · 6 tier Master aktif`
                    : 'Belum memiliki Exclusive Weapon'}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[var(--text-muted)] mb-1">
                  Rasio Bobot DEF
                </label>
                <select
                  value={config.defRatioMode}
                  onChange={(e) => onUpdateConfig({ defRatioMode: e.target.value as DefRatioMode })}
                  className={`cursor-pointer ${INPUT_CLASS}`}
                >
                  {DEF_RATIO_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[var(--text-muted)] mb-1">
                  Metode Pembulatan CP
                </label>
                <select
                  value={config.roundingMethod}
                  onChange={(e) =>
                    onUpdateConfig({ roundingMethod: e.target.value as RoundingMethod })
                  }
                  className={`cursor-pointer ${INPUT_CLASS}`}
                >
                  {ROUNDING_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[var(--bg-subtle)]/80 px-4 py-2.5 text-xs text-[var(--text-muted)] font-mono tabular-nums">
              <span>
                Floor Grand:{' '}
                <strong className="text-[var(--text-main)]">
                  {result.combatPower.totalCpFloor.toLocaleString('en-US')}
                </strong>
              </span>
              <span>
                Floor Each:{' '}
                <strong className="text-[var(--text-main)]">
                  {result.combatPower.totalCpFloorEach.toLocaleString('en-US')}
                </strong>
              </span>
              <span>
                Round Grand:{' '}
                <strong className="text-[var(--text-main)]">
                  {result.combatPower.totalCpRound.toLocaleString('en-US')}
                </strong>
              </span>
              <span>
                Float End:{' '}
                <strong className="text-[var(--text-main)]">
                  {result.combatPower.totalCpFloorEnd.toLocaleString('en-US')}
                </strong>
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
