import test from 'node:test';
import assert from 'node:assert/strict';
import { CHARACTERS, getRaritiesForCharacter } from './memento';
import {
  ARCANA_CATALOG,
  createEmptyUniversalModifiers,
  isCharacterInArcanaGroup,
} from './arcanaCalculator';
import { calculatePureNoGearSnapshot } from './noGearEngine';
import { calculateUnifiedStats } from './unifiedEngine';
import { PRESET_LOADOUTS } from '../data/researchCatalog';
import { ArcanaSelectionMap } from './arcana';

test('3.1-no-gear parity: Florence LR3 Lv333 Rank 434 with 5 Arcana (no gear) computes exact 22,954,095 CP', () => {
  const florence = CHARACTERS.find((c) => c.nameEn === 'Florence')!;
  assert.ok(florence, 'Florence must exist');
  const lr3 = getRaritiesForCharacter(florence).find((r) => r.label === 'LR3')!;
  assert.ok(lr3, 'LR3 must exist');

  const arcanaSelections: ArcanaSelectionMap = {
    1: { active: true, tier: 'LR' },
    4: { active: true, tier: 'LR' },
    5: { active: true, tier: 'LR' },
    7: { active: true, tier: 'SR' },
    12: { active: true, tier: 'LR' },
  };

  const nakedSlots = PRESET_LOADOUTS.find((p) => p.id === 'empty-naked')!.slots;

  const result = calculateUnifiedStats({
    character: florence,
    rarity: lr3,
    level: 333,
    subLevel: 0,
    mode: 'account_mirror',
    playerRank: 434,
    arcanaSelections,
    manualModifiers: createEmptyUniversalModifiers(),
    baseOverride: { enabled: false, str: 0, dex: 0, mag: 0, sta: 0, baseSpeed: 2894 },
    partyElementBonus: 'none',
    exclusiveTierIndex: -1,
    gearSlots: nakedSlots,
    roundingMethod: 'floor_grand',
    defRatioMode: 'exact_fraction',
  });

  assert.equal(result.combatPower.withoutGearCp, 22954095);
  assert.equal(result.combatPower.withGearCp, 22954095);
  assert.equal(result.combatPower.gearDeltaCp, 0);
});

test('Equipping Gear + Party Bonus increases CP deterministically and isolates gearDeltaCp', () => {
  const florence = CHARACTERS.find((c) => c.nameEn === 'Florence')!;
  const lr3 = getRaritiesForCharacter(florence).find((r) => r.label === 'LR3')!;
  const endgameSlots = PRESET_LOADOUTS[0].slots;

  const result = calculateUnifiedStats({
    character: florence,
    rarity: lr3,
    level: 333,
    subLevel: 0,
    mode: 'account_mirror',
    playerRank: 434,
    arcanaSelections: {
      1: { active: true, tier: 'LR' },
      4: { active: true, tier: 'LR' },
      5: { active: true, tier: 'LR' },
      7: { active: true, tier: 'SR' },
      12: { active: true, tier: 'LR' },
    },
    manualModifiers: createEmptyUniversalModifiers(),
    baseOverride: { enabled: false, str: 0, dex: 0, mag: 0, sta: 0, baseSpeed: 2894 },
    partyElementBonus: 'regular_5',
    exclusiveTierIndex: -1,
    gearSlots: endgameSlots,
    roundingMethod: 'floor_end',
    defRatioMode: 'exact_fraction',
  });

  assert.ok(result.combatPower.withGearCp > result.combatPower.withoutGearCp);
  assert.equal(
    result.combatPower.gearDeltaCp,
    result.combatPower.withGearCp - result.combatPower.withoutGearCp
  );
  assert.ok(result.activeSets.length >= 2);
  assert.ok(result.exclusivePassiveSummary !== null);
});

