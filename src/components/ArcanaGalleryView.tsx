import { ArrowRight } from 'lucide-react';
import { ARCANA_CATALOG } from '../engine/arcanaCalculator';
import { ArcanaSelectionMap } from '../engine/arcana';
import { ELEMENT_DEFINITIONS } from '../engine/memento';
import { UnifiedEngineConfig, UnifiedEngineResult } from '../engine/types';
import { ArcanaPanel } from './sandbox/ArcanaPanel';

interface ArcanaGalleryViewProps {
  config: UnifiedEngineConfig;
  result: UnifiedEngineResult;
  onChangeSelections: (next: ArcanaSelectionMap) => void;
  onOpenCalculator: () => void;
}

export function ArcanaGalleryView({
  config,
  result,
  onChangeSelections,
  onOpenCalculator,
}: ArcanaGalleryViewProps) {
  const elem = ELEMENT_DEFINITIONS[config.character.elementType];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--border-line)] pb-5 md:flex-row md:items-end">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
            <span className="font-semibold text-[var(--text-main)]">{config.character.nameEn}</span>
            <span aria-hidden="true">·</span>
            <span>{elem.name}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {result.arcanaActiveCount} / {ARCANA_CATALOG.length} Arcana aktif ({result.arcanaApplicableCount} berlaku untuk karakter ini)
            </span>
          </div>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[var(--text-main)] sm:text-3xl">
            Galeri &amp; Konfigurasi Arcana
          </h1>
        </div>

        <button
          type="button"
          onClick={onOpenCalculator}
          className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[var(--accent-hover)] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span>Lihat Efek di Kalkulator</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      <div className="rounded-2xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-5 shadow-[var(--card-shadow)]">
        <ArcanaPanel
          character={config.character}
          arcanaSelections={config.arcanaSelections}
          onChangeSelections={onChangeSelections}
        />
      </div>
    </div>
  );
}
