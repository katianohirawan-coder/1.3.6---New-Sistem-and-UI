import test from 'node:test';
import assert from 'node:assert/strict';
import { CHARACTERS } from '../engine/memento';
import { PRESET_LOADOUTS } from '../data/researchCatalog';
import { characterHasExclusiveWeapon } from '../data/equipmentNames';
import {
  awakenSlotRarity,
  clampEnhancementToGearLevel,
  getGearDisplayMeta,
  randomizeRefinementWazu,
  sanitizeSlotsForCharacter,
  updateSlotEquipmentLevel,
} from './gearHelpers';

test('clampEnhancementToGearLevel guarantees enhancementLv never exceeds equipmentLv', () => {
  assert.equal(clampEnhancementToGearLevel(330, 320), 320);
  assert.equal(clampEnhancementToGearLevel(500, 240), 240);
  assert.equal(clampEnhancementToGearLevel(180, 240), 180);
  assert.equal(clampEnhancementToGearLevel(-5, 240), 0);
  assert.equal(clampEnhancementToGearLevel(1200, 1100), 1000);
});

test('randomizeRefinementWazu enforces 60% single-stat cap and exact AdditionalParameterTotal sum', () => {
  const total = 408186;
  const maxAllowed = Math.floor(total * 0.6);

  // Deterministic PRNG check across 20 runs
  let seed = 42;
  const rng = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  for (let i = 0; i < 20; i++) {
    const res = randomizeRefinementWazu(total, rng);
    assert.equal(res.str + res.dex + res.mag + res.sta, total);
    assert.ok(res.str >= 0 && res.str <= maxAllowed);
    assert.ok(res.dex >= 0 && res.dex <= maxAllowed);
    assert.ok(res.mag >= 0 && res.mag <= maxAllowed);
    assert.ok(res.sta >= 0 && res.sta <= maxAllowed);
  }
});

test('awakenSlotRarity upgrades Satan Lv200 to Michael UR Lv240 and clamps enhancement on downgrade', () => {
  const baseSlots = PRESET_LOADOUTS.find((p) => p.id === 'midgame-satan-240')!.slots;
  const satanArmorLv200 = { ...baseSlots[4], rarity: 128 as const, equipmentLv: 200, enhancementLv: 200 };

  const awakenedToMichael = awakenSlotRarity(satanArmorLv200, 256);
  assert.equal(awakenedToMichael.rarity, 256);
  assert.equal(awakenedToMichael.equipmentLv, 240);

  const loweredLv = updateSlotEquipmentLevel({ ...satanArmorLv200, equipmentLv: 320, enhancementLv: 320 }, 240);
  assert.equal(loweredLv.equipmentLv, 240);
  assert.equal(loweredLv.enhancementLv, 240);
});

test('awakenSlotRarity supports Normal Rank A -> S (Biasa) -> S (Medali) transitions with authentic names', () => {
  const cordie = CHARACTERS.find((c) => c.id === 27)!;
  const baseSlots = PRESET_LOADOUTS.find((p) => p.id === 'midgame-satan-240')!.slots;
  const normalWep = {
    ...baseSlots[0],
    category: 'normal' as const,
    rarity: 8 as const,
    qualityLv: 0 as const,
    equipmentLv: 180,
    enhancementLv: 180,
  };

  const toSBiasa = { ...normalWep, ...awakenSlotRarity(normalWep, 16, 0) };
  assert.equal(toSBiasa.rarity, 16);
  assert.equal(toSBiasa.qualityLv, 0);
  assert.equal(getGearDisplayMeta(toSBiasa, cordie, [toSBiasa]).rarityLabel, 'S');
  assert.equal(getGearDisplayMeta(toSBiasa, cordie, [toSBiasa]).gearName, 'Shot of Brilliance');

  const toSMedal = { ...toSBiasa, ...awakenSlotRarity(toSBiasa, 16, 1) };
  assert.equal(toSMedal.rarity, 16);
  assert.equal(toSMedal.qualityLv, 1);
  assert.equal(getGearDisplayMeta(toSMedal, cordie, [toSMedal]).rarityLabel, 'S (Medali)');
  assert.equal(getGearDisplayMeta(toSMedal, cordie, [toSMedal]).gearName, 'Shot of Brilliance');
});

