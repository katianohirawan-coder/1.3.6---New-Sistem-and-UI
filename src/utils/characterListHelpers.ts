import { CHARACTERS, CharacterEntry, ElementId, JobType } from '../engine/memento';

export type CharacterSortOption = 'id' | 'name_asc' | 'spd_desc' | 'element' | 'job';

export const ELEMENT_ORB_ORDER: { id: ElementId; label: string }[] = [
  { id: 1, label: 'Azure' },
  { id: 2, label: 'Crimson' },
  { id: 3, label: 'Emerald' },
  { id: 4, label: 'Amber' },
  { id: 5, label: 'Radiance' },
  { id: 6, label: 'Chaos' },
];

export function filterAndSortCharacters(params: {
  characters?: CharacterEntry[];
  search: string;
  elementFilter: 'all' | ElementId;
  jobFilter?: 'all' | JobType;
  sortBy?: CharacterSortOption;
}): CharacterEntry[] {
  const {
    characters = CHARACTERS,
    search,
    elementFilter,
    jobFilter = 'all',
    sortBy = 'id',
  } = params;

  const q = search.trim().toLowerCase();
  const list = characters.filter((c) => {
    if (elementFilter !== 'all' && c.elementType !== elementFilter) return false;
    if (jobFilter !== 'all' && c.job !== jobFilter) return false;
    if (!q) return true;
    return (
      c.nameEn.toLowerCase().includes(q) ||
      c.nameJp.toLowerCase().includes(q) ||
      c.job.toLowerCase().includes(q)
    );
  });

  const sorted = [...list];
  if (sortBy === 'name_asc') {
    sorted.sort((a, b) => a.nameEn.localeCompare(b.nameEn));
  } else if (sortBy === 'spd_desc') {
    sorted.sort((a, b) => b.baseSpeed - a.baseSpeed);
  } else if (sortBy === 'element') {
    sorted.sort((a, b) => a.elementType - b.elementType || a.id - b.id);
  } else if (sortBy === 'job') {
    sorted.sort((a, b) => a.job.localeCompare(b.job) || a.id - b.id);
  } else {
    sorted.sort((a, b) => a.id - b.id);
  }
  return sorted;
}

export function getAdjacentCharacter(
  currentId: number,
  direction: -1 | 1,
  characters: CharacterEntry[] = CHARACTERS
): CharacterEntry {
  if (characters.length === 0) return CHARACTERS[0];
  const idx = characters.findIndex((c) => c.id === currentId);
  if (idx < 0) return characters[0];
  const nextIdx = (idx + direction + characters.length) % characters.length;
  return characters[nextIdx];
}

export interface CharacterRarityVisual {
  displayLabel: string;
  starCount: number;
  starTone: 'none' | 'silver' | 'gold';
  frameBorderClass: string;
}

export function getCharacterRarityVisual(label: string): CharacterRarityVisual {
  const trimmed = label.trim().toUpperCase();
  if (trimmed.startsWith('LR')) {
    const match = /^LR(\d+)$/.exec(trimmed);
    const plus = match ? Number(match[1]) : 0;
    return {
      displayLabel: plus > 0 ? `LR+${plus}` : 'LR',
      starCount: plus <= 0 ? 0 : plus <= 5 ? plus : plus - 5,
      starTone: plus <= 0 ? 'none' : plus <= 5 ? 'silver' : 'gold',
      frameBorderClass: 'border-[#2b2624]',
    };
  }
  if (trimmed.startsWith('UR')) {
    return {
      displayLabel: trimmed,
      starCount: trimmed === 'UR+' ? 1 : 0,
      starTone: trimmed === 'UR+' ? 'silver' : 'none',
      frameBorderClass: 'border-[#7c2a2a]',
    };
  }
  if (trimmed.startsWith('SSR')) {
    return {
      displayLabel: trimmed,
      starCount: trimmed === 'SSR+' ? 1 : 0,
      starTone: trimmed === 'SSR+' ? 'silver' : 'none',
      frameBorderClass: 'border-[#5a3e85]',
    };
  }
  if (trimmed.startsWith('SR')) {
    return {
      displayLabel: trimmed,
      starCount: trimmed === 'SR+' ? 1 : 0,
      starTone: trimmed === 'SR+' ? 'silver' : 'none',
      frameBorderClass: 'border-[#9e7c2e]',
    };
  }
  if (trimmed.startsWith('R')) {
    return {
      displayLabel: trimmed,
      starCount: trimmed === 'R+' ? 1 : 0,
      starTone: trimmed === 'R+' ? 'silver' : 'none',
      frameBorderClass: 'border-[#5c6570]',
    };
  }
  return {
    displayLabel: trimmed || 'N',
    starCount: 0,
    starTone: 'none',
    frameBorderClass: 'border-[#5a534e]',
  };
}

