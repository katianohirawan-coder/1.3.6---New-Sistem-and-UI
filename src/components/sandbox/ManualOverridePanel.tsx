import { RotateCcw } from 'lucide-react';
import {
  UniversalArcanaModifiers,
  createEmptyUniversalModifiers,
} from '../../engine/arcanaCalculator';
import { UnifiedEngineConfig, UnifiedEngineResult } from '../../engine/types';
import { PARAM_MODIFIER_ROWS, PCT_MODIFIER_FIELDS } from './constants';

interface ManualOverridePanelProps {
  config: UnifiedEngineConfig;
  result: UnifiedEngineResult;
  onUpdateConfig: (patch: Partial<UnifiedEngineConfig>) => void;
}

export function ManualOverridePanel({
  config,
  result,
  onUpdateConfig,
}: ManualOverridePanelProps) {
  const handleResetManual = () => {
    onUpdateConfig({
      manualModifiers: createEmptyUniversalModifiers(),
      baseOverride: {
        enabled: false,
        str: result.baseParams[0]?.rawChar ?? 0,
        dex: result.baseParams[1]?.rawChar ?? 0,
        mag: result.baseParams[2]?.rawChar ?? 0,
        sta: result.baseParams[3]?.rawChar ?? 0,
        baseSpeed: config.character.baseSpeed,
      },
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-[var(--text-muted)] max-w-xl">
          Edit bebas Base Parameter, Base Speed, dan Modifier tambahan di luar Arcana &amp; Gear.
          Urutan eksekusi rumus inti tetap terkunci sesuai game.
        </p>
        <button
          type="button"
          onClick={handleResetManual}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-line)] bg-[var(--bg-subtle)] px-3 py-1.5 text-xs font-semibold text-[var(--text-main)] hover:bg-[var(--bg-hover)] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Reset Semua Edit Manual</span>
        </button>
      </div>

      {/* Base Parameter & Speed Override */}
      <div className="rounded-xl bg-[var(--bg-subtle)]/70 p-4 space-y-3 border border-[var(--border-line)]">
        <label className="flex items-center gap-2 text-xs font-semibold text-[var(--text-main)] cursor-pointer">
          <input
            type="checkbox"
            checked={config.baseOverride.enabled}
            onChange={(e) => {
              const enabled = e.target.checked;
              onUpdateConfig({
                baseOverride: {
                  enabled,
                  str: config.baseOverride.str || result.baseParams[0]?.rawChar || 0,
                  dex: config.baseOverride.dex || result.baseParams[1]?.rawChar || 0,
                  mag: config.baseOverride.mag || result.baseParams[2]?.rawChar || 0,
                  sta: config.baseOverride.sta || result.baseParams[3]?.rawChar || 0,
                  baseSpeed: config.baseOverride.baseSpeed || config.character.baseSpeed,
                },
              });
            }}
            className="h-4 w-4 rounded accent-[var(--accent)]"
          />
          <span>Aktifkan Override Manual Base STR / DEX / MAG / STA &amp; Base Speed</span>
        </label>

        {config.baseOverride.enabled && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {(
              [
                ['str', 'Raw STR'],
                ['dex', 'Raw DEX'],
                ['mag', 'Raw MAG'],
                ['sta', 'Raw STA'],
                ['baseSpeed', 'Base SPD'],
              ] as const
            ).map(([field, label]) => (
              <div key={field}>
                <label className="block text-[11px] font-medium text-[var(--text-muted)] mb-1">
                  {label}
                </label>
                <input
                  type="number"
                  value={config.baseOverride[field]}
                  onChange={(e) =>
                    onUpdateConfig({
                      baseOverride: {
                        ...config.baseOverride,
                        [field]: Math.max(0, Number(e.target.value) || 0),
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

      {/* Universal Modifier Table */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="lg:col-span-9 overflow-x-auto rounded-xl border border-[var(--border-line)] max-h-[360px] overflow-y-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="sticky top-0 bg-[var(--bg-subtle)] border-b border-[var(--border-line)] text-[var(--text-muted)]">
              <tr>
                <th className="py-2.5 px-3">Parameter</th>
                <th className="py-2.5 px-3 text-right">Flat (+)</th>
                <th className="py-2.5 px-3 text-right">/Level (+)</th>
                <th className="py-2.5 px-3 text-right">Persen (%)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-line)]">
              {PARAM_MODIFIER_ROWS.map((row) => {
                const val = config.manualModifiers[row.key];
                const updateRow = (field: 'flat' | 'perLevel' | 'pct', num: number) => {
                  onUpdateConfig({
                    manualModifiers: {
                      ...config.manualModifiers,
                      [row.key]: { ...val, [field]: num },
                    } as UniversalArcanaModifiers,
                  });
                };
                return (
                  <tr key={row.key} className="hover:bg-[var(--bg-subtle)]/45">
                    <td className="py-1.5 px-3 font-medium text-[var(--text-main)]">{row.label}</td>
                    <td className="py-1.5 px-2">
                      <input
                        type="number"
                        value={val.flat}
                        onChange={(e) => updateRow('flat', Number(e.target.value) || 0)}
                        className="w-full rounded-lg border border-[var(--border-line)] bg-[var(--bg-subtle)] px-2 py-1 text-right font-mono text-xs text-[var(--text-main)] tabular-nums focus:border-[var(--accent)] focus:bg-[var(--bg-surface)] focus:outline-none"
                      />
                    </td>
                    <td className="py-1.5 px-2">
                      <input
                        type="number"
                        value={val.perLevel}
                        onChange={(e) => updateRow('perLevel', Number(e.target.value) || 0)}
                        className="w-full rounded-lg border border-[var(--border-line)] bg-[var(--bg-subtle)] px-2 py-1 text-right font-mono text-xs text-[var(--text-main)] tabular-nums focus:border-[var(--accent)] focus:bg-[var(--bg-surface)] focus:outline-none"
                      />
                    </td>
                    <td className="py-1.5 px-3">
                      <input
                        type="number"
                        step="0.1"
                        value={val.pct}
                        onChange={(e) => updateRow('pct', Number(e.target.value) || 0)}
                        className="w-full rounded-lg border border-[var(--border-line)] bg-[var(--bg-subtle)] px-2 py-1 text-right font-mono text-xs text-[var(--text-main)] tabular-nums focus:border-[var(--accent)] focus:bg-[var(--bg-surface)] focus:outline-none"
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="lg:col-span-3 space-y-2.5">
          <div className="text-xs font-semibold text-[var(--text-main)]">
            Modifier Persen Langsung
          </div>
          {PCT_MODIFIER_FIELDS.map((pf) => (
            <div key={pf.key}>
              <label className="block text-[11px] font-medium text-[var(--text-muted)] mb-1">
                {pf.label}
              </label>
              <input
                type="number"
                step="0.1"
                value={config.manualModifiers[pf.key]}
                onChange={(e) =>
                  onUpdateConfig({
                    manualModifiers: {
                      ...config.manualModifiers,
                      [pf.key]: Number(e.target.value) || 0,
                    },
                  })
                }
                className="w-full rounded-lg border border-[var(--border-line)] bg-[var(--bg-subtle)] px-2.5 py-1.5 font-mono text-xs text-[var(--text-main)] tabular-nums focus:border-[var(--accent)] focus:bg-[var(--bg-surface)] focus:outline-none"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
