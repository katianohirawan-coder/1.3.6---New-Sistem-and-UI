import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import {
  ALL_ARCANA_TIERS,
  ARCANA_TIER_LABELS,
  ArcanaSelectionMap,
  ArcanaTierKey,
} from '../../engine/arcana';
import { ARCANA_CATALOG, isCharacterInArcanaGroup } from '../../engine/arcanaCalculator';
import { CharacterEntry } from '../../engine/memento';

interface ArcanaPanelProps {
  character: CharacterEntry;
  arcanaSelections: ArcanaSelectionMap;
  onChangeSelections: (next: ArcanaSelectionMap) => void;
}

type ArcanaFilter = 'all' | 'applicable' | 'active';

export function ArcanaPanel({
  character,
  arcanaSelections,
  onChangeSelections,
}: ArcanaPanelProps) {
  const [search, setSearch] = useState('');
  const [filterMode, setFilterMode] = useState<ArcanaFilter>('all');

  const filteredArcanas = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ARCANA_CATALOG.filter((a) => {
      const sel = arcanaSelections[a.id];
      const defaultTier: ArcanaTierKey = a.tiers.LR ? 'LR' : a.tiers.UR ? 'UR' : 'SR';
      const activeTier = sel?.tier ?? defaultTier;
      const tierData = a.tiers[activeTier];
      const inGroup = isCharacterInArcanaGroup(a, character);
      const applies = tierData?.target === 'all' || inGroup;

      if (filterMode === 'applicable' && !applies) return false;
      if (filterMode === 'active' && !sel?.active) return false;

      if (!q) return true;
      return (
        a.nameEn.toLowerCase().includes(q) ||
        a.characters.some((c) => c.nameEn.toLowerCase().includes(q))
      );
    });
  }, [search, filterMode, arcanaSelections, character]);

  const activeCount = useMemo(
    () => Object.values(arcanaSelections).filter((s) => s?.active).length,
    [arcanaSelections]
  );

  const handleActivateAllLr = () => {
    const allLr: ArcanaSelectionMap = {};
    for (const a of ARCANA_CATALOG) {
      const tier: ArcanaTierKey = a.tiers.LR ? 'LR' : a.tiers.UR ? 'UR' : 'SR';
      allLr[a.id] = { active: true, tier };
    }
    onChangeSelections(allLr);
  };

  const handleActivateApplicable = () => {
    const next: ArcanaSelectionMap = { ...arcanaSelections };
    for (const a of ARCANA_CATALOG) {
      const tier: ArcanaTierKey = a.tiers.LR ? 'LR' : a.tiers.UR ? 'UR' : 'SR';
      const tierData = a.tiers[tier];
      const applies = tierData?.target === 'all' || isCharacterInArcanaGroup(a, character);
      if (applies) {
        next[a.id] = { active: true, tier };
      }
    }
    onChangeSelections(next);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <div className="relative flex-1 min-w-[200px] max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-[var(--text-faint)]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama Arcana atau karakter..."
              className="w-full rounded-xl border border-[var(--border-line)] bg-[var(--bg-subtle)] pl-8.5 pr-3 py-2 text-xs text-[var(--text-main)] placeholder:text-[var(--text-faint)] transition-all focus:border-[var(--accent)] focus:bg-[var(--bg-surface)] focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-1 rounded-xl bg-[var(--bg-subtle)] p-1">
            {(
              [
                ['all', `Semua (${ARCANA_CATALOG.length})`],
                ['applicable', `Cocok ${character.nameEn}`],
                ['active', `Aktif (${activeCount})`],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setFilterMode(id)}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                  filterMode === id
                    ? 'bg-[var(--bg-surface)] text-[var(--text-main)] shadow-xs'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleActivateApplicable}
            className="rounded-xl border border-[var(--accent)]/35 bg-[var(--accent-soft)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-text)] transition-colors hover:opacity-90 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Aktifkan yang Cocok
          </button>
          <button
            type="button"
            onClick={handleActivateAllLr}
            className="rounded-xl border border-[var(--border-line)] bg-[var(--bg-subtle)] px-3 py-1.5 text-xs font-semibold text-[var(--text-main)] transition-colors hover:bg-[var(--bg-hover)] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Aktifkan Semua LR
          </button>
          <button
            type="button"
            onClick={() => onChangeSelections({})}
            className="rounded-xl border border-[var(--border-line)] bg-[var(--bg-subtle)] px-3 py-1.5 text-xs font-semibold text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--text-main)] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Reset
          </button>
        </div>
      </div>

      <div className="max-h-[410px] overflow-y-auto rounded-xl border border-[var(--border-line)] divide-y divide-[var(--border-line)]">
        {filteredArcanas.length === 0 ? (
          <div className="px-4 py-8 text-center text-xs text-[var(--text-muted)]">
            Tidak ada Arcana yang cocok dengan filter saat ini.
          </div>
        ) : (
          filteredArcanas.map((arcana) => {
            const sel = arcanaSelections[arcana.id] ?? {
              active: false,
              tier: (arcana.tiers.LR ? 'LR' : arcana.tiers.UR ? 'UR' : 'SR') as ArcanaTierKey,
            };
            const availableTiers = ALL_ARCANA_TIERS.filter((t) => Boolean(arcana.tiers[t]));
            const activeTier = availableTiers.includes(sel.tier)
              ? sel.tier
              : availableTiers[0] ?? 'SR';
            const tierData = arcana.tiers[activeTier];
            const inGroup = isCharacterInArcanaGroup(arcana, character);
            const appliesToChar = tierData?.target === 'all' || inGroup;

            return (
              <div
                key={arcana.id}
                className={`flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 text-xs transition-colors ${
                  sel.active
                    ? 'bg-[var(--accent-soft)]'
                    : 'bg-transparent hover:bg-[var(--bg-subtle)]/50'
                }`}
              >
                <label className="flex flex-1 items-start gap-2.5 cursor-pointer min-w-[240px]">
                  <input
                    type="checkbox"
                    checked={sel.active}
                    onChange={(e) =>
                      onChangeSelections({
                        ...arcanaSelections,
                        [arcana.id]: { active: e.target.checked, tier: activeTier },
                      })
                    }
                    className="mt-0.5 h-4 w-4 rounded accent-[var(--accent)]"
                  />
                  <div>
                    <div className="font-semibold text-[var(--text-main)]">
                      {arcana.nameEn}
                      {appliesToChar && (
                        <span className="ml-2 font-mono text-[11px] font-medium text-[var(--accent-text)]">
                          · {tierData?.target === 'all' ? 'All Allies' : 'Match Grup'}
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)] mt-0.5">
                      {arcana.characters.map((c) => c.nameEn).join(', ')}
                      {tierData?.bonusText ? ` · ${tierData.bonusText}` : ''}
                    </div>
                  </div>
                </label>

                <select
                  aria-label={`Tier ${arcana.nameEn}`}
                  value={activeTier}
                  onChange={(e) =>
                    onChangeSelections({
                      ...arcanaSelections,
                      [arcana.id]: {
                        active: true,
                        tier: e.target.value as ArcanaTierKey,
                      },
                    })
                  }
                  className="w-24 rounded-lg border border-[var(--border-line)] bg-[var(--bg-subtle)] px-2 py-1.5 font-mono text-xs text-[var(--text-main)] focus:border-[var(--accent)] focus:outline-none cursor-pointer"
                >
                  {availableTiers.map((t) => (
                    <option key={t} value={t}>
                      {ARCANA_TIER_LABELS[t]}
                    </option>
                  ))}
                </select>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