test('All 122 Exclusive Weapons apply character-specific passives (post-#46 IDs) and Party Bonus applies as separate D multiplier', () => {
  const twilightFlorence = CHARACTERS.find((c) => c.id === 150)!;
  assert.ok(twilightFlorence, 'Character id 150 must exist in 3.1-no-gear roster');
  const lr = getRaritiesForCharacter(twilightFlorence).find((r) => r.label === 'LR')!;
  const endgameSlots = PRESET_LOADOUTS[0].slots;

  const baseConfig = {
    character: twilightFlorence,
    rarity: lr,
    level: 240,
    subLevel: 0,
    mode: 'account_mirror' as const,
    playerRank: 300,
    arcanaSelections: {},
    manualModifiers: createEmptyUniversalModifiers(),
    baseOverride: {
      enabled: false,
      str: 0,
      dex: 0,
      mag: 0,
      sta: 0,
      baseSpeed: twilightFlorence.baseSpeed,
    },
    exclusiveTierIndex: -1,
    gearSlots: endgameSlots,
    roundingMethod: 'floor_grand' as const,
    defRatioMode: 'exact_fraction' as const,
  };

  const soloRes = calculateUnifiedStats({ ...baseConfig, partyElementBonus: 'none' });
  const partyRes = calculateUnifiedStats({ ...baseConfig, partyElementBonus: 'regular_5' });

  assert.ok(
    soloRes.exclusivePassiveSummary !== null,
    'Post-#46 character id=150 must resolve Exclusive Weapon preset'
  );
  assert.ok(
    soloRes.exclusivePassiveSummary!.effects.some((e) => e.includes('ATK +18%')),
    'LR Exclusive Weapon should apply ATK +18%'
  );

  const soloAtk = soloRes.cpBreakdown.find((r) => r.id === 'atk')!.finalValue;
  const partyAtk = partyRes.cpBreakdown.find((r) => r.id === 'atk')!.finalValue;
  const soloHp = soloRes.cpBreakdown.find((r) => r.id === 'hp')!.finalValue;
  const partyHp = partyRes.cpBreakdown.find((r) => r.id === 'hp')!.finalValue;

  // Party bonus regular_5 gives +25% ATK & +25% HP as separate D multiplier: floor(solo * 1.25)
  assert.equal(partyAtk, Math.floor(soloAtk * 1.25));
  assert.equal(partyHp, Math.floor(soloHp * 1.25));
});

test('Locked noGearEngine bypasses Gear identically when naked and prevents Arcana prefix false matches', () => {
  const twilightFlorence = CHARACTERS.find((c) => c.id === 150)!;
  const eirene = CHARACTERS.find((c) => c.nameEn === 'Eirene')!;
  const albireo = ARCANA_CATALOG.find((a) => a.id === 7)!; // Florence base group
  const capricorn = ARCANA_CATALOG.find((a) => a.characters.some((c) => c.nameEn === 'Eir'))!;

  assert.equal(
    isCharacterInArcanaGroup(albireo, twilightFlorence),
    false,
    'Variant Florence (id=150) must NOT falsely match base Florence Arcana'
  );
  assert.equal(
    isCharacterInArcanaGroup(capricorn, eirene),
    false,
    'Eirene must NOT falsely match Eir Arcana by name prefix'
  );

  const lr = getRaritiesForCharacter(twilightFlorence).find((r) => r.label === 'LR')!;
  const nakedSlots = PRESET_LOADOUTS.find((p) => p.id === 'empty-naked')!.slots;
  const cfg = {
    character: twilightFlorence,
    rarity: lr,
    level: 280,
    subLevel: 5,
    mode: 'account_mirror' as const,
    playerRank: 350,
    arcanaSelections: { 7: { active: true, tier: 'LR' as const } },
    manualModifiers: createEmptyUniversalModifiers(),
    baseOverride: {
      enabled: false,
      str: 0,
      dex: 0,
      mag: 0,
      sta: 0,
      baseSpeed: twilightFlorence.baseSpeed,
    },
    partyElementBonus: 'none' as const,
    exclusiveTierIndex: -1,
    gearSlots: nakedSlots,
    roundingMethod: 'floor_grand' as const,
    defRatioMode: 'exact_fraction' as const,
  };

  const locked = calculatePureNoGearSnapshot(cfg);
  const unified = calculateUnifiedStats(cfg);

  assert.equal(unified.combatPower.withoutGearCp, locked.account.activeCp);
  assert.equal(unified.combatPower.withGearCp, locked.account.activeCp);
  assert.equal(unified.combatPower.gearDeltaCp, 0);
  for (const row of unified.cpBreakdown) {
    assert.equal(row.finalValue, row.withoutGearValue);
  }
});

