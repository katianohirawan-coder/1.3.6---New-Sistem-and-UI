import test from 'node:test';
import assert from 'node:assert/strict';
import { CHARACTERS } from '../engine/memento';
import {
  ELEMENT_ORB_ORDER,
  filterAndSortCharacters,
  getAdjacentCharacter,
  getCharacterRarityVisual,
} from './characterListHelpers';

test('ELEMENT_ORB_ORDER preserves exact MementoMori order Azure -> Chaos', () => {
  assert.deepEqual(
    ELEMENT_ORB_ORDER.map((e) => e.label),
    ['Azure', 'Crimson', 'Emerald', 'Amber', 'Radiance', 'Chaos']
  );
  assert.deepEqual(
    ELEMENT_ORB_ORDER.map((e) => e.id),
    [1, 2, 3, 4, 5, 6]
  );
});

test('filterAndSortCharacters filters accurately by element and search term across all 139 characters', () => {
  const all = filterAndSortCharacters({ search: '', elementFilter: 'all' });
  assert.equal(all.length, CHARACTERS.length);

  for (const el of ELEMENT_ORB_ORDER) {
    const byElem = filterAndSortCharacters({ search: '', elementFilter: el.id });
    assert.ok(byElem.length > 0);
    assert.ok(byElem.every((c) => c.elementType === el.id));
  }

  const fia = filterAndSortCharacters({ search: 'Fia', elementFilter: 3 });
  assert.ok(fia.some((c) => c.id === 60 && c.nameEn === 'Fia'));
});

test('getAdjacentCharacter cycles cleanly forward and backward with wraparound', () => {
  const first = CHARACTERS[0];
  const second = CHARACTERS[1];
  const last = CHARACTERS[CHARACTERS.length - 1];

  assert.equal(getAdjacentCharacter(first.id, 1).id, second.id);
  assert.equal(getAdjacentCharacter(first.id, -1).id, last.id);
  assert.equal(getAdjacentCharacter(last.id, 1).id, first.id);
});

test('getCharacterRarityVisual formats LR+ tiers, star counts, and border frames cleanly', () => {
  assert.deepEqual(getCharacterRarityVisual('N'), {
    displayLabel: 'N',
    starCount: 0,
    starTone: 'none',
    frameBorderClass: 'border-[#5a534e]',
  });
  assert.deepEqual(getCharacterRarityVisual('LR5'), {
    displayLabel: 'LR+5',
    starCount: 5,
    starTone: 'silver',
    frameBorderClass: 'border-[#2b2624]',
  });
  assert.deepEqual(getCharacterRarityVisual('LR8'), {
    displayLabel: 'LR+8',
    starCount: 3,
    starTone: 'gold',
    frameBorderClass: 'border-[#2b2624]',
  });
});
