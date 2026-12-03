import { useState } from 'react';
import { ArrowLeft, GitCompare, X } from 'lucide-react';
import { ELEMENT_DEFINITIONS } from '../engine/memento';
import { UnifiedEngineConfig, UnifiedEngineResult } from '../engine/types';
import { CompareSnapshot } from './sandbox/constants';

interface StatBreakdownViewProps {
  config: UnifiedEngineConfig;
  result: UnifiedEngineResult;
  compareSnapshot: CompareSnapshot | null;
  onPinCompare: () => void;
  onClearCompare: () => void;
  onBackToCalculator: () => void;
}

export function StatBreakdownView({
  config,
  result,
  compareSnapshot,
  onPinCompare,
  onClearCompare,
  onBackToCalculator,
}: StatBreakdownViewProps) {
  const [onlyChangedRows, setOnlyChangedRows] = useState<boolean>(false);

  const elementInfo = ELEMENT_DEFINITIONS[config.character.elementType];
  const deltaNum =
    result.combatPower.withGearCp > 0
      ? (result.combatPower.gearDeltaCp / result.combatPower.withGearCp) * 100
      : 0;

  const compareDiffCp = compareSnapshot
    ? result.combatPower.withGearCp - compareSnapshot.result.combatPower.withGearCp
    : 0;
  const compareDiffPct =
    compareSnapshot && compareSnapshot.result.combatPower.withGearCp > 0
      ? ((compareDiffCp / compareSnapshot.result.combatPower.withGearCp) * 100).toFixed(2)
      : '0.00';

  const displayedRows = onlyChangedRows
    ? result.cpBreakdown.filter((r) => {
        const snapRow = compareSnapshot?.result.cpBreakdown.find((sr) => sr.id === r.id);
        return r.deltaCp !== 0 || (snapRow && Math.floor(r.finalCp) !== Math.floor(snapRow.finalCp));
      })
    : result.cpBreakdown;

  const speedCouplingCp = Math.floor(
    (result.sumPotentialWithGear * result.speedWithGear) / 8000
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--border-line)] pb-5 sm:flex-row sm:items-end">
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
            Rincian Stat, Base Parameter &amp; Audit Combat Power
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onPinCompare}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-medium transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0 ${
              compareSnapshot
                ? 'border-[var(--accent)]/40 bg-[var(--accent-soft)] text-[var(--accent-text)]'
                : 'border-[var(--border-line)] bg-[var(--bg-surface)] text-[var(--text-main)] hover:bg-[var(--bg-hover)]'
            }`}
          >
            <GitCompare className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{compareSnapshot ? 'Perbarui Pembanding A' : 'Pin Pembanding A'}</span>
          </button>
          <button
            type="button"
            onClick={onBackToCalculator}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white transition-all duration-150 hover:bg-[var(--accent-hover)] cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Kembali ke Kalkulator</span>
          </button>
        </div>
      </div>

      {/* Top Metrics Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-5 shadow-[var(--card-shadow)]">
          <div className="text-xs font-medium text-[var(--text-muted)]">Total Combat Power</div>
          <div className="mt-1 font-mono text-2xl font-bold text-[var(--text-main)] tabular-nums">
            {result.combatPower.withGearCp.toLocaleString('en-US')}
          </div>
          <div className="mt-1 font-mono text-xs text-[var(--text-faint)] tabular-nums">
            Tanpa Gear: {result.combatPower.withoutGearCp.toLocaleString('en-US')}
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-5 shadow-[var(--card-shadow)]">
          <div className="text-xs font-medium text-[var(--text-muted)]">Kontribusi Gear (+Delta)</div>
          <div className="mt-1 font-mono text-2xl font-bold text-[var(--warm-text)] tabular-nums">
            +{result.combatPower.gearDeltaCp.toLocaleString('en-US')}
          </div>
          <div className="mt-1 font-mono text-xs text-[var(--text-faint)] tabular-nums">
            {deltaNum.toFixed(1)}% dari total CP
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-5 shadow-[var(--card-shadow)]">
          <div className="text-xs font-medium text-[var(--text-muted)]">
            BaseParam Sum &amp; Speed
          </div>
          <div className="mt-1 font-mono text-xl font-bold text-[var(--accent-text)] tabular-nums">
            {result.sumPotentialWithGear.toLocaleString('en-US')}
          </div>
          <div className="mt-1 font-mono text-xs text-[var(--text-muted)] tabular-nums">
            SPD {result.speedWithGear.toLocaleString('en-US')} · Coupling{' '}
            {speedCouplingCp.toLocaleString('en-US')} CP
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-5 shadow-[var(--card-shadow)]">
          <div className="text-xs font-medium text-[var(--text-muted)]">
            {compareSnapshot ? `vs Pembanding A` : 'Pure Base CP (Tanpa Rank/Arcana)'}
          </div>
          {compareSnapshot ? (
            <>
              <div
                className={`mt-1 font-mono text-2xl font-bold tabular-nums ${
                  compareDiffCp > 0
                    ? 'text-[var(--positive-text)]'
                    : compareDiffCp < 0
                    ? 'text-[var(--danger-text)]'
                    : 'text-[var(--text-main)]'
                }`}
              >
                {compareDiffCp > 0 ? '+' : ''}
                {compareDiffCp.toLocaleString('en-US')}
              </div>
              <div className="mt-1 flex items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
                <span className="truncate font-mono">
                  {compareSnapshot.label} ({compareDiffCp > 0 ? '+' : ''}
                  {compareDiffPct}%)
                </span>
                <button
                  type="button"
                  onClick={onClearCompare}
                  aria-label="Hapus Pembanding"
                  className="rounded p-0.5 hover:bg-[var(--bg-subtle)] cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="mt-1 font-mono text-2xl font-bold text-[var(--text-main)] tabular-nums">
                {result.combatPower.pureBaseCp.toLocaleString('en-US')}
              </div>
              <div className="mt-1 font-mono text-xs text-[var(--text-faint)] tabular-nums">
                Arcana Aktif: {result.arcanaActiveCount} ({result.arcanaApplicableCount} cocok)
              </div>
            </>
          )}
        </div>
      </div>

      {/* Main 2-Column Detailed Audit */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Left: 20 Rows CP Audit */}
        <section className="lg:col-span-7 rounded-2xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-6 shadow-[var(--card-shadow)] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-[var(--text-main)]">
                20 Baris Audit Stat &amp; Combat Power
              </h2>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                Perbandingan stat murni tanpa gear dengan hasil akhir setelah semua slot Gear dan pengali %.
              </p>
            </div>
            <label className="flex items-center gap-2 text-xs font-medium text-[var(--text-muted)] cursor-pointer">
              <input
                type="checkbox"
                checked={onlyChangedRows}
                onChange={(e) => setOnlyChangedRows(e.target.checked)}
                className="h-3.5 w-3.5 rounded accent-[var(--accent)]"
              />
              <span>Yang berubah saja</span>
            </label>
          </div>

          <div className="overflow-x-auto rounded-xl border border-[var(--border-line)]">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[var(--border-line)] bg-[var(--bg-subtle)]/80 text-[var(--text-muted)]">
                  <th className="py-2.5 px-3.5">Stat</th>
                  <th className="py-2.5 px-2.5 text-right">Bobot</th>
                  <th className="py-2.5 px-2.5 text-right">Tanpa Gear</th>
                  <th className="py-2.5 px-2.5 text-right">Final + Gear</th>
                  <th className="py-2.5 px-2.5 text-right">CP</th>
                  <th className="py-2.5 px-3.5 text-right">
                    {compareSnapshot ? 'vs A' : '+Gear CP'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-line)] font-mono tabular-nums">
                {displayedRows.map((row) => {
                  const snapRow = compareSnapshot?.result.cpBreakdown.find(
                    (sr) => sr.id === row.id
                  );
                  const vsACp = snapRow
                    ? Math.floor(row.finalCp) - Math.floor(snapRow.finalCp)
                    : 0;
                  return (
                    <tr
                      key={row.id}
                      className="hover:bg-[var(--bg-subtle)]/40 transition-colors"
                    >
                      <td className="py-2 px-3.5 font-sans font-medium text-[var(--text-main)]">
                        {row.name}
                      </td>
                      <td className="py-2 px-2.5 text-right text-[var(--text-faint)] whitespace-nowrap">
                        {row.rateLabel}
                      </td>
                      <td className="py-2 px-2.5 text-right text-[var(--text-muted)]">
                        {row.isPct
                          ? `${row.withoutGearValue.toFixed(1)}%`
                          : row.withoutGearValue.toLocaleString('en-US')}
                      </td>
                      <td className="py-2 px-2.5 text-right font-semibold text-[var(--text-main)]">
                        {row.isPct
                          ? `${row.finalValue.toFixed(1)}%`
                          : row.finalValue.toLocaleString('en-US')}
                      </td>
                      <td className="py-2 px-2.5 text-right text-[var(--accent-text)] font-semibold">
                        {Math.floor(row.finalCp).toLocaleString('en-US')}
                      </td>
                      <td className="py-2 px-3.5 text-right">
                        {compareSnapshot ? (
                          <span
                            className={
                              vsACp > 0
                                ? 'text-[var(--positive-text)] font-semibold'
                                : vsACp < 0
                                ? 'text-[var(--danger-text)] font-semibold'
                                : 'text-[var(--text-faint)]'
                            }
                          >
                            {vsACp > 0
                              ? `+${vsACp.toLocaleString('en-US')}`
                              : vsACp.toLocaleString('en-US')}
                          </span>
                        ) : (
                          <span
                            className={
                              row.deltaCp > 0
                                ? 'text-[var(--warm-text)]'
                                : 'text-[var(--text-faint)]'
                            }
                          >
                            {row.deltaCp > 0
                              ? `+${Math.floor(row.deltaCp).toLocaleString('en-US')}`
                              : '0'}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* Right: Base Parameters, Sets, Exclusive & Costs */}
        <div className="lg:col-span-5 space-y-6">
          {/* Base Parameter & Speed */}
          <section className="rounded-2xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-6 shadow-[var(--card-shadow)] space-y-4">
            <div>
              <h2 className="text-lg font-semibold text-[var(--text-main)]">
                Base Parameter &amp; Speed Coupling
              </h2>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                Rincian STR, DEX, MAG, STA sebelum dikonversi menjadi stat tempur.
              </p>
            </div>

            <div className="overflow-x-auto rounded-xl border border-[var(--border-line)]">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[var(--border-line)] bg-[var(--bg-subtle)]/80 text-[var(--text-muted)]">
                    <th className="py-2 px-2.5">Attr</th>
                    <th className="py-2 px-2 text-right">Raw</th>
                    <th className="py-2 px-2 text-right">Arc/Man</th>
                    <th className="py-2 px-2 text-right">Refine</th>
                    <th className="py-2 px-2 text-right">Rune</th>
                    <th className="py-2 px-2 text-right">Set%</th>
                    <th className="py-2 px-2.5 text-right">Final</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-line)] font-mono tabular-nums">
                  {result.baseParams.map((bp) => (
                    <tr key={bp.id}>
                      <td className="py-2.5 px-2.5 font-sans font-semibold text-[var(--text-main)]">
                        {bp.label}
                      </td>
                      <td className="py-2.5 px-2 text-right text-[var(--text-muted)]">
                        {bp.rawChar.toLocaleString('en-US')}
                      </td>
                      <td className="py-2.5 px-2 text-right text-[var(--text-muted)]">
                        +{bp.arcanaAndManualAdded.toLocaleString('en-US')}
                      </td>
                      <td className="py-2.5 px-2 text-right text-[var(--accent-text)]">
                        +{bp.gearRefinement.toLocaleString('en-US')}
                      </td>
                      <td className="py-2.5 px-2 text-right text-[var(--accent-text)]">
                        +{bp.gearBaseRunes.toLocaleString('en-US')}
                      </td>
                      <td className="py-2.5 px-2 text-right text-[var(--warm-text)]">
                        +{(bp.setAndExclusivePctBp / 100).toFixed(1)}%
                      </td>
                      <td className="py-2.5 px-2.5 text-right font-bold text-[var(--text-main)]">
                        {bp.withGearFinal.toLocaleString('en-US')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="rounded-xl bg-[var(--bg-subtle)]/70 p-4 text-xs text-[var(--text-muted)] space-y-2 font-mono tabular-nums border border-[var(--border-line)]">
              <div className="flex justify-between">
                <span>SumPotential (Tanpa Gear → +Gear):</span>
                <strong className="text-[var(--text-main)]">
                  {result.sumPotentialWithoutGear.toLocaleString('en-US')} →{' '}
                  {result.sumPotentialWithGear.toLocaleString('en-US')}
                </strong>
              </div>
              <div className="flex justify-between">
                <span>Speed (Tanpa Gear → +Gear):</span>
                <strong className="text-[var(--text-main)]">
                  {result.speedWithoutGear.toLocaleString('en-US')} →{' '}
                  {result.speedWithGear.toLocaleString('en-US')}
                </strong>
              </div>
              <div className="flex justify-between border-t border-[var(--border-line)] pt-2">
                <span>Speed Coupling CP:</span>
                <strong className="text-[var(--accent-text)]">
                  {speedCouplingCp.toLocaleString('en-US')} (
                  {(result.sumPotentialWithGear / 8000).toFixed(2)} CP/SPD)
                </strong>
              </div>
            </div>
          </section>

          {/* Sets, Exclusive & Enhancement Cost */}
          <section className="rounded-2xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-6 shadow-[var(--card-shadow)] space-y-5 text-xs">
            <div className="space-y-2.5">
              <h2 className="text-lg font-semibold text-[var(--text-main)]">
                Set Bonus, Pasif Unik &amp; Biaya Enhancement
              </h2>
              {result.activeSets.length === 0 ? (
                <p className="text-[var(--text-muted)]">
                  Belum ada kombinasi 2/4/6-piece set yang aktif.
                </p>
              ) : (
                <div className="space-y-2">
                  {result.activeSets.map((set) => (
                    <div
                      key={set.setId}
                      className="rounded-xl bg-[var(--bg-subtle)]/70 p-3.5 space-y-1.5 border border-[var(--border-line)]"
                    >
                      <div className="flex items-center justify-between font-semibold text-[var(--text-main)]">
                        <span>{set.setName}</span>
                        <span className="font-mono text-[var(--accent-text)] tabular-nums">
                          {set.equippedCount} pcs ({set.rarityLabel})
                        </span>
                      </div>
                      <ul className="space-y-1 font-mono text-[var(--text-muted)]">
                        {set.activeTiers.map((t, i) => (
                          <li key={i}>
                            [{t.requiredCount}pc] {t.description}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-2 border-t border-[var(--border-line)] pt-4">
              <h3 className="font-semibold text-[var(--text-main)]">Exclusive Weapon Passive</h3>
              {result.exclusivePassiveSummary ? (
                <div className="rounded-xl bg-[var(--warm-soft)] p-3.5 space-y-1.5">
                  <div className="font-semibold text-[var(--text-main)]">
                    {result.exclusivePassiveSummary.characterName} ·{' '}
                    <span className="font-mono text-[var(--warm-text)]">
                      {result.exclusivePassiveSummary.tierMemo}
                    </span>
                  </div>
                  <ul className="space-y-1 font-mono text-[var(--text-muted)]">
                    {result.exclusivePassiveSummary.effects.map((ef, i) => (
                      <li key={i}>{ef}</li>
                    ))}
                  </ul>
                </div>
              ) : (
                <p className="text-[var(--text-muted)]">
                  Slot Weapon tidak menggunakan Exclusive Weapon atau karakter ini belum memiliki pasif Master.
                </p>
              )}
            </div>

            <div className="space-y-2.5 border-t border-[var(--border-line)] pt-4">
              <h3 className="font-semibold text-[var(--text-main)]">
                Total Biaya Enhancement (Slot Aktif)
              </h3>
              <div className="grid grid-cols-3 gap-2.5 font-mono tabular-nums">
                <div className="rounded-xl bg-[var(--bg-subtle)]/70 p-3 border border-[var(--border-line)]">
                  <div className="text-[11px] font-sans text-[var(--text-muted)]">Gold</div>
                  <div className="mt-0.5 font-semibold text-[var(--text-main)]">
                    {result.totalEnhancementCost.gold.toLocaleString('en-US')}
                  </div>
                </div>
                <div className="rounded-xl bg-[var(--bg-subtle)]/70 p-3 border border-[var(--border-line)]">
                  <div className="text-[11px] font-sans text-[var(--text-muted)]">Upgrade Water</div>
                  <div className="mt-0.5 font-semibold text-[var(--accent-text)]">
                    {result.totalEnhancementCost.water.toLocaleString('en-US')}
                  </div>
                </div>
                <div className="rounded-xl bg-[var(--bg-subtle)]/70 p-3 border border-[var(--border-line)]">
                  <div className="text-[11px] font-sans text-[var(--text-muted)]">Upgrade Elixir</div>
                  <div className="mt-0.5 font-semibold text-[var(--warm-text)]">
                    {result.totalEnhancementCost.elixir.toLocaleString('en-US')}
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
