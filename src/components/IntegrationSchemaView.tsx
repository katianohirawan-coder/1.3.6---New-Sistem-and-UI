import { useState } from 'react';
import { Check, Copy, Download, Upload } from 'lucide-react';
import { CHARACTERS, getRaritiesForCharacter } from '../engine/memento';
import {
  DefRatioMode,
  PartyElementBonusType,
  RoundingMethod,
  UnifiedEngineConfig,
  UnifiedEngineResult,
} from '../engine/types';

interface IntegrationSchemaViewProps {
  config: UnifiedEngineConfig;
  result: UnifiedEngineResult;
  onImportConfig: (nextConfig: UnifiedEngineConfig) => void;
}

const TS_CONTRACT = `export interface UnifiedEngineConfig {
  character: CharacterEntry;      // Dari 3.1-no-gear mementoCharacters.json
  rarity: RarityEntry;            // m, b multiplier per rarity (N/R/SR -> LR+10)
  level: number;                  // 1..1000
  subLevel: number;               // 0..9
  mode: 'pure_base' | 'account_mirror';
  playerRank: number;             // 1..1100 (PlayerRankBonus)
  arcanaSelections: ArcanaSelectionMap;
  manualModifiers: UniversalArcanaModifiers; // Full Sandbox flat/perLevel/pct
  baseOverride: EditableBaseOverride;
  partyElementBonus: PartyElementBonusType;
  exclusiveTierIndex: number;     // -1 = Auto sesuai Weapon rarity
  gearSlots: GearSlotConfig[];    // 6 slot + Refinement + Holy/Dark + 4 Runes + ManualOverride
  roundingMethod: 'floor_grand' | 'floor_each' | 'round_grand' | 'floor_end';
  defRatioMode: 'exact_fraction' | 'screenshot_decimal'; // 7/3 vs 2.33
}

// Urutan Eksekusi Terverifikasi (3-Lapis):
// 1. BaseParamFinal = floor((RawChar + Arcana/Manual + Refine + BaseRune + SetBaseFlat) * (1 + SetBasePctBp/10000))
// 2. DerivedBattle  = STR->(P.DEF, ACC/2), DEX->(EVD/2, CRIT/2), MAG->(M.DEF, DebuffACC/2), STA->(HP*10, CRITRES/2), JobStat->ATK
// 3. BattleFinal    = floor((Derived + Init + RankFlat + ArcFlat + GearBase + DarkAug + BattleRune + SetFlat + PartyFlat) * (1 + TotalPct/100))
// 4. CombatPower    = roundMode(sum_{s!=SPD}(BattleFinal[s] * Rate[s]) + SumPotential * (FinalSPD / 8000))`;