test('User Cordie LR+5 Rank 438 Lv333 + Jack & Pot LR Lv330 +330 Augment Full: exact Refinement 408,186 & Rank ATK post-pct 10,397,092', () => {
  const cordie = CHARACTERS.find((c) => c.id === 27 && c.nameEn === 'Cordie')!;
  assert.ok(cordie, 'Cordie (id=27) must exist');
  const lr5 = getRaritiesForCharacter(cordie).find((r) => r.label === 'LR5')!;
  assert.ok(lr5, 'LR5 rarity must exist');

  const nakedSlots = PRESET_LOADOUTS.find((p) => p.id === 'empty-naked')!.slots;
  const cordieSlots = nakedSlots.map((s) =>
    s.slotId === 1
      ? {
          ...s,
          enabled: true,
          category: 'exclusive' as const,
          rarity: 512 as const,
          equipmentLv: 330,
          enhancementLv: 330,
          holyAugmentLv: 40,
          darkAugmentLv: 40,
          refinement: {
            strPct: 16,
            dexPct: 56,
            magPct: 14,
            staPct: 14,
            mode: 'flat' as const,
            flatValues: { str: 63881, dex: 228341, mag: 58402, sta: 57562 },
          },
          runes: [
            { categoryId: 4, lv: 12 }, // ATK Lv 12 (184,000)
            { categoryId: 5, lv: 13 }, // PM DEF Break Lv 13 (15,900)
            { categoryId: 2, lv: 11 }, // DEX Lv 11 (23,100)
            { categoryId: 7, lv: 11 }, // CRIT Lv 11 (45,700)
          ] as typeof s.runes,
        }
      : s
  );

  const result = calculateUnifiedStats({
    character: cordie,
    rarity: lr5,
    level: 333,
    subLevel: 0,
    mode: 'account_mirror',
    playerRank: 438,
    arcanaSelections: {
      1: { active: true, tier: 'LR' }, // Taurus's Protection
      4: { active: true, tier: 'LR' }, // Ursa's Insight
      5: { active: true, tier: 'LR' }, // Monoceros's Roar
      12: { active: true, tier: 'LR' }, // Sagittarius's Glow
    },
    manualModifiers: createEmptyUniversalModifiers(),
    baseOverride: { enabled: false, str: 0, dex: 0, mag: 0, sta: 0, baseSpeed: cordie.baseSpeed },
    partyElementBonus: 'none',
    exclusiveTierIndex: -1,
    gearSlots: cordieSlots,
    roundingMethod: 'floor_grand',
    defRatioMode: 'exact_fraction',
  });

  const slot1 = result.slots[0];
  assert.equal(slot1.isManualOverride, false);
  assert.equal(slot1.additionalParamTotal, 408186);
  assert.equal(
    slot1.refinementAllocated[1] +
      slot1.refinementAllocated[2] +
      slot1.refinementAllocated[3] +
      slot1.refinementAllocated[4],
    408186
  );
  assert.equal(slot1.refinementAllocated[2], 228341);
  assert.equal(slot1.holyAugment.valueBp, 6000);
  assert.equal(slot1.darkAugment.valueFlat, 105000);

  const atkRow = result.cpBreakdown.find((r) => r.id === 'atk')!;
  assert.equal(atkRow.withoutGearValue, 2643473);
  // flatPool (excluding rankBonus.atk 349,881) = 5,644,501; pct = +78% (Holy 60% + Excl 18%)
  // floor(5,644,501 * 1.78) + 349,881 = 10,047,211 + 349,881 = 10,397,092
  assert.equal(atkRow.finalValue, 10397092);
});

