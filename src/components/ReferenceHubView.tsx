import { AnimatePresence, motion } from 'motion/react';
import { UnifiedEngineConfig, UnifiedEngineResult } from '../engine/types';
import { ConceptMapView } from './ConceptMapView';
import { FormulaExplorerView } from './FormulaExplorerView';
import { IntegrationSchemaView } from './IntegrationSchemaView';

export type ReferenceSubTab = 'concept-map' | 'formulas' | 'integration';

interface ReferenceHubViewProps {
  subTab: ReferenceSubTab;
  onChangeSubTab: (tab: ReferenceSubTab) => void;
  config: UnifiedEngineConfig;
  result: UnifiedEngineResult;
  onOpenSandbox: () => void;
  onImportConfig: (nextConfig: UnifiedEngineConfig) => void;
}

const REFERENCE_TABS: { id: ReferenceSubTab; label: string }[] = [
  { id: 'concept-map', label: '1. Peta Konsep Pipeline' },
  { id: 'formulas', label: '2. Rumus & Data Master' },
  { id: 'integration', label: '3. Ekspor, Impor & Skema JSON' },
];

export function ReferenceHubView({
  subTab,
  onChangeSubTab,
  config,
  result,
  onOpenSandbox,
  onImportConfig,
}: ReferenceHubViewProps) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--border-line)] pb-5 lg:flex-row lg:items-end">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
            <span>Dokumentasi &amp; Integrasi</span>
            <span aria-hidden="true">·</span>
            <span>Master Data ScobraCK &amp; Riset wazu_019</span>
          </div>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[var(--text-main)] sm:text-3xl">
            Referensi Rumus, Peta Konsep &amp; Skema JSON
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-1.5 shadow-[var(--card-shadow)]">
          {REFERENCE_TABS.map((t) => {
            const active = subTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onChangeSubTab(t.id)}
                className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[var(--accent)] text-white shadow-sm'
                    : 'text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-main)]'
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={subTab}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.14, ease: 'easeOut' }}
        >
          {subTab === 'concept-map' && (
            <ConceptMapView
              onOpenSandbox={onOpenSandbox}
              onOpenFormulas={() => onChangeSubTab('formulas')}
            />
          )}
          {subTab === 'formulas' && <FormulaExplorerView />}
          {subTab === 'integration' && (
            <IntegrationSchemaView
              config={config}
              result={result}
              onImportConfig={onImportConfig}
            />
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
