import { useMemo, useState } from 'react';
import {
  BATTLE_PARAM_META,
  BATTLE_PARAM_ORDER,
  RARITY_META,
  formatParamChangeText,
  getCumulativeEnhancementCost,
  masterData,
  resolveSetIdFromGear,
} from '../engine/gearCalculator';
import { NORMAL_GEAR_NAMES, SERIES_GEAR_NAMES } from '../data/equipmentNames';
import { RESEARCH_FINDINGS } from '../data/researchCatalog';
import { RarityFlag } from '../engine/types';

type SubSection =
  | 'cp-weights'
  | 'gear-scaling'
  | 'enhancement'
  | 'augments'
  | 'sets'
  | 'runes'
  | 'findings';

const SUB_TABS: { id: SubSection; label: string }[] = [
  { id: 'cp-weights', label: 'Bobot Combat Power' },
  { id: 'gear-scaling', label: 'Base Gear (Lv 1–1000)' },
  { id: 'enhancement', label: 'Enhancement (+1–+1000)' },
  { id: 'augments', label: 'Holy & Dark Augment' },
  { id: 'sets', label: '14 Set Bonus' },
  { id: 'runes', label: '16 Rune (Lv 1–15)' },
  { id: 'findings', label: 'Temuan & Anomali' },
];