test('getGearDisplayMeta resolves authentic Exclusive Weapon names per character and hides exclusive for base R/N chars', () => {
  const fia = CHARACTERS.find((c) => c.id === 60)!;
  const florence = CHARACTERS.find((c) => c.id === 8)!;
  const tillieWinter = CHARACTERS.find((c) => c.id === 158)!;
  const cordie = CHARACTERS.find((c) => c.id === 27)!;
  const monica = CHARACTERS.find((c) => c.id === 1)!;

  assert.equal(characterHasExclusiveWeapon(fia.id), true);
  assert.equal(characterHasExclusiveWeapon(florence.id), true);
  assert.equal(characterHasExclusiveWeapon(tillieWinter.id), true);
  assert.equal(characterHasExclusiveWeapon(monica.id), false);

  const endgame = PRESET_LOADOUTS[0].slots;
  assert.equal(getGearDisplayMeta(endgame[0], cordie, endgame).gearName, 'Jack & Pot');
  assert.equal(getGearDisplayMeta(endgame[0], fia, endgame).gearName, 'Helpless Ingot');
  assert.equal(getGearDisplayMeta(endgame[0], florence, endgame).gearName, 'Lance of the Unbending Vow');
  assert.equal(getGearDisplayMeta(endgame[0], tillieWinter, endgame).gearName, 'Lacrimosa of Wintry Grace');

  const wepMeta = getGearDisplayMeta(endgame[0], cordie, endgame);
  assert.equal(wepMeta.setName, 'Metatron Set');
  assert.equal(wepMeta.equippedSetCount, 2);
  assert.equal(wepMeta.setTiers[0].active, true); // 2pc active
  assert.equal(wepMeta.setTiers[1].active, false); // 4pc inactive

  // Monica (Sniper) does not have an Exclusive Weapon, so Slot 1 exclusive must sanitize to series
  const sanitizedForMonica = sanitizeSlotsForCharacter(endgame, monica.id);
  assert.equal(sanitizedForMonica[0].category, 'series');
  assert.equal(
    getGearDisplayMeta(sanitizedForMonica[0], monica, sanitizedForMonica).gearName,
    'Metatron’s Empyrean Savior'
  );
});

test('getGearDisplayMeta resolves Series Gear names uniquely across Job and Slot and Normal Gear across Lv, Job, and Slot', () => {
  const florence = CHARACTERS.find((c) => c.id === 8)!; // Warrior
  const cordie = CHARACTERS.find((c) => c.id === 27)!; // Sniper
  const soltina = CHARACTERS.find((c) => c.id === 5)!; // Sorcerer
  const satanSlots = PRESET_LOADOUTS.find((p) => p.id === 'midgame-satan-240')!.slots;
  const satanSeriesWep = { ...satanSlots[0], category: 'series' as const };

  // Satan Lv240 Weapon differs per Job
  assert.equal(getGearDisplayMeta(satanSeriesWep, florence, satanSlots).gearName, 'Satan’s Unholy Subjugator');
  assert.equal(getGearDisplayMeta(satanSeriesWep, cordie, satanSlots).gearName, 'Satan’s Demon Caller');
  assert.equal(getGearDisplayMeta(satanSeriesWep, soltina, satanSlots).gearName, 'Satan’s Cataclysmic Elegy');

  // SR240 Accessory in midgame preset is Haniel, SSR240 is Satan
  assert.equal(getGearDisplayMeta(satanSlots[1], cordie, satanSlots).gearName, 'Haniel’s Grandeur');
  assert.equal(
    getGearDisplayMeta({ ...satanSlots[1], rarity: 128 as const }, cordie, satanSlots).gearName,
    'Satan’s Temptation'
  );
  assert.equal(getGearDisplayMeta(satanSlots[4], cordie, satanSlots).gearName, 'Satan’s Midnight Ball Gown');
  assert.equal(getGearDisplayMeta(satanSlots[5], cordie, satanSlots).gearName, 'Satan’s Heels of Twilight');

  // Rarity 32 Lv180 Naamah Set
  const naamahHead = { ...satanSlots[3], rarity: 32 as const, equipmentLv: 180 };
  assert.equal(getGearDisplayMeta(naamahHead, cordie, [naamahHead]).gearName, 'Naamah’s Horned Helm');

  // Normal Gear Lv1 vs Lv180 across Jobs & Slots
  const normalWarLv1 = { ...satanSlots[0], category: 'normal' as const, rarity: 1 as const, equipmentLv: 1 };
  const normalWarLv180 = { ...satanSlots[0], category: 'normal' as const, rarity: 16 as const, equipmentLv: 180 };
  const normalSorLv180 = { ...normalWarLv180 };
  const normalAccLv180 = { ...satanSlots[1], category: 'normal' as const, rarity: 16 as const, equipmentLv: 180 };
  const normalHandsLv180 = { ...satanSlots[2], category: 'normal' as const, rarity: 16 as const, equipmentLv: 180 };
  const normalBootsLv180 = { ...satanSlots[5], category: 'normal' as const, rarity: 16 as const, equipmentLv: 180 };

  assert.equal(getGearDisplayMeta(normalWarLv1, florence, [normalWarLv1]).gearName, 'Training Sword');
  assert.equal(getGearDisplayMeta(normalWarLv180, florence, [normalWarLv180]).gearName, 'Sword of Intertwined Fates');
  assert.equal(getGearDisplayMeta(normalSorLv180, soltina, [normalSorLv180]).gearName, 'Book of Prophecies');
  assert.equal(getGearDisplayMeta(normalAccLv180, cordie, [normalAccLv180]).gearName, 'Proof of the Saint');
  assert.equal(getGearDisplayMeta(normalHandsLv180, cordie, [normalHandsLv180]).gearName, 'Gloves of the Oracle');
  assert.equal(getGearDisplayMeta(normalBootsLv180, cordie, [normalBootsLv180]).gearName, 'Boots of the Savior');
});

