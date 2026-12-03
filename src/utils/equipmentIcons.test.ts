import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  BUNDLED_EQUIPMENT_IDS,
  getEquipmentIconFilename,
  getEquipmentIconLocalSrc,
  getGearRarityFrameStyle,
  resolveEquipmentIconId,
} from './equipmentIcons';

test('getEquipmentIconFilename pads IconId cleanly to 6 digits', () => {
  assert.equal(getEquipmentIconFilename(1), 'EQP_000001.png');
  assert.equal(getEquipmentIconFilename(204), 'EQP_000204.png');
  assert.equal(getEquipmentIconFilename(1040), 'EQP_001040.png');
});

test('all bundled equipment icons exist on disk under public/assets/equipment', () => {
  assert.equal(BUNDLED_EQUIPMENT_IDS.length >= 890, true);
  for (const id of BUNDLED_EQUIPMENT_IDS) {
    const filePath = path.join(process.cwd(), 'public/assets/equipment', getEquipmentIconFilename(id));
    assert.equal(fs.existsSync(filePath), true, `Missing equipment sprite: ${filePath}`);
  }
});

test('resolveEquipmentIconId updates Exclusive weapon sprite across Astaroth -> Satan -> Michael -> Metatron', () => {
  const cordie = { id: 27, job: 'Sniper' as const };
  const astaroth180 = resolveEquipmentIconId({
    slot: { slotId: 1, category: 'exclusive', rarity: 128, equipmentLv: 180, qualityLv: 0 },
    character: cordie,
  });
  const satan240 = resolveEquipmentIconId({
    slot: { slotId: 1, category: 'exclusive', rarity: 128, equipmentLv: 240, qualityLv: 0 },
    character: cordie,
  });
  const michaelUr = resolveEquipmentIconId({
    slot: { slotId: 1, category: 'exclusive', rarity: 256, equipmentLv: 240, qualityLv: 0 },
    character: cordie,
  });
  const metatronLr = resolveEquipmentIconId({
    slot: { slotId: 1, category: 'exclusive', rarity: 512, equipmentLv: 240, qualityLv: 0 },
    character: cordie,
  });

  assert.equal(astaroth180, 285);
  assert.equal(satan240, 288);
  assert.equal(michaelUr, 289);
  assert.equal(metatronLr, 290);
});

test('resolveEquipmentIconId switches Series gear sprites across level, rarity, and slot', () => {
  const cordie = { id: 27, job: 'Sniper' as const };
  const satanNecklace = resolveEquipmentIconId({
    slot: { slotId: 2, category: 'series', rarity: 128, equipmentLv: 240, qualityLv: 0 },
    character: cordie,
  });
  const michaelNecklace = resolveEquipmentIconId({
    slot: { slotId: 2, category: 'series', rarity: 256, equipmentLv: 240, qualityLv: 0 },
    character: cordie,
  });
  const metatronNecklace = resolveEquipmentIconId({
    slot: { slotId: 2, category: 'series', rarity: 512, equipmentLv: 240, qualityLv: 0 },
    character: cordie,
  });

  assert.equal(satanNecklace, 184);
  assert.equal(michaelNecklace, 192);
  assert.equal(metatronNecklace, 200);
});

test('resolveEquipmentIconId switches Normal gear sprites by equipment level and job', () => {
  const cordie = { id: 27, job: 'Sniper' as const };
  const lv1Weapon = resolveEquipmentIconId({
    slot: { slotId: 1, category: 'normal', rarity: 1, equipmentLv: 1, qualityLv: 0 },
    character: cordie,
  });
  const lv180Weapon = resolveEquipmentIconId({
    slot: { slotId: 1, category: 'normal', rarity: 16, equipmentLv: 180, qualityLv: 1 },
    character: cordie,
  });

  assert.notEqual(lv1Weapon, null);
  assert.notEqual(lv180Weapon, null);
  assert.notEqual(lv1Weapon, lv180Weapon);
});

test('unbundled newest exclusive weapon falls back cleanly to matching Series weapon sprite', () => {
  const tillieWinter = { id: 158, job: 'Warrior' as const };
  const src = getEquipmentIconLocalSrc({
    slot: { slotId: 1, category: 'exclusive', rarity: 128, equipmentLv: 240, qualityLv: 0 },
    character: tillieWinter,
  });
  // Falls back to Satan Warrior Weapon (IconId 177 -> EQP_000177.png)
  assert.equal(src, '/assets/equipment/EQP_000177.png');
});

test('getGearRarityFrameStyle distinguishes Normal S (Biasa) vs S (Medali) and border-only Series colors', () => {
  const sBiasa = getGearRarityFrameStyle(16, false);
  const sMedali = getGearRarityFrameStyle(16, true);
  assert.equal(sBiasa.isMedalS, false);
  assert.equal(sMedali.isMedalS, true);
  assert.equal(sMedali.label, 'S+');
  assert.equal(sBiasa.bgGradientClass, 'bg-transparent');
  assert.equal(sBiasa.borderClass, 'border-[#cbc1ba]');
  assert.equal(getGearRarityFrameStyle(32, false).borderClass, 'border-[#787878]');
  assert.equal(getGearRarityFrameStyle(64, false).borderClass, 'border-[#eab308]');
  assert.equal(getGearRarityFrameStyle(128, false).borderClass, 'border-[#8b5cf6]');
  assert.equal(getGearRarityFrameStyle(256, false).borderClass, 'border-[#dc2626]');
  assert.equal(getGearRarityFrameStyle(512, false).borderClass, 'border-[#0b0a0a]');
});
