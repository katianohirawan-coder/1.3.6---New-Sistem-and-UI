import { useMemo, useState } from 'react';
import {
  CHARACTERS,
  CharacterEntry,
  ELEMENT_DEFINITIONS,
  ElementId,
} from '../engine/memento';
import { UnifiedEngineConfig } from '../engine/types';
import {
  ELEMENT_ORB_ORDER,
  filterAndSortCharacters,
} from '../utils/characterListHelpers';
import { CharacterAvatar } from './CharacterAvatar';
import {
  DaftarImageSlice,
  ELEMENT_ORB_CROPS,
  ElementOrbIcon,
} from './CharacterUiSlices';

interface CharactersViewProps {
  config: UnifiedEngineConfig;
  onOpenCharacterStats: (char: CharacterEntry) => void;
}

// Sub-header slice bounds inside DaftarKarakter_3d9b8fd6.png (clean interior, zero purple annotation lines)
const SUB_SX = 180;
const SUB_SW = 910;
const SUB_SY = 126;
const SUB_SH = 56;

export function CharactersView({ config, onOpenCharacterStats }: CharactersViewProps) {
  const [search, setSearch] = useState('');
  const [elementFilter, setElementFilter] = useState<'all' | ElementId>('all');

  const visibleCharacters = useMemo(
    () =>
      filterAndSortCharacters({
        search,
        elementFilter,
      }),
    [search, elementFilter]
  );

  return (
    <div className="mx-auto flex h-full w-full max-w-[1060px] flex-col justify-center px-1.5 pt-1 pb-2 sm:px-4">
      {/* Top-left "Character" ribbon sliced directly from DaftarKarakter_3d9b8fd6.png */}
      <div className="mb-0.5 shrink-0 pl-1">
        <DaftarImageSlice
          sx={118}
          sy={7}
          sw={294}
          sh={38}
          alt="Character"
          className="w-[210px] sm:w-[275px] [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]"
        />
      </div>

      {/* Main Dark Ink Outer Frame strictly matching DaftarKarakter_3d9b8fd6.png (no purple lines) */}
      <div className="flex min-h-0 flex-1 flex-col bg-[#12100f] shadow-[0_14px_38px_rgba(24,18,16,0.28)]">
        {/* Top bar sliced directly from DaftarKarakter_3d9b8fd6.png (x: 158..1108, y: 56..119) */}
        <div className="relative w-full shrink-0">
          <DaftarImageSlice
            sx={158}
            sy={56}
            sw={950}
            sh={63}
            alt="Character List Header"
            className="w-full"
          />

          {/* Interactive Search Input aligned cleanly over the baked white search strip (x: 610..964) */}
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari karakter..."
            aria-label="Cari karakter"
            style={{
              left: `${((616 - 158) / 950) * 100}%`,
              width: `${(346 / 950) * 100}%`,
              top: '17%',
              height: '72%',
            }}
            className="absolute bg-transparent px-2.5 text-xs sm:text-sm font-medium text-[#2c2523] placeholder:text-[#8b7f79]/75 focus:outline-none"
          />

          {/* Dynamic count mask replacing baked "11" in top-right count box (x: 1031..1085) */}
          <div
            aria-label={`Jumlah karakter ditampilkan: ${visibleCharacters.length}`}
            style={{
              left: `${((1034 - 158) / 950) * 100}%`,
              width: `${(50 / 950) * 100}%`,
              top: '21%',
              height: '62%',
            }}
            className="pointer-events-none absolute flex items-center justify-center bg-gradient-to-b from-[#a7978e] to-[#b2a195] font-display text-sm sm:text-lg font-semibold leading-none text-white tabular-nums drop-shadow-xs"
          >
            {visibleCharacters.length}
          </div>
        </div>

        {/* Left/Right/Bottom Dark Ink Frame Walls wrapping inner parchment panel */}
        <div className="flex min-h-0 flex-1 flex-col border-x-[10px] sm:border-x-[18px] border-b-[12px] sm:border-b-[18px] border-[#12100f] bg-[#f8f5f2]">
          {/* Inner Sub-header sliced directly from DaftarKarakter_3d9b8fd6.png (x: 180..1090, y: 126..182) */}
          <div className="relative w-full shrink-0">
            <DaftarImageSlice
              sx={SUB_SX}
              sy={SUB_SY}
              sw={SUB_SW}
              sh={SUB_SH}
              alt=""
              className="w-full"
            />

            {/* Dynamic "?/?" counter cleanly replacing baked "?/?" text inside the grey brush bar (y: 142..167) */}
            <div
              style={{
                left: `${((222 - SUB_SX) / SUB_SW) * 100}%`,
                width: `${(122 / SUB_SW) * 100}%`,
                top: `${((142 - SUB_SY) / SUB_SH) * 100}%`,
                height: `${(25 / SUB_SH) * 100}%`,
              }}
              className="pointer-events-none absolute flex items-center justify-center bg-[#9a938e] font-mono text-[11px] sm:text-xs font-semibold leading-none text-white tabular-nums"
            >
              {visibleCharacters.length}/{CHARACTERS.length}
            </div>

            {/* Clickable "All" button left of Azure + 6 Element Filter Hotspots */}
            <div role="group" aria-label="Filter elemen karakter">
              <button
                type="button"
                onClick={() => setElementFilter('all')}
                aria-label="Tampilkan semua elemen karakter"
                aria-pressed={elementFilter === 'all'}
                title="Semua Elemen (All)"
                style={{
                  left: `${((573 - SUB_SX) / SUB_SW) * 100}%`,
                  top: `${((131 - SUB_SY) / SUB_SH) * 100}%`,
                  width: `${(46 / SUB_SW) * 100}%`,
                  height: `${(46 / SUB_SH) * 100}%`,
                }}
                className={`absolute flex items-center justify-center rounded-full border-[1.5px] font-display text-[9px] sm:text-xs font-bold tracking-tight transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#384967] ${
                  elementFilter === 'all'
                    ? 'border-[#384967] bg-gradient-to-b from-[#faf6f3] via-[#e2d8d1] to-[#c4b7af] text-[#28211f] ring-[2.5px] ring-[#384967] shadow-[0_0_10px_rgba(56,73,103,0.38)] scale-105'
                    : 'border-[#7c706a] bg-gradient-to-b from-[#ebe4df] via-[#d3c9c2] to-[#b8aba3] text-[#4b423e] opacity-80 hover:opacity-100 hover:scale-105 hover:border-[#384967]'
                }`}
              >
                All
              </button>

              {ELEMENT_ORB_ORDER.map((el) => {
                const crop = ELEMENT_ORB_CROPS[el.id];
                const isActive = elementFilter === el.id;
                const isDimmed = elementFilter !== 'all' && !isActive;

                return (
                  <button
                    key={el.id}
                    type="button"
                    onClick={() =>
                      setElementFilter((prev) => (prev === el.id ? 'all' : el.id))
                    }
                    aria-label={`Filter elemen ${el.label}`}
                    aria-pressed={isActive}
                    title={isActive ? `${el.label} (Aktif · Klik lagi untuk semua)` : el.label}
                    style={{
                      left: `${((crop.sx - SUB_SX) / SUB_SW) * 100}%`,
                      top: `${((crop.sy - SUB_SY) / SUB_SH) * 100}%`,
                      width: `${(crop.sw / SUB_SW) * 100}%`,
                      height: `${(crop.sh / SUB_SH) * 100}%`,
                    }}
                    className={`absolute rounded-full transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#384967] ${
                      isActive
                        ? 'ring-[2.5px] ring-[#384967] shadow-[0_0_10px_rgba(56,73,103,0.45)] scale-110'
                        : isDimmed
                        ? 'bg-[#f8f5f2]/55 hover:bg-transparent'
                        : 'hover:ring-2 hover:ring-[#6b5e58]/60 hover:scale-105'
                    }`}
                  />
                );
              })}
            </div>
          </div>

          {/* Scrollable 7-column character grid matching DaftarKarakter_3d9b8fd6.png */}
          <div className="relative flex min-h-0 flex-1 flex-col">
            {/* Subtle corner brackets matching DaftarKarakter_3d9b8fd6.png */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-0.5 h-6 w-6 border-l border-t border-[#c4a78a]/65"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-5 top-0.5 h-6 w-6 border-r border-t border-[#c4a78a]/65"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-2 left-3 h-6 w-6 border-b border-l border-[#c4a78a]/65"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-2 right-5 h-6 w-6 border-b border-r border-[#c4a78a]/65"
            />

            {visibleCharacters.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-3 py-10 text-center">
                <p className="text-sm text-[#5b504c]">
                  Tidak ada karakter yang cocok dengan filter atau pencarian saat ini.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearch('');
                    setElementFilter('all');
                  }}
                  className="rounded-md border border-[#9a8e87] bg-[#efe9e4] px-4 py-1.5 text-xs font-semibold text-[#2c2523] hover:bg-[#e5dcd6] cursor-pointer"
                >
                  Tampilkan Semua
                </button>
              </div>
            ) : (
              <div className="mm-scroll min-h-0 flex-1 overflow-y-auto px-5 pb-3 pt-1.5 sm:px-10">
                <div className="grid grid-cols-4 gap-x-3 gap-y-3 sm:grid-cols-7 sm:gap-x-7 sm:gap-y-3.5">
                  {visibleCharacters.map((char) => {
                    const isSelected = char.id === config.character.id;
                    const elem = ELEMENT_DEFINITIONS[char.elementType];

                    return (
                      <button
                        key={char.id}
                        type="button"
                        onClick={() => onOpenCharacterStats(char)}
                        aria-label={`Buka statistik ${char.nameEn} (${elem.name})`}
                        title={`${char.nameEn} · ${elem.name} · ${char.job}`}
                        className="group flex flex-col items-center gap-1 text-center cursor-pointer focus-visible:outline-none"
                      >
                        <div
                          className={`relative aspect-square w-full max-w-[78px] sm:max-w-[80px] rounded-[11px] border-[3px] sm:border-[3.5px] transition-all duration-150 ${
                            isSelected
                              ? 'border-[#384967] bg-[#eef2f8] shadow-[0_0_0_2px_rgba(56,73,103,0.18)]'
                              : 'border-[#12100f] bg-[#f8f5f2] group-hover:border-[#4b5b78] group-hover:bg-[#f2eee9]'
                          } group-focus-visible:ring-2 group-focus-visible:ring-[#384967] group-focus-visible:ring-offset-2`}
                        >
                          <div className="h-full w-full overflow-hidden rounded-[7.5px]">
                            <CharacterAvatar character={char} alt="" />
                          </div>

                          {/* Top-left Soul / Element Orb matching character element */}
                          <span className="pointer-events-none absolute -left-2 -top-2 z-10">
                            <ElementOrbIcon
                              elementId={char.elementType}
                              sizeClass="h-5 w-5 sm:h-[22px] sm:w-[22px]"
                              alt=""
                            />
                          </span>
                        </div>

                        {/* Only character name below each border */}
                        <span className="w-full max-w-[92px] truncate px-0.5 text-[11px] sm:text-[13px] font-medium leading-tight text-[#473e3a] group-hover:text-[#384967]">
                          {char.nameEn}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