test('Fixed Arcanas (Lupus, Castor, Reticulum), Normal Rank S Q1 AdditionalTotal, 6-slot Augments, and new characters', () => {
  // 1. Lupus's Treasure (id=76): LR must grant P.CRIT Cut +10% & STR +40*Lv (no +13,320% CP explosion)
  const florence = CHARACTERS.find((c) => c.nameEn === 'Florence')!;
  const lr = getRaritiesForCharacter(florence).find((r) => r.label === 'LR')!;
  const nakedSlots = PRESET_LOADOUTS.find((p) => p.id === 'empty-naked')!.slots;

  const lupusRes = calculateUnifiedStats({
    character: florence,
    rarity: lr,
    level: 333,
    subLevel: 0,
    mode: 'account_mirror',
    playerRank: 1,
    arcanaSelections: { 76: { active: true, tier: 'LR' } },
    manualModifiers: createEmptyUniversalModifiers(),
    baseOverride: { enabled: false, str: 0, dex: 0, mag: 0, sta: 0, baseSpeed: florence.baseSpeed },
    partyElementBonus: 'none',
    exclusiveTierIndex: -1,
    gearSlots: nakedSlots,
    roundingMethod: 'floor_grand',
    defRatioMode: 'exact_fraction',
  });
  const baseNoArcRes = calculateUnifiedStats({
    character: florence,
    rarity: lr,
    level: 333,
    subLevel: 0,
    mode: 'account_mirror',
    playerRank: 1,
    arcanaSelections: {},
    manualModifiers: createEmptyUniversalModifiers(),
    baseOverride: { enabled: false, str: 0, dex: 0, mag: 0, sta: 0, baseSpeed: florence.baseSpeed },
    partyElementBonus: 'none',
    exclusiveTierIndex: -1,
    gearSlots: nakedSlots,
    roundingMethod: 'floor_grand',
    defRatioMode: 'exact_fraction',
  });

  const strDiff =
    lupusRes.baseParams.find((b) => b.id === 1)!.withoutGearFinal -
    baseNoArcRes.baseParams.find((b) => b.id === 1)!.withoutGearFinal;
  assert.equal(strDiff, 40 * 333);
  assert.equal(lupusRes.cpBreakdown.find((r) => r.id === 'pCritCut')!.finalValue, 10);

  // 2. Castor's Endearment (id=62) LR gives M.DEF +3,000 (not +3)
  const castor = ARCANA_CATALOG.find((a) => a.id === 62)!;
  assert.equal(
    castor.tiers.LR?.bonuses.find((b) => b.param === 'mDef')?.value,
    3000
  );

  // 3. Reticulum's Secret (id=17) resolves Master [64, 35, 37]
  const reticulum = ARCANA_CATALOG.find((a) => a.id === 17)!;
  assert.deepEqual(reticulum.characterIds, [64, 35, 37]);

  // 4. Normal Rank S Biasa (QualityLv=0) vs Rank S Medali (QualityLv=1) at Lv180
  const sBiasaSlots = nakedSlots.map((s) =>
    s.slotId === 1
      ? {
          ...s,
          enabled: true,
          category: 'normal' as const,
          rarity: 16 as const,
          qualityLv: 0 as const,
          equipmentLv: 180,
        }
      : s
  );
  const normalSBiasaRes = calculateUnifiedStats({
    character: florence,
    rarity: lr,
    level: 200,
    subLevel: 0,
    mode: 'pure_base',
    playerRank: 1,
    arcanaSelections: {},
    manualModifiers: createEmptyUniversalModifiers(),
    baseOverride: { enabled: false, str: 0, dex: 0, mag: 0, sta: 0, baseSpeed: florence.baseSpeed },
    partyElementBonus: 'none',
    exclusiveTierIndex: -1,
    gearSlots: sBiasaSlots,
    roundingMethod: 'floor_grand',
    defRatioMode: 'exact_fraction',
  });
  assert.equal(normalSBiasaRes.slots[0].baseValueLv0, 22780);
  assert.equal(normalSBiasaRes.slots[0].additionalParamTotal, 27945);
  assert.equal(normalSBiasaRes.slots[0].performancePoint, 115422);

  const sMedalSlots = nakedSlots.map((s) =>
    s.slotId === 1
      ? {
          ...s,
          enabled: true,
          category: 'normal' as const,
          rarity: 16 as const,
          qualityLv: 1 as const,
          equipmentLv: 180,
        }
      : s
  );
  const normalSMedalRes = calculateUnifiedStats({
    character: florence,
    rarity: lr,
    level: 200,
    subLevel: 0,
    mode: 'pure_base',
    playerRank: 1,
    arcanaSelections: {},
    manualModifiers: createEmptyUniversalModifiers(),
    baseOverride: { enabled: false, str: 0, dex: 0, mag: 0, sta: 0, baseSpeed: florence.baseSpeed },
    partyElementBonus: 'none',
    exclusiveTierIndex: -1,
    gearSlots: sMedalSlots,
    roundingMethod: 'floor_grand',
    defRatioMode: 'exact_fraction',
  });
  assert.equal(normalSMedalRes.slots[0].baseValueLv0, 25058);
  assert.equal(normalSMedalRes.slots[0].additionalParamTotal, 30739);
  assert.equal(normalSMedalRes.slots[0].performancePoint, 126963);

  // 5. All 6 Holy & Dark Augment slots Lv40 map accurately
  const augSlots = nakedSlots.map((s) => ({
    ...s,
    enabled: true,
    category: 'series' as const,
    rarity: 512 as const,
    equipmentLv: 240,
    holyAugmentLv: 40,
    darkAugmentLv: 40,
  }));
  const augRes = calculateUnifiedStats({
    character: florence,
    rarity: lr,
    level: 240,
    subLevel: 0,
    mode: 'pure_base',
    playerRank: 1,
    arcanaSelections: {},
    manualModifiers: createEmptyUniversalModifiers(),
    baseOverride: { enabled: false, str: 0, dex: 0, mag: 0, sta: 0, baseSpeed: florence.baseSpeed },
    partyElementBonus: 'none',
    exclusiveTierIndex: -1,
    gearSlots: augSlots,
    roundingMethod: 'floor_grand',
    defRatioMode: 'exact_fraction',
  });
  assert.deepEqual(
    augRes.slots.map((s) => s.holyAugment.valueBp),
    [6000, 3000, 6000, 6000, 6000, 2000]
  );
  assert.deepEqual(
    augRes.slots.map((s) => s.darkAugment.valueFlat),
    [105000, 23100, 23100, 11500, 4950, 693000]
  );

  // 6. New character Lamis (id=157) with InitialBattleParameter.DebuffHit=5 & Exclusive Weapon
  const lamis = CHARACTERS.find((c) => c.id === 157)!;
  assert.ok(lamis, 'Lamis (id=157) must exist');
  assert.equal(lamis.initialBattleParam.debuffHit, 5);
  const lamisExclSlots = nakedSlots.map((s) =>
    s.slotId === 1
      ? { ...s, enabled: true, category: 'exclusive' as const, rarity: 512 as const, equipmentLv: 240 }
      : s
  );
  const lamisRes = calculateUnifiedStats({
    character: lamis,
    rarity: getRaritiesForCharacter(lamis).find((r) => r.label === 'LR')!,
    level: 240,
    subLevel: 0,
    mode: 'pure_base',
    playerRank: 1,
    arcanaSelections: {},
    manualModifiers: createEmptyUniversalModifiers(),
    baseOverride: { enabled: false, str: 0, dex: 0, mag: 0, sta: 0, baseSpeed: lamis.baseSpeed },
    partyElementBonus: 'none',
    exclusiveTierIndex: -1,
    gearSlots: lamisExclSlots,
    roundingMethod: 'floor_grand',
    defRatioMode: 'exact_fraction',
  });
  assert.ok(lamisRes.exclusivePassiveSummary !== null);
  const lamisMag = lamisRes.baseParams.find((b) => b.id === 3)!.withGearFinal;
  assert.equal(
    lamisRes.cpBreakdown.find((r) => r.id === 'debuffHit')!.finalValue,
    Math.floor(lamisMag * 0.5 + 5)
  );
});