export function FormulaExplorerView() {
  const [subTab, setSubTab] = useState<SubSection>('cp-weights');
  const [selectedRarity, setSelectedRarity] = useState<RarityFlag>(512);
  const [selectedQualityLv, setSelectedQualityLv] = useState<0 | 1>(0);
  const [sampleBaseSum, setSampleBaseSum] = useState<number>(800000);
  const [runeSearch, setRuneSearch] = useState<string>('');
  const [enhStepView, setEnhStepView] = useState<'milestones' | 'high'>('milestones');

  const raritySeriesRows = useMemo(() => {
    if (selectedRarity <= 16) {
      const key =
        selectedRarity === 16 && selectedQualityLv === 1 ? '16_medal' : String(selectedRarity);
      const table = masterData.equipment.normal[key] ?? masterData.equipment.normal[String(selectedRarity)] ?? {};
      return Object.entries(table)
        .map(([lvStr, vals]) => {
          const lv = Number(lvStr);
          const warWep = NORMAL_GEAR_NAMES[`1_1_${lv}`];
          const snpWep = NORMAL_GEAR_NAMES[`1_2_${lv}`];
          const sorWep = NORMAL_GEAR_NAMES[`1_4_${lv}`];
          const bodyArmor = NORMAL_GEAR_NAMES[`5_7_${lv}`];
          return {
            lv,
            wep: vals[0],
            armor: vals[1],
            add: vals[2],
            exclWep: null as number | null,
            exclAdd: null as number | null,
            sampleTitle: warWep && snpWep && sorWep ? `${warWep} / ${snpWep} / ${sorWep}` : '—',
            sampleSub: bodyArmor ? `Armor: ${bodyArmor}` : '',
          };
        })
        .sort((a, b) => a.lv - b.lv);
    }
    const table = masterData.equipment.series[String(selectedRarity)] ?? {};
    const exTable = masterData.equipment.exclusive[String(selectedRarity)] ?? {};
    return Object.entries(table)
      .map(([lvStr, vals]) => {
        const lv = Number(lvStr);
        const ex = exTable[lvStr];
        const setId = resolveSetIdFromGear(selectedRarity, lv);
        const setName = setId ? masterData.sets.find((s) => s.id === setId)?.name : null;
        const warWep = setId ? SERIES_GEAR_NAMES[`${setId}_1_1`] : null;
        const snpWep = setId ? SERIES_GEAR_NAMES[`${setId}_1_2`] : null;
        const sorWep = setId ? SERIES_GEAR_NAMES[`${setId}_1_4`] : null;
        const bodyArmor = setId ? SERIES_GEAR_NAMES[`${setId}_5_7`] : null;
        return {
          lv,
          wep: vals[0],
          armor: vals[1],
          add: vals[2],
          exclWep: ex ? ex[0] : null,
          exclAdd: ex ? ex[1] : null,
          sampleTitle: warWep && snpWep && sorWep ? `${warWep} / ${snpWep} / ${sorWep}` : '—',
          sampleSub: setName && bodyArmor ? `${setName} · ${bodyArmor}` : setName ?? '',
        };
      })
      .sort((a, b) => a.lv - b.lv);
  }, [selectedRarity, selectedQualityLv]);

  const enhancementLevels = useMemo(() => {
    const milestones = [
      1, 10, 20, 30, 40, 50, 60, 61, 80, 100, 120, 140, 160, 180, 200, 220, 240, 241, 260, 280,
      300, 320, 340, 360, 380, 400, 440, 480, 500, 501, 550, 600, 650, 700, 750, 800, 850, 900,
      950, 1000,
    ];
    const high = Array.from({ length: 41 }, (_, i) => 600 + i * 10);
    const list = enhStepView === 'milestones' ? milestones : high;
    return list.map((lv) => ({
      lv,
      coeff: masterData.reinforcementCoefficients[lv] ?? 1,
      wepCost: getCumulativeEnhancementCost(1, lv),
      armorCost: getCumulativeEnhancementCost(3, lv),
    }));
  }, [enhStepView]);

  const filteredRunes = useMemo(() => {
    const q = runeSearch.trim().toLowerCase();
    if (!q) return masterData.runes;
    return masterData.runes.filter(
      (r) => r.name.toLowerCase().includes(q) || r.memo.toLowerCase().includes(q)
    );
  }, [runeSearch]);

  return (
    <div className="space-y-6">
      {/* Interactive Segmented Control */}
      <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-1.5 shadow-[var(--card-shadow)]">
        {SUB_TABS.map((t) => {
          const active = subTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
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

      {/* 1. Combat Power Weights */}
      {subTab === 'cp-weights' && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-6 shadow-[var(--card-shadow)] space-y-4">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-base font-semibold text-[var(--text-main)]">
                  Tabel Konversi 20 Battle Parameters ke Combat Power
                </h2>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                  Sumber terverifikasi dari tabel riset wazu_019 (19 battle stat + Speed × SumPotential / 8000).
                </p>
              </div>
              <div className="flex items-center gap-3">
                <label
                  htmlFor="base-sum-input"
                  className="text-xs font-medium text-[var(--text-muted)] whitespace-nowrap"
                >
                  Simulasi Total BaseParam (STR+DEX+MAG+STA):
                </label>
                <input
                  id="base-sum-input"
                  type="number"
                  min={0}
                  step={50000}
                  value={sampleBaseSum}
                  onChange={(e) => setSampleBaseSum(Math.max(0, Number(e.target.value) || 0))}
                  className="w-36 rounded-xl border border-[var(--border-line)] bg-[var(--bg-subtle)] px-3 py-1.5 font-mono text-xs text-[var(--text-main)] tabular-nums focus:border-[var(--accent)] focus:bg-[var(--bg-surface)] focus:outline-none"
                />
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-[var(--border-line)]">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[var(--border-line)] bg-[var(--bg-subtle)]/75 text-xs font-semibold text-[var(--text-muted)]">
                    <th className="py-2.5 px-4">ID</th>
                    <th className="py-2.5 px-4">Parameter</th>
                    <th className="py-2.5 px-4 text-right">Bobot CP</th>
                    <th className="py-2.5 px-4 text-right">+1 Unit (+0.1% jika %)</th>
                    <th className="py-2.5 px-4">Catatan Sumber &amp; Strategi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-line)]">
                  {BATTLE_PARAM_ORDER.map((id) => {
                    const meta = BATTLE_PARAM_META[id];
                    let unitCp = '0';
                    if (typeof meta.cpWeight !== 'number') {
                      unitCp = (sampleBaseSum / 8000).toFixed(2);
                    } else if (meta.isPercentStat) {
                      unitCp = (meta.cpWeight * 0.1).toLocaleString('en-US', {
                        maximumFractionDigits: 2,
                      });
                    } else {
                      unitCp = meta.cpWeight.toLocaleString('en-US', {
                        maximumFractionDigits: 3,
                      });
                    }

                    let note = 'Stat tempur standar';
                    if (id === 19)
                      note = 'Rumus dinamis: (STR+DEX+MAG+STA) × SPD / 8000. Kenaikan SPD melonjakkan CP di endgame.';
                    else if (id === 12 || id === 14 || id === 20)
                      note = 'Bobot flat tertinggi (7.0 CP/poin). Dark Armor Lv40 memberi +4,950 DEF Break.';
                    else if (id === 13)
                      note = 'Rasio eksak 7/3 (2.3333... CP/poin; ringkasan tampilan memakai 2.33).';
                    else if (id === 7 || id === 8)
                      note = 'Bobot 3.0 CP/poin; Dark Helmet Lv40 memberi +11,500 CRIT flat.';
                    else if (id === 9 || id === 10 || id === 11)
                      note = 'Dapat dinaikkan tinggi lewat Holy Augment (Gauntlet/Helmet/Armor +60%).';
                    else if (id === 17 || id === 18)
                      note = 'Shoes Holy Augment (+20% HP Drain) & Chaos Party Bonus.';
                    else if (id === 2)
                      note = 'Weapon Base × Enhancement + Holy ATK% + Set + Exclusive + Job Base Stat.';

                    return (
                      <tr key={id} className="hover:bg-[var(--bg-subtle)]/40 transition-colors">
                        <td className="py-2.5 px-4 font-mono text-xs text-[var(--text-faint)] tabular-nums">
                          {id}
                        </td>
                        <td className="py-2.5 px-4 font-medium text-[var(--text-main)]">
                          {meta.label}
                        </td>
                        <td className="py-2.5 px-4 text-right font-mono text-xs font-semibold text-[var(--accent-text)] tabular-nums">
                          {meta.cpWeightLabel}
                        </td>
                        <td className="py-2.5 px-4 text-right font-mono text-xs text-[var(--text-main)] tabular-nums">
                          +{unitCp} CP
                        </td>
                        <td className="py-2.5 px-4 text-xs text-[var(--text-muted)]">{note}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-6 shadow-[var(--card-shadow)] space-y-4">
            <div>
              <h3 className="text-base font-semibold text-[var(--text-main)]">
                Party Element Bonus (ElementBonusMB — 9 Kondisi)
              </h3>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                Diterapkan di lapisan pengali global untuk Party Combat Power. Party Chaos bersifat kumulatif tiap anggota (1–5).
              </p>
            </div>
            <div className="overflow-x-auto rounded-xl border border-[var(--border-line)]">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[var(--border-line)] bg-[var(--bg-subtle)]/75 text-xs font-semibold text-[var(--text-muted)]">
                    <th className="py-2.5 px-4">Konfigurasi Party</th>
                    <th className="py-2.5 px-4">Efek Master</th>
                    <th className="py-2.5 px-4">Dampak ke Combat Power</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-line)]">
                  {masterData.elementBonuses.map((eb) => (
                    <tr key={eb.Id} className="hover:bg-[var(--bg-subtle)]/40 transition-colors">
                      <td className="py-2.5 px-4 font-medium text-[var(--text-main)]">{eb.Memo}</td>
                      <td className="py-2.5 px-4 font-mono text-xs text-[var(--text-main)]">
                        {eb.BattleParameterChangeInfos.map((i) =>
                          formatParamChangeText(
                            false,
                            i.BattleParameterType,
                            i.ChangeParameterType,
                            i.Value
                          )
                        ).join(' · ')}
                      </td>
                      <td className="py-2.5 px-4 text-xs text-[var(--text-muted)]">
                        {eb.ConditionType === 0
                          ? 'Mengalikan HP & ATK seluruh tim → kenaikan CP sangat besar'
                          : 'Khusus karakter Chaos; nilai tetap (Drain/Break/Counter/CritDmg) memberi CP konstan'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 2. Base Gear Scaling */}
      {subTab === 'gear-scaling' && (
        <div className="rounded-2xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-6 shadow-[var(--card-shadow)] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-[var(--text-main)]">
                Tabel Base Stat &amp; Additional Parameter Total (EquipmentMB)
              </h2>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                Nilai murni pada Enhancement +0 sebelum dikalikan ReinforcementCoefficient.
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { rarity: 1, qualityLv: 0, label: 'D' },
                  { rarity: 2, qualityLv: 0, label: 'C' },
                  { rarity: 4, qualityLv: 0, label: 'B' },
                  { rarity: 8, qualityLv: 0, label: 'A' },
                  { rarity: 16, qualityLv: 0, label: 'S (Biasa)' },
                  { rarity: 16, qualityLv: 1, label: 'S (Medali)' },
                  { rarity: 32, qualityLv: 0, label: `R · ${RARITY_META[32].setName}` },
                  { rarity: 64, qualityLv: 0, label: `SR · ${RARITY_META[64].setName}` },
                  { rarity: 128, qualityLv: 0, label: `SSR · ${RARITY_META[128].setName}` },
                  { rarity: 256, qualityLv: 0, label: `UR · ${RARITY_META[256].setName}` },
                  { rarity: 512, qualityLv: 0, label: `LR · ${RARITY_META[512].setName}` },
                ] as { rarity: RarityFlag; qualityLv: 0 | 1; label: string }[]
              ).map((item) => {
                const active =
                  selectedRarity === item.rarity &&
                  (item.rarity !== 16 || selectedQualityLv === item.qualityLv);
                return (
                  <button
                    key={`${item.rarity}-${item.qualityLv}`}
                    type="button"
                    onClick={() => {
                      setSelectedRarity(item.rarity);
                      setSelectedQualityLv(item.qualityLv);
                    }}
                    className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-[var(--accent)] text-white'
                        : 'border border-[var(--border-line)] bg-[var(--bg-subtle)] text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-main)]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          {selectedRarity === 16 && (
            <div className="rounded-xl border border-[var(--border-line)] bg-[var(--bg-subtle)]/65 px-4 py-2.5 text-xs text-[var(--text-muted)]">
              <strong className="text-[var(--text-main)]">Normal Rank S (QualityLv 0)</strong> vs{' '}
              <strong className="text-[var(--warm-text)]">Rank S Medali / S+ (QualityLv 1)</strong>:{' '}
              S Medali memberi <strong className="font-mono text-[var(--text-main)]">+10%</strong> lebih tinggi pada Base ATK/Armor (+0), Additional Parameter Total, dan Performance Point dibanding S Biasa (contoh Lv 180 Weapon: 22,780 → 25,058 ATK).
            </div>
          )}

          {selectedRarity >= 32 && (
            <div className="rounded-xl border border-[var(--border-line)] bg-[var(--bg-subtle)]/65 px-4 py-2.5 text-xs text-[var(--text-muted)]">
              Penamaan item mengikuti data asli <strong className="text-[var(--text-main)]">EquipmentMB</strong> untuk 14 Series Set (berbeda per Job Warrior/Sniper/Sorcerer &amp; per Slot). Sebanyak <strong className="text-[var(--text-main)]">123 karakter</strong> memiliki Exclusive Weapon unik (SSR/UR/LR), sedangkan <strong className="text-[var(--text-main)]">16 karakter</strong> dasar R/N (seperti Monica) tidak memiliki Exclusive Weapon.
            </div>
          )}

          <div className="overflow-x-auto max-h-[520px] overflow-y-auto rounded-xl border border-[var(--border-line)]">
            <table className="w-full text-left border-collapse text-sm">
              <thead className="sticky top-0 bg-[var(--bg-subtle)] border-b border-[var(--border-line)] text-xs font-semibold text-[var(--text-muted)]">
                <tr>
                  <th className="py-2.5 px-4">Gear Lv</th>
                  <th className="py-2.5 px-4">Nama Asli (Warrior / Sniper / Sorcerer · Armor)</th>
                  <th className="py-2.5 px-4 text-right">Weapon ATK (+0)</th>
                  <th className="py-2.5 px-4 text-right">Armor / Sub Base (+0)</th>
                  <th className="py-2.5 px-4 text-right">Additional Total</th>
                  <th className="py-2.5 px-4 text-right">Exclusive Wep ATK (+0)</th>
                  <th className="py-2.5 px-4 text-right">Exclusive Add Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-line)] font-mono text-xs tabular-nums">
                {raritySeriesRows.map((row) => (
                  <tr key={row.lv} className="hover:bg-[var(--bg-subtle)]/40">
                    <td className="py-2 px-4 font-semibold text-[var(--text-main)] whitespace-nowrap">
                      Lv {row.lv}
                    </td>
                    <td className="py-2 px-4 font-sans text-xs text-[var(--text-main)] min-w-[240px]">
                      <div className="font-medium">{row.sampleTitle}</div>
                      {row.sampleSub && (
                        <div className="text-[11px] text-[var(--text-faint)]">{row.sampleSub}</div>
                      )}
                    </td>
                    <td className="py-2 px-4 text-right text-[var(--text-main)]">
                      {row.wep.toLocaleString('en-US')}
                    </td>
                    <td className="py-2 px-4 text-right text-[var(--text-main)]">
                      {row.armor.toLocaleString('en-US')}
                    </td>
                    <td className="py-2 px-4 text-right text-[var(--accent-text)]">
                      {row.add.toLocaleString('en-US')}
                    </td>
                    <td className="py-2 px-4 text-right text-[var(--warm-text)]">
                      {row.exclWep !== null ? row.exclWep.toLocaleString('en-US') : '—'}
                    </td>
                    <td className="py-2 px-4 text-right text-[var(--warm-text)]">
                      {row.exclAdd !== null ? row.exclAdd.toLocaleString('en-US') : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 3. Enhancement */}
      {subTab === 'enhancement' && (
        <div className="rounded-2xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-6 shadow-[var(--card-shadow)] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-[var(--text-main)]">
                Koefisien Enhancement (+1 s/d +1000) &amp; Biaya Akumulatif
              </h2>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                Dari EquipmentReinforcementParameterMB &amp; EquipmentReinforcementMaterialMB. Biaya Armor = 50% Weapon.
              </p>
            </div>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => setEnhStepView('milestones')}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                  enhStepView === 'milestones'
                    ? 'bg-[var(--accent)] text-white'
                    : 'border border-[var(--border-line)] bg-[var(--bg-subtle)] text-[var(--text-muted)] hover:text-[var(--text-main)]'
                }`}
              >
                Milestone +1..+1000
              </button>
              <button
                type="button"
                onClick={() => setEnhStepView('high')}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                  enhStepView === 'high'
                    ? 'bg-[var(--accent)] text-white'
                    : 'border border-[var(--border-line)] bg-[var(--bg-subtle)] text-[var(--text-muted)] hover:text-[var(--text-main)]'
                }`}
              >
                Rentang +600..+1000
              </button>
            </div>
          </div>

          <div className="overflow-x-auto max-h-[520px] overflow-y-auto rounded-xl border border-[var(--border-line)]">
            <table className="w-full text-left border-collapse text-sm">
              <thead className="sticky top-0 bg-[var(--bg-subtle)] border-b border-[var(--border-line)] text-xs font-semibold text-[var(--text-muted)]">
                <tr>
                  <th className="py-2.5 px-4">Enh Lv</th>
                  <th className="py-2.5 px-4 text-right">Multiplier</th>
                  <th className="py-2.5 px-4 text-right">Wep Gold (Kumulatif)</th>
                  <th className="py-2.5 px-4 text-right">Wep Water</th>
                  <th className="py-2.5 px-4 text-right">Wep Elixir</th>
                  <th className="py-2.5 px-4 text-right">Armor Elixir (50%)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-line)] font-mono text-xs tabular-nums">
                {enhancementLevels.map((row) => (
                  <tr
                    key={row.lv}
                    className={
                      row.lv === 60 || row.lv === 240 || row.lv === 500
                        ? 'bg-[var(--warm-soft)]'
                        : 'hover:bg-[var(--bg-subtle)]/40'
                    }
                  >
                    <td className="py-2 px-4 font-semibold text-[var(--text-main)]">+{row.lv}</td>
                    <td className="py-2 px-4 text-right text-[var(--accent-text)] font-semibold">
                      ×{row.coeff.toFixed(4)}
                    </td>
                    <td className="py-2 px-4 text-right text-[var(--text-muted)]">
                      {row.wepCost.gold.toLocaleString('en-US')}
                    </td>
                    <td className="py-2 px-4 text-right text-[var(--text-muted)]">
                      {row.wepCost.water.toLocaleString('en-US')}
                    </td>
                    <td className="py-2 px-4 text-right text-[var(--warm-text)]">
                      {row.wepCost.elixir.toLocaleString('en-US')}
                    </td>
                    <td className="py-2 px-4 text-right text-[var(--text-muted)]">
                      {row.armorCost.elixir.toLocaleString('en-US')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 4. Holy & Dark Augments */}
      {subTab === 'augments' && (
        <div className="rounded-2xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-6 shadow-[var(--card-shadow)] space-y-4">
          <div>
            <h2 className="text-base font-semibold text-[var(--text-main)]">
              Holy Augment (%) vs Dark Augment (Flat) Lv 0–40
            </h2>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Holy Augment menggunakan basis points (6,000 = 60.0%). Dark Augment langsung menambah Flat stat.
            </p>
          </div>
          <div className="overflow-x-auto max-h-[520px] overflow-y-auto rounded-xl border border-[var(--border-line)]">
            <table className="w-full text-left border-collapse text-sm">
              <thead className="sticky top-0 bg-[var(--bg-subtle)] border-b border-[var(--border-line)] text-xs font-semibold text-[var(--text-muted)]">
                <tr>
                  <th className="py-2.5 px-2.5">Lv</th>
                  <th className="py-2.5 px-2.5 text-right">EXP Total</th>
                  <th className="py-2.5 px-2.5 text-right">Holy Wep ATK%</th>
                  <th className="py-2.5 px-2.5 text-right">Holy Sub ACC%</th>
                  <th className="py-2.5 px-2.5 text-right">Holy Hands CritDmg</th>
                  <th className="py-2.5 px-2.5 text-right">Holy Head P.Cut</th>
                  <th className="py-2.5 px-2.5 text-right">Holy Body M.Cut</th>
                  <th className="py-2.5 px-2.5 text-right">Holy Feet Drain</th>
                  <th className="py-2.5 px-2.5 text-right">Dark Wep ATK</th>
                  <th className="py-2.5 px-2.5 text-right">Dark Sub P.DEF</th>
                  <th className="py-2.5 px-2.5 text-right">Dark Hands M.DEF</th>
                  <th className="py-2.5 px-2.5 text-right">Dark Head CRIT</th>
                  <th className="py-2.5 px-2.5 text-right">Dark Body Break</th>
                  <th className="py-2.5 px-2.5 text-right">Dark Feet HP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-line)] font-mono text-xs tabular-nums">
                {masterData.holyAugment.map((h, i) => {
                  const d = masterData.darkAugment[i];
                  const fmtPct = (bp: number) => `+${(bp / 100).toFixed(bp % 10 === 0 ? 1 : 2)}%`;
                  return (
                    <tr key={h.lv} className="hover:bg-[var(--bg-subtle)]/40">
                      <td className="py-2 px-2.5 font-semibold text-[var(--text-main)]">Lv {h.lv}</td>
                      <td className="py-2 px-2.5 text-right text-[var(--text-faint)]">{h.exp}</td>
                      <td className="py-2 px-2.5 text-right text-[var(--warm-text)]">{fmtPct(h.weaponAtkPct)}</td>
                      <td className="py-2 px-2.5 text-right text-[var(--warm-text)]">{fmtPct(h.subAccPct)}</td>
                      <td className="py-2 px-2.5 text-right text-[var(--warm-text)]">{fmtPct(h.gauntletCritDmgPct)}</td>
                      <td className="py-2 px-2.5 text-right text-[var(--warm-text)]">{fmtPct(h.helmetPCritCutPct)}</td>
                      <td className="py-2 px-2.5 text-right text-[var(--warm-text)]">{fmtPct(h.armorMCritCutPct)}</td>
                      <td className="py-2 px-2.5 text-right text-[var(--warm-text)]">{fmtPct(h.shoesHpDrainPct)}</td>
                      <td className="py-2 px-2.5 text-right text-[var(--accent-text)]">
                        +{d.weaponAtk.toLocaleString('en-US')}
                      </td>
                      <td className="py-2 px-2.5 text-right text-[var(--accent-text)]">
                        +{d.subPDef.toLocaleString('en-US')}
                      </td>
                      <td className="py-2 px-2.5 text-right text-[var(--accent-text)]">
                        +{d.gauntletMDef.toLocaleString('en-US')}
                      </td>
                      <td className="py-2 px-2.5 text-right text-[var(--accent-text)]">
                        +{d.helmetCrit.toLocaleString('en-US')}
                      </td>
                      <td className="py-2 px-2.5 text-right text-[var(--accent-text)]">
                        +{d.armorDefBreak.toLocaleString('en-US')}
                      </td>
                      <td className="py-2 px-2.5 text-right text-[var(--accent-text)]">
                        +{d.shoesHp.toLocaleString('en-US')}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 5. 14 Gear Sets */}
      {subTab === 'sets' && (
        <div className="rounded-2xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-6 shadow-[var(--card-shadow)] space-y-4">
          <div>
            <h2 className="text-base font-semibold text-[var(--text-main)]">
              Seluruh 14 Series Gear Set Bonuses (EquipmentSetMB)
            </h2>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Exclusive Weapon ikut terhitung ke set dengan Rarity yang sama (SSR=Astaroth, UR=Michael, LR=Metatron).
            </p>
          </div>
          <div className="overflow-x-auto rounded-xl border border-[var(--border-line)]">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[var(--border-line)] bg-[var(--bg-subtle)]/75 text-xs font-semibold text-[var(--text-muted)]">
                  <th className="py-2.5 px-4">Nama Set</th>
                  <th className="py-2.5 px-4">Tier Master</th>
                  <th className="py-2.5 px-4">2-Piece Bonus</th>
                  <th className="py-2.5 px-4">4-Piece Bonus</th>
                  <th className="py-2.5 px-4">6-Piece Bonus</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-line)]">
                {masterData.sets.map((s) => {
                  const fmt = (count: number) => {
                    const ef = s.effects.find((e) => e.count === count);
                    if (!ef) return '—';
                    if (ef.base) {
                      return formatParamChangeText(
                        true,
                        ef.base.BaseParameterType,
                        ef.base.ChangeParameterType,
                        ef.base.Value
                      );
                    }
                    if (ef.battle) {
                      return formatParamChangeText(
                        false,
                        ef.battle.BattleParameterType,
                        ef.battle.ChangeParameterType,
                        ef.battle.Value
                      );
                    }
                    return '—';
                  };
                  return (
                    <tr key={s.id} className="hover:bg-[var(--bg-subtle)]/40">
                      <td className="py-3 px-4 font-semibold text-[var(--text-main)]">{s.name}</td>
                      <td className="py-3 px-4 font-mono text-xs text-[var(--text-faint)]">{s.memo}</td>
                      <td className="py-3 px-4 font-mono text-xs text-[var(--text-main)]">{fmt(2)}</td>
                      <td className="py-3 px-4 font-mono text-xs text-[var(--accent-text)] font-semibold">
                        {fmt(4)}
                      </td>
                      <td className="py-3 px-4 font-mono text-xs text-[var(--warm-text)] font-semibold">
                        {fmt(6)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 6. 16 Runes */}
      {subTab === 'runes' && (
        <div className="rounded-2xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-6 shadow-[var(--card-shadow)] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-[var(--text-main)]">
                Semua 16 Tipe Rune (SphereMB · Lv 1–15)
              </h2>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                9 Attack Runes (Weapon, Accessory, Gauntlet) · 7 Defense Runes (Helmet, Armor, Shoes).
              </p>
            </div>
            <input
              type="search"
              placeholder="Cari nama rune (SPD, Break, ATK...)"
              value={runeSearch}
              onChange={(e) => setRuneSearch(e.target.value)}
              className="w-64 rounded-xl border border-[var(--border-line)] bg-[var(--bg-subtle)] px-3 py-1.5 text-xs text-[var(--text-main)] placeholder:text-[var(--text-faint)] focus:border-[var(--accent)] focus:bg-[var(--bg-surface)] focus:outline-none"
            />
          </div>
          <div className="overflow-x-auto rounded-xl border border-[var(--border-line)]">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[var(--border-line)] bg-[var(--bg-subtle)]/75 text-xs font-semibold text-[var(--text-muted)]">
                  <th className="py-2.5 px-3">Rune</th>
                  <th className="py-2.5 px-3">Sisi</th>
                  <th className="py-2.5 px-2 text-right">Lv 1</th>
                  <th className="py-2.5 px-2 text-right">Lv 5</th>
                  <th className="py-2.5 px-2 text-right">Lv 8</th>
                  <th className="py-2.5 px-2 text-right">Lv 9</th>
                  <th className="py-2.5 px-2 text-right">Lv 10</th>
                  <th className="py-2.5 px-2 text-right">Lv 12</th>
                  <th className="py-2.5 px-2 text-right">Lv 15</th>
                  <th className="py-2.5 px-3 text-right">Efisiensi Lv8→9</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-line)] font-mono text-xs tabular-nums">
                {filteredRunes.map((r) => {
                  const eff8to9 = ((r.values[8] / (2 * r.values[7])) * 100).toFixed(1);
                  return (
                    <tr key={r.categoryId} className="hover:bg-[var(--bg-subtle)]/40">
                      <td className="py-2.5 px-3 font-sans font-semibold text-[var(--text-main)]">
                        {r.name}
                      </td>
                      <td className="py-2.5 px-3 font-sans text-[var(--text-muted)]">
                        {r.isAttack ? 'Attack (Kiri)' : 'Defense (Kanan)'}
                      </td>
                      <td className="py-2.5 px-2 text-right text-[var(--text-muted)]">
                        {r.values[0].toLocaleString('en-US')}
                      </td>
                      <td className="py-2.5 px-2 text-right text-[var(--text-muted)]">
                        {r.values[4].toLocaleString('en-US')}
                      </td>
                      <td className="py-2.5 px-2 text-right text-[var(--text-muted)]">
                        {r.values[7].toLocaleString('en-US')}
                      </td>
                      <td className="py-2.5 px-2 text-right text-[var(--accent-text)] font-semibold">
                        {r.values[8].toLocaleString('en-US')}
                      </td>
                      <td className="py-2.5 px-2 text-right text-[var(--text-muted)]">
                        {r.values[9].toLocaleString('en-US')}
                      </td>
                      <td className="py-2.5 px-2 text-right text-[var(--text-muted)]">
                        {r.values[11].toLocaleString('en-US')}
                      </td>
                      <td className="py-2.5 px-2 text-right text-[var(--warm-text)] font-semibold">
                        {r.values[14].toLocaleString('en-US')}
                      </td>
                      <td className="py-2.5 px-3 text-right text-[var(--text-muted)]">{eff8to9}%</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 7. Findings */}
      {subTab === 'findings' && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {RESEARCH_FINDINGS.map((item) => (
            <article
              key={item.id}
              className="rounded-2xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-6 shadow-[var(--card-shadow)] flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
                  <span className="font-mono text-[var(--accent-text)]">{item.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{item.source}</span>
                </div>
                <h3 className="text-base font-bold text-[var(--text-main)]">{item.title}</h3>
                <p className="text-sm leading-relaxed text-[var(--text-muted)]">{item.keyTakeaway}</p>
              </div>
              <div className="rounded-xl border border-[var(--border-line)] bg-[var(--bg-subtle)]/75 px-3.5 py-2.5 font-mono text-xs text-[var(--text-main)] break-words">
                {item.formula}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