export function IntegrationSchemaView({
  config,
  result,
  onImportConfig,
}: IntegrationSchemaViewProps) {
  const [copied, setCopied] = useState<'ts' | 'json' | null>(null);
  const [importText, setImportText] = useState<string>('');
  const [importStatus, setImportStatus] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const exportPayload = JSON.stringify(
    {
      schemaVersion: '2.0-unified',
      character: {
        id: config.character.id,
        nameEn: config.character.nameEn,
        job: config.character.job,
        rarity: config.rarity.label,
        level: `${config.level}.${config.subLevel}`,
        playerRank: config.playerRank,
        mode: config.mode,
        roundingMethod: config.roundingMethod,
        defRatioMode: config.defRatioMode,
      },
      arcanaSelections: config.arcanaSelections,
      manualModifiers: config.manualModifiers,
      baseOverride: config.baseOverride,
      exclusiveTierIndex: config.exclusiveTierIndex,
      arcanaActiveCount: result.arcanaActiveCount,
      arcanaApplicableCount: result.arcanaApplicableCount,
      partyElementBonus: config.partyElementBonus,
      gearLoadout: config.gearSlots,
      calculatedSummary: {
        pureBaseCp: result.combatPower.pureBaseCp,
        withoutGearCp: result.combatPower.withoutGearCp,
        withGearCp: result.combatPower.withGearCp,
        gearDeltaCp: result.combatPower.gearDeltaCp,
        sumPotentialWithoutGear: result.sumPotentialWithoutGear,
        sumPotentialWithGear: result.sumPotentialWithGear,
        speedWithoutGear: result.speedWithoutGear,
        speedWithGear: result.speedWithGear,
        activeSets: result.activeSets,
        exclusivePassiveSummary: result.exclusivePassiveSummary,
        cpBreakdown20Rows: result.cpBreakdown.map((row) => ({
          id: row.id,
          name: row.name,
          withoutGearValue: row.withoutGearValue,
          finalValue: row.finalValue,
          deltaValue: row.deltaValue,
          rateLabel: row.rateLabel,
          withoutGearCp: Math.floor(row.withoutGearCp),
          finalCp: Math.floor(row.finalCp),
          deltaCp: Math.floor(row.deltaCp),
        })),
      },
    },
    null,
    2
  );

  const handleCopy = async (text: string, type: 'ts' | 'json') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(type);
      setTimeout(() => setCopied(null), 1800);
    } catch {
      // ignore clipboard errors in restricted frames
    }
  };

  const handleDownloadJson = () => {
    const blob = new Blob([exportPayload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mementomori-${config.character.nameEn.toLowerCase().replace(/\s+/g, '-')}-build.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const applyImportedJson = (raw: string) => {
    try {
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') {
        throw new Error('Format JSON tidak valid.');
      }
      const charData = parsed.character;
      const foundChar =
        CHARACTERS.find((c) => c.id === charData?.id) ??
        CHARACTERS.find(
          (c) => c.nameEn.toLowerCase() === String(charData?.nameEn ?? '').toLowerCase()
        );
      if (!foundChar) {
        throw new Error('Karakter di dalam JSON tidak ditemukan dalam daftar Master.');
      }
      const rars = getRaritiesForCharacter(foundChar);
      const foundRarity = rars.find((r) => r.label === charData?.rarity) ?? rars[0];

      const lvParts = String(charData?.level ?? '1.0').split('.');
      const level = Math.max(1, Math.min(1000, Number(lvParts[0]) || 1));
      const subLevel = Math.max(0, Math.min(9, Number(lvParts[1]) || 0));

      const gearLoadout = Array.isArray(parsed.gearLoadout) ? parsed.gearLoadout : config.gearSlots;

      const nextConfig: UnifiedEngineConfig = {
        ...config,
        character: foundChar,
        rarity: foundRarity,
        level,
        subLevel,
        playerRank: Math.max(1, Math.min(1100, Number(charData?.playerRank) || 1)),
        mode: charData?.mode === 'pure_base' ? 'pure_base' : 'account_mirror',
        roundingMethod: (['floor_grand', 'floor_each', 'round_grand', 'floor_end'].includes(
          charData?.roundingMethod
        )
          ? charData.roundingMethod
          : config.roundingMethod) as RoundingMethod,
        defRatioMode: (charData?.defRatioMode === 'exact_fraction'
          ? 'exact_fraction'
          : 'screenshot_decimal') as DefRatioMode,
        arcanaSelections:
          parsed.arcanaSelections && typeof parsed.arcanaSelections === 'object'
            ? parsed.arcanaSelections
            : config.arcanaSelections,
        manualModifiers:
          parsed.manualModifiers && typeof parsed.manualModifiers === 'object'
            ? parsed.manualModifiers
            : config.manualModifiers,
        baseOverride:
          parsed.baseOverride && typeof parsed.baseOverride === 'object'
            ? parsed.baseOverride
            : { ...config.baseOverride, baseSpeed: foundChar.baseSpeed },
        partyElementBonus: (parsed.partyElementBonus ?? 'none') as PartyElementBonusType,
        exclusiveTierIndex:
          typeof parsed.exclusiveTierIndex === 'number' ? parsed.exclusiveTierIndex : -1,
        gearSlots: gearLoadout.length === 6 ? gearLoadout : config.gearSlots,
      };

      onImportConfig(nextConfig);
      setImportStatus({
        type: 'success',
        message: `Build ${foundChar.nameEn} (${foundRarity.label} Lv ${level}.${subLevel}) berhasil dimuat ke Kalkulator.`,
      });
    } catch (err) {
      setImportStatus({
        type: 'error',
        message: err instanceof Error ? err.message : 'Gagal membaca file JSON.',
      });
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      setImportText(text);
      applyImportedJson(text);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-5 shadow-[var(--card-shadow)] sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-bold tracking-tight text-[var(--text-main)]">
            Ekspor, Impor &amp; Kontrak Integrasi JSON
          </h2>
          <p className="mt-1 text-xs text-[var(--text-muted)] max-w-3xl">
            Unduh seluruh konfigurasi build + hasil audit 20 baris sebagai JSON, atau tempel/unggah JSON build untuk memuatnya kembali ke Kalkulator.
          </p>
        </div>

        <button
          type="button"
          onClick={handleDownloadJson}
          className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[var(--accent-hover)] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Unduh Build JSON</span>
        </button>
      </div>

      {/* Import Build Section */}
      <section className="rounded-2xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-5 shadow-[var(--card-shadow)] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-[var(--text-main)]">Impor Build dari JSON</h2>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Tempel teks JSON hasil ekspor di bawah atau unggah file{' '}
              <span className="font-mono">.json</span>.
            </p>
          </div>
          <label className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-line)] bg-[var(--bg-subtle)] px-3 py-1.5 text-xs font-semibold text-[var(--text-main)] hover:bg-[var(--bg-hover)] cursor-pointer whitespace-nowrap shrink-0">
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Pilih File JSON</span>
            <input
              type="file"
              accept=".json,application/json"
              onChange={handleFileUpload}
              className="sr-only"
            />
          </label>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
          <textarea
            value={importText}
            onChange={(e) => setImportText(e.target.value)}
            rows={4}
            placeholder='{"schemaVersion": "2.0-unified", "character": { ... }}'
            className="flex-1 rounded-xl border border-[var(--border-line)] bg-[var(--bg-subtle)] p-3 font-mono text-xs text-[var(--text-main)] placeholder:text-[var(--text-faint)] focus:border-[var(--accent)] focus:bg-[var(--bg-surface)] focus:outline-none"
          />
          <button
            type="button"
            disabled={!importText.trim()}
            onClick={() => applyImportedJson(importText)}
            className="rounded-xl bg-[var(--accent)] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[var(--accent-hover)] disabled:opacity-40 cursor-pointer whitespace-nowrap shrink-0"
          >
            Muat ke Kalkulator
          </button>
        </div>

        {importStatus && (
          <div
            className={`rounded-xl px-3.5 py-2.5 text-xs font-medium border ${
              importStatus.type === 'success'
                ? 'bg-[var(--positive-soft)] text-[var(--positive-text)] border-[var(--positive-text)]/25'
                : 'bg-[var(--danger-soft)] text-[var(--danger-text)] border-[var(--danger-text)]/25'
            }`}
          >
            {importStatus.message}
          </div>
        )}
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-[var(--border-line)] bg-[var(--bg-surface)] overflow-hidden shadow-[var(--card-shadow)]">
          <div className="flex items-center justify-between border-b border-[var(--border-line)] px-5 py-3.5">
            <h2 className="text-sm font-semibold text-[var(--text-main)]">
              Antarmuka Input &amp; Urutan Operasi (TypeScript)
            </h2>
            <button
              type="button"
              onClick={() => handleCopy(TS_CONTRACT, 'ts')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-line)] bg-[var(--bg-subtle)] px-2.5 py-1 text-xs font-medium text-[var(--text-main)] hover:bg-[var(--bg-hover)] cursor-pointer whitespace-nowrap shrink-0"
            >
              {copied === 'ts' ? (
                <Check className="h-3.5 w-3.5 text-[var(--positive-text)]" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              <span>{copied === 'ts' ? 'Tersalin' : 'Salin TS'}</span>
            </button>
          </div>
          <pre className="p-5 font-mono text-xs leading-relaxed text-[var(--text-muted)] overflow-x-auto bg-[var(--bg-subtle)]/40">
            {TS_CONTRACT}
          </pre>
        </div>

        <div className="rounded-2xl border border-[var(--border-line)] bg-[var(--bg-surface)] overflow-hidden shadow-[var(--card-shadow)]">
          <div className="flex items-center justify-between border-b border-[var(--border-line)] px-5 py-3.5">
            <h2 className="text-sm font-semibold text-[var(--text-main)]">
              Snapshot Payload Build Saat Ini (JSON)
            </h2>
            <button
              type="button"
              onClick={() => handleCopy(exportPayload, 'json')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-line)] bg-[var(--bg-subtle)] px-2.5 py-1 text-xs font-medium text-[var(--text-main)] hover:bg-[var(--bg-hover)] cursor-pointer whitespace-nowrap shrink-0"
            >
              {copied === 'json' ? (
                <Check className="h-3.5 w-3.5 text-[var(--positive-text)]" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              <span>{copied === 'json' ? 'Tersalin' : 'Salin JSON'}</span>
            </button>
          </div>
          <pre className="max-h-[460px] overflow-auto p-5 font-mono text-xs leading-relaxed text-[var(--text-muted)] bg-[var(--bg-subtle)]/40 tabular-nums">
            {exportPayload}
          </pre>
        </div>
      </div>
    </div>
  );
}