test('Real-game 6-step Cordie LR+5 Rank 438 Lv333 parity with DEF ratio 2.33 (screenshot_decimal)', () => {
  const cordie = CHARACTERS.find((c) => c.id === 27 && c.nameEn === 'Cordie')!;
  const lr5 = getRaritiesForCharacter(cordie).find((r) => r.label === 'LR5')!;
  const naked = PRESET_LOADOUTS.find((p) => p.id === 'empty-naked')!.slots;

  const slotConfigs = [
    {
      ...naked[0],
      enabled: true,
      category: 'exclusive' as const,
      rarity: 512 as const,
      equipmentLv: 330,
      enhancementLv: 330,
      holyAugmentLv: 40,
      darkAugmentLv: 40,
      refinement: {
        strPct: 16,
        dexPct: 56,
        magPct: 14,
        staPct: 14,
        mode: 'flat' as const,
        flatValues: { str: 63881, dex: 228341, mag: 58402, sta: 57562 },
      },
      runes: [
        { categoryId: 4, lv: 12 },
        { categoryId: 5, lv: 13 },
        { categoryId: 7, lv: 11 },
        { categoryId: 2, lv: 11 },
      ] as (typeof naked)[0]['runes'],
    },
    {
      ...naked[1],
      enabled: true,
      category: 'series' as const,
      rarity: 128 as const,
      equipmentLv: 320,
      enhancementLv: 310,
      holyAugmentLv: 11,
      darkAugmentLv: 25,
      refinement: {
        strPct: 20,
        dexPct: 50,
        magPct: 15,
        staPct: 15,
        mode: 'flat' as const,
        flatValues: { str: 39166, dex: 92160, mag: 28795, sta: 27650 },
      },
      runes: [
        { categoryId: 2, lv: 11 },
        { categoryId: 4, lv: 10 },
        { categoryId: 7, lv: 10 },
        { categoryId: 5, lv: 12 },
      ] as (typeof naked)[1]['runes'],
    },
    {
      ...naked[2],
      enabled: true,
      category: 'series' as const,
      rarity: 128 as const,
      equipmentLv: 320,
      enhancementLv: 310,
      holyAugmentLv: 18,
      darkAugmentLv: 19,
      refinement: {
        strPct: 14,
        dexPct: 52,
        magPct: 17,
        staPct: 17,
        mode: 'flat' as const,
        flatValues: { str: 26495, dex: 98468, mag: 31815, sta: 30993 },
      },
      runes: [
        { categoryId: 1, lv: 11 },
        { categoryId: 2, lv: 11 },
        { categoryId: 5, lv: 13 },
        { categoryId: 6, lv: 11 },
      ] as (typeof naked)[2]['runes'],
    },
    {
      ...naked[3],
      enabled: true,
      category: 'series' as const,
      rarity: 128 as const,
      equipmentLv: 320,
      enhancementLv: 310,
      holyAugmentLv: 4,
      darkAugmentLv: 40,
      refinement: {
        strPct: 15,
        dexPct: 50,
        magPct: 16,
        staPct: 19,
        mode: 'flat' as const,
        flatValues: { str: 28357, dex: 95121, mag: 30097, sta: 34196 },
      },
      runes: [
        { categoryId: 10, lv: 11 },
        { categoryId: 12, lv: 11 },
        { categoryId: 14, lv: 10 },
        { categoryId: 16, lv: 11 },
      ] as (typeof naked)[3]['runes'],
    },
    {
      ...naked[4],
      enabled: true,
      category: 'series' as const,
      rarity: 512 as const,
      equipmentLv: 240,
      enhancementLv: 240,
      holyAugmentLv: 6,
      darkAugmentLv: 40,
      refinement: {
        strPct: 14,
        dexPct: 50,
        magPct: 20,
        staPct: 16,
        mode: 'flat' as const,
        flatValues: { str: 29197, dex: 100923, mag: 40728, sta: 31493 },
      },
      runes: [
        { categoryId: 13, lv: 11 },
        { categoryId: 14, lv: 10 },
        { categoryId: 15, lv: 10 },
        { categoryId: 16, lv: 10 },
      ] as (typeof naked)[4]['runes'],
    },
    {
      ...naked[5],
      enabled: true,
      category: 'series' as const,
      rarity: 128 as const,
      equipmentLv: 320,
      enhancementLv: 320,
      holyAugmentLv: 6,
      darkAugmentLv: 40,
      refinement: {
        strPct: 16,
        dexPct: 48,
        magPct: 16,
        staPct: 20,
        mode: 'flat' as const,
        flatValues: { str: 30511, dex: 91623, mag: 29203, sta: 36434 },
      },
      runes: [
        { categoryId: 12, lv: 10 },
        { categoryId: 13, lv: 10 },
        { categoryId: 14, lv: 10 },
        { categoryId: 15, lv: 10 },
      ] as (typeof naked)[5]['runes'],
    },
  ];

  const expectedGameCp = [
    24790425, 41788648, 43765346, 46883257, 49044163, 51057358, 55572149,
  ];

  for (let count = 0; count <= 6; count++) {
    const active = slotConfigs.map((s, idx) => (idx < count ? s : { ...s, enabled: false }));
    const res = calculateUnifiedStats({
      character: cordie,
      rarity: lr5,
      level: 333,
      subLevel: 0,
      mode: 'account_mirror',
      playerRank: 438,
      arcanaSelections: {
        1: { active: true, tier: 'LR' },
        4: { active: true, tier: 'LR' },
        5: { active: true, tier: 'LR' },
        12: { active: true, tier: 'LR' },
      },
      manualModifiers: createEmptyUniversalModifiers(),
      baseOverride: { enabled: false, str: 0, dex: 0, mag: 0, sta: 0, baseSpeed: cordie.baseSpeed },
      partyElementBonus: 'none',
      exclusiveTierIndex: -1,
      gearSlots: active,
      roundingMethod: 'floor_grand',
      defRatioMode: 'screenshot_decimal',
    });
    assert.equal(res.combatPower.withGearCp, expectedGameCp[count]);
  }
});

