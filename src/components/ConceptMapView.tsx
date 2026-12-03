import { useState } from 'react';
import { ArrowRight, ChevronRight, Layers, ShieldCheck } from 'lucide-react';
import { CONCEPT_NODES, ConceptNode, PipelineLayer } from '../data/researchCatalog';
import { SLOT_META, masterData } from '../engine/gearCalculator';
import { GearSlotId } from '../engine/types';

interface ConceptMapViewProps {
  onOpenSandbox: () => void;
  onOpenFormulas: () => void;
}

const LAYER_LABELS: Record<PipelineLayer, { title: string; desc: string }> = {
  slot: {
    title: 'Tahap 1 · Komponen Per Slot Gear',
    desc: 'Stat lokal yang dihitung pada masing-masing dari 6 slot',
  },
  aggregate: {
    title: 'Tahap 2 · Agregasi Karakter & Pengali Global',
    desc: 'Set Bonus, Exclusive Passive, Base Param Conversion, Flat × %',
  },
  output: {
    title: 'Tahap 3 · Output Combat Power',
    desc: 'Konversi terbobot ke Character CP dan Party CP',
  },
};

export function ConceptMapView({ onOpenSandbox, onOpenFormulas }: ConceptMapViewProps) {
  const [selectedId, setSelectedId] = useState<string>('base-gear');

  const selectedNode: ConceptNode =
    CONCEPT_NODES.find((n) => n.id === selectedId) ?? CONCEPT_NODES[0];

  const slotNodes = CONCEPT_NODES.filter((n) => n.layer === 'slot');
  const aggNodes = CONCEPT_NODES.filter((n) => n.layer === 'aggregate');
  const outNodes = CONCEPT_NODES.filter((n) => n.layer === 'output');

  const isHighlightedEdge = (fromId: string, toId: string) =>
    fromId === selectedId || toId === selectedId;

  const slotRows: {
    slotId: GearSlotId;
    holyMax: string;
    darkMax: string;
    runeSide: string;
  }[] = [
    { slotId: 1, holyMax: 'ATK +60.0%', darkMax: 'ATK +105,000', runeSide: '9 Attack Runes' },
    { slotId: 2, holyMax: 'ACC +30.0%', darkMax: 'P. DEF +23,100', runeSide: '9 Attack Runes' },
    { slotId: 3, holyMax: 'CRIT DMG Boost +60.0%', darkMax: 'M. DEF +23,100', runeSide: '9 Attack Runes' },
    { slotId: 4, holyMax: 'P. CRIT DMG Cut +60.0%', darkMax: 'CRIT +11,500', runeSide: '7 Defense Runes' },
    { slotId: 5, holyMax: 'M. CRIT DMG Cut +60.0%', darkMax: 'DEF Break +4,950', runeSide: '7 Defense Runes' },
    { slotId: 6, holyMax: 'HP Drain +20.0%', darkMax: 'HP +693,000', runeSide: '7 Defense Runes' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-5 shadow-[var(--card-shadow)] lg:flex-row lg:items-center">
        <div className="max-w-3xl space-y-1">
          <h2 className="text-lg font-bold tracking-tight text-[var(--text-main)]">
            Peta Konsep &amp; Arsitektur Rumus Gear ke Combat Power
          </h2>
          <p className="text-xs leading-relaxed text-[var(--text-muted)]">
            Pilih simpul pada diagram alur untuk memeriksa rumus matematis, urutan operasi Flat vs Persen, rujukan tabel Master, dan pengecualian pembulatan.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenFormulas}
            className="rounded-xl border border-[var(--border-line)] bg-[var(--bg-subtle)] px-3.5 py-2 text-xs font-semibold text-[var(--text-main)] transition-colors hover:bg-[var(--bg-hover)] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Buka Tabel Master
          </button>
          <button
            type="button"
            onClick={onOpenSandbox}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[var(--accent-hover)] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Buka Kalkulator</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      <section className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
        {/* Left Stage: Pipeline Diagram */}
        <div className="rounded-2xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-6 shadow-[var(--card-shadow)] lg:col-span-7 flex flex-col justify-between space-y-6">
          <div className="flex items-center justify-between border-b border-[var(--border-line)] pb-4">
            <div className="flex items-center gap-2">
              <Layers className="h-4 w-4 text-[var(--accent-text)]" aria-hidden="true" />
              <h2 className="text-base font-semibold text-[var(--text-main)]">
                Diagram Alur Pemrosesan Stat Gear
              </h2>
            </div>
            <span className="text-xs text-[var(--text-faint)] font-mono tabular-nums">
              {CONCEPT_NODES.length} Simpul
            </span>
          </div>

          <div className="space-y-6">
            {/* Layer 1 */}
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="text-xs font-semibold text-[var(--text-main)]">
                  {LAYER_LABELS.slot.title}
                </span>
                <span className="text-xs text-[var(--text-muted)]">{LAYER_LABELS.slot.desc}</span>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {slotNodes.map((node) => {
                  const active = node.id === selectedId;
                  const connected =
                    node.nextNodeIds.includes(selectedId) ||
                    selectedNode.nextNodeIds.includes(node.id);
                  return (
                    <button
                      key={node.id}
                      type="button"
                      onClick={() => setSelectedId(node.id)}
                      className={`group text-left rounded-xl border p-3.5 transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--accent)] ${
                        active
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                          : connected
                          ? 'border-[var(--accent)]/40 bg-[var(--bg-subtle)]/70 hover:border-[var(--accent)]/70'
                          : 'border-[var(--border-line)] bg-[var(--bg-subtle)]/40 hover:border-[var(--border-strong)] hover:bg-[var(--bg-subtle)]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-semibold text-[var(--accent-text)] tabular-nums">
                          {node.order}
                        </span>
                        <ChevronRight
                          className={`h-3.5 w-3.5 transition-transform ${
                            active
                              ? 'translate-x-0.5 text-[var(--accent-text)]'
                              : 'text-[var(--text-faint)] group-hover:text-[var(--text-muted)]'
                          }`}
                          aria-hidden="true"
                        />
                      </div>
                      <div className="mt-1 text-sm font-semibold text-[var(--text-main)]">
                        {node.title}
                      </div>
                      <div className="mt-0.5 text-xs text-[var(--text-muted)] line-clamp-1">
                        {node.subtitle}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-center py-0.5" aria-hidden="true">
              <div className="flex items-center gap-3 text-xs font-mono text-[var(--text-faint)]">
                <span className="h-px w-14 bg-[var(--border-line)]" />
                <span>BaseParam Flat &amp; BattleParam Flat/Pct → Tahap 2</span>
                <span className="h-px w-14 bg-[var(--border-line)]" />
              </div>
            </div>

            {/* Layer 2 */}
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="text-xs font-semibold text-[var(--text-main)]">
                  {LAYER_LABELS.aggregate.title}
                </span>
                <span className="text-xs text-[var(--text-muted)]">
                  {LAYER_LABELS.aggregate.desc}
                </span>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {aggNodes.map((node) => {
                  const active = node.id === selectedId;
                  const connected =
                    isHighlightedEdge(node.id, selectedId) &&
                    (node.nextNodeIds.includes(selectedId) ||
                      selectedNode.nextNodeIds.includes(node.id));
                  return (
                    <button
                      key={node.id}
                      type="button"
                      onClick={() => setSelectedId(node.id)}
                      className={`group text-left rounded-xl border p-3.5 transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--accent)] ${
                        active
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                          : connected
                          ? 'border-[var(--accent)]/40 bg-[var(--bg-subtle)]/70 hover:border-[var(--accent)]/70'
                          : 'border-[var(--border-line)] bg-[var(--bg-subtle)]/40 hover:border-[var(--border-strong)] hover:bg-[var(--bg-subtle)]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-semibold text-[var(--accent-text)] tabular-nums">
                          {node.order}
                        </span>
                        <ChevronRight
                          className={`h-3.5 w-3.5 transition-transform ${
                            active
                              ? 'translate-x-0.5 text-[var(--accent-text)]'
                              : 'text-[var(--text-faint)] group-hover:text-[var(--text-muted)]'
                          }`}
                          aria-hidden="true"
                        />
                      </div>
                      <div className="mt-1 text-sm font-semibold text-[var(--text-main)]">
                        {node.title}
                      </div>
                      <div className="mt-0.5 text-xs text-[var(--text-muted)] line-clamp-2">
                        {node.subtitle}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-center py-0.5" aria-hidden="true">
              <div className="flex items-center gap-3 text-xs font-mono text-[var(--text-faint)]">
                <span className="h-px w-14 bg-[var(--border-line)]" />
                <span>19 Battle Parameters + BaseParamSum → Tahap 3</span>
                <span className="h-px w-14 bg-[var(--border-line)]" />
              </div>
            </div>

            {/* Layer 3 */}
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="text-xs font-semibold text-[var(--text-main)]">
                  {LAYER_LABELS.output.title}
                </span>
                <span className="text-xs text-[var(--text-muted)]">
                  {LAYER_LABELS.output.desc}
                </span>
              </div>
              {outNodes.map((node) => {
                const active = node.id === selectedId;
                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => setSelectedId(node.id)}
                    className={`w-full text-left rounded-xl border p-4 transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--warm)] ${
                      active
                        ? 'border-[var(--warm)] bg-[var(--warm-soft)]'
                        : 'border-[var(--border-line)] bg-[var(--bg-subtle)]/40 hover:border-[var(--warm)]/60 hover:bg-[var(--warm-soft)]/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2 text-xs font-mono font-semibold text-[var(--warm-text)] tabular-nums">
                          <span>{node.order}</span>
                          <span aria-hidden="true">·</span>
                          <span>Output Terverifikasi</span>
                        </div>
                        <div className="mt-1 text-base font-bold text-[var(--text-main)]">
                          {node.title}
                        </div>
                        <div className="mt-0.5 text-xs text-[var(--text-muted)]">
                          {node.subtitle}
                        </div>
                      </div>
                      <ShieldCheck
                        className="h-5 w-5 text-[var(--warm-text)] shrink-0"
                        aria-hidden="true"
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="border-t border-[var(--border-line)] pt-3 text-xs text-[var(--text-muted)] flex flex-wrap items-center justify-between gap-2">
            <span>Urutan eksekusi: Flat &amp; BaseParam dijumlahkan sebelum seluruh pengali %.</span>
            <span className="font-mono tabular-nums text-[var(--text-faint)]">
              {masterData.reinforcementCoefficients.length - 1} Enh Lv · {masterData.sets.length} Sets ·{' '}
              {masterData.runes.length} Runes
            </span>
          </div>
        </div>

        {/* Right Inspector: Selected Node Details */}
        <div className="rounded-2xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-6 shadow-[var(--card-shadow)] lg:col-span-5 flex flex-col justify-between space-y-5">
          <div className="space-y-5">
            <div className="border-b border-[var(--border-line)] pb-4">
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[var(--accent-text)] tabular-nums">
                <span>Simpul {selectedNode.order}</span>
                <span aria-hidden="true">·</span>
                <span className="text-[var(--text-muted)] font-sans">
                  {selectedNode.masterTables.join(' / ')}
                </span>
              </div>
              <h3 className="mt-1.5 text-xl font-bold text-[var(--text-main)]">
                {selectedNode.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">
                {selectedNode.summary}
              </p>
            </div>

            <div className="rounded-xl bg-[var(--bg-subtle)]/75 p-4 space-y-2 border border-[var(--border-line)]">
              <div className="text-xs font-semibold text-[var(--text-main)]">Rumus Inti</div>
              <div className="font-mono text-xs leading-relaxed text-[var(--text-main)] break-words tabular-nums">
                {selectedNode.formulaLatex}
              </div>
              <div className="border-t border-[var(--border-line)] pt-2 font-mono text-[11px] leading-relaxed text-[var(--text-muted)] break-words">
                {selectedNode.formulaCode}
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-semibold text-[var(--text-main)]">
                Mekanik &amp; Aturan Master
              </h4>
              <ul className="space-y-2 text-sm text-[var(--text-muted)]">
                {selectedNode.details.map((item, idx) => (
                  <li key={idx} className="flex gap-2.5 leading-relaxed">
                    <span className="font-mono text-xs text-[var(--text-faint)] pt-0.5 tabular-nums">
                      {idx + 1}.
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-2 border-t border-[var(--border-line)] pt-4">
              <h4 className="text-xs font-semibold text-[var(--warm-text)]">
                Catatan Khusus &amp; Edge Cases
              </h4>
              <ul className="space-y-2 text-xs leading-relaxed text-[var(--text-main)]">
                {selectedNode.edgeCases.map((ec, idx) => (
                  <li key={idx} className="rounded-xl bg-[var(--warm-soft)] px-3.5 py-2.5">
                    {ec}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="border-t border-[var(--border-line)] pt-4 flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span>
              Alur lanjutan:{' '}
              {selectedNode.nextNodeIds.length > 0
                ? selectedNode.nextNodeIds
                    .map((id) => CONCEPT_NODES.find((n) => n.id === id)?.title)
                    .join(', ')
                : 'Output Akhir (Character & Party CP)'}
            </span>
          </div>
        </div>
      </section>

      {/* 6-Slot Architectural Mapping Table */}
      <section className="rounded-2xl border border-[var(--border-line)] bg-[var(--bg-surface)] overflow-hidden shadow-[var(--card-shadow)]">
        <div className="border-b border-[var(--border-line)] px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-[var(--text-main)]">
              Pemetaan Lengkap 6 Slot Gear MementoMori
            </h2>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Perbandingan stat utama, faktor PerformancePoint, Holy Augment, Dark Augment, dan sisi Rune.
            </p>
          </div>
          <span className="text-xs font-mono text-[var(--text-faint)] tabular-nums">
            6 Slot · Maks 24 Rune Socket
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[var(--border-line)] bg-[var(--bg-subtle)]/70 text-xs font-semibold text-[var(--text-muted)]">
                <th className="py-3 px-6">Slot</th>
                <th className="py-3 px-4">Base Stat (Enhanced)</th>
                <th className="py-3 px-4 text-right">Faktor PP</th>
                <th className="py-3 px-4">Holy Augment (Lv 40)</th>
                <th className="py-3 px-4">Dark Augment (Lv 40)</th>
                <th className="py-3 px-6">Tipe Rune Diizinkan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-line)]">
              {slotRows.map(({ slotId, holyMax, darkMax, runeSide }) => {
                const meta = SLOT_META[slotId];
                return (
                  <tr key={slotId} className="hover:bg-[var(--bg-subtle)]/40 transition-colors">
                    <td className="py-3 px-6 font-medium text-[var(--text-main)]">
                      <span className="font-mono text-xs text-[var(--text-faint)] mr-2 tabular-nums">
                        0{slotId}
                      </span>
                      {meta.name}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-[var(--text-main)]">
                      {meta.primaryStatLabel}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-xs text-[var(--text-muted)] tabular-nums">
                      ×{meta.performanceFactor.toFixed(2)}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-[var(--warm-text)] tabular-nums">
                      {holyMax}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-[var(--accent-text)] tabular-nums">
                      {darkMax}
                    </td>
                    <td className="py-3 px-6 text-xs text-[var(--text-muted)]">{runeSide}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