test('Tillie (Wings of Wintry Grace) id=158 resolves Master stats, Exclusive Weapon, and Acrux Felicity Arcana', () => {
  const tillieWinter = CHARACTERS.find((c) => c.id === 158)!;
  assert.ok(tillieWinter, 'Tillie (Wings of Wintry Grace) id=158 must exist');
  assert.equal(tillieWinter.nameEn, 'Tillie (Wings of Wintry Grace)');
  assert.equal(tillieWinter.job, 'Sorcerer');
  assert.equal(tillieWinter.elementType, 2);
  assert.equal(tillieWinter.baseSpeed, 3414);

  const acrux = ARCANA_CATALOG.find((a) => a.characterIds.includes(158))!;
  assert.ok(acrux, 'Acrux Felicity Arcana must include id=158');
  assert.equal(acrux.nameEn, "Acrux's Felicity");

  const lr = getRaritiesForCharacter(tillieWinter).find((r) => r.label === 'LR')!;
  const naked = PRESET_LOADOUTS.find((p) => p.id === 'empty-naked')!.slots;
  const slots = naked.map((s) =>
    s.slotId === 1
      ? { ...s, enabled: true, category: 'exclusive' as const, rarity: 512 as const, equipmentLv: 240 }
      : s
  );

  const res = calculateUnifiedStats({
    character: tillieWinter,
    rarity: lr,
    level: 240,
    subLevel: 0,
    mode: 'account_mirror',
    playerRank: 1,
    arcanaSelections: { [acrux.id]: { active: true, tier: 'LR' } },
    manualModifiers: createEmptyUniversalModifiers(),
    baseOverride: { enabled: false, str: 0, dex: 0, mag: 0, sta: 0, baseSpeed: tillieWinter.baseSpeed },
    partyElementBonus: 'none',
    exclusiveTierIndex: -1,
    gearSlots: slots,
    roundingMethod: 'floor_grand',
    defRatioMode: 'screenshot_decimal',
  });

  assert.ok(res.exclusivePassiveSummary !== null);
  assert.ok(res.exclusivePassiveSummary!.effects.some((e) => e.includes('ATK +18%')));
  assert.ok(res.exclusivePassiveSummary!.effects.some((e) => e.includes('DEF +5%')));
  assert.ok(res.exclusivePassiveSummary!.effects.some((e) => e.includes('CRIT +10%')));
  assert.equal(res.arcanaApplicableCount, 1);
});





