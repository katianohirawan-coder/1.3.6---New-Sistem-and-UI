import { useEffect, useState } from 'react';
import { Award } from 'lucide-react';
import { SLOT_META } from '../engine/gearCalculator';
import { CharacterEntry } from '../engine/memento';
import { GearSlotConfig } from '../engine/types';
import { getGearAvatarMeta } from '../utils/equipmentIcons';

interface GearAvatarProps {
  slot: Pick<
    GearSlotConfig,
    'slotId' | 'category' | 'rarity' | 'equipmentLv' | 'enhancementLv' | 'qualityLv' | 'enabled'
  >;
  character: Pick<CharacterEntry, 'id' | 'job'>;
  alt: string;
  size?: 'compact' | 'card';
  dimWhenUnequipped?: boolean;
  className?: string;
}

export function GearAvatar({
  slot,
  character,
  alt,
  size = 'compact',
  dimWhenUnequipped = false,
  className = '',
}: GearAvatarProps) {
  const { src, isMedalS } = getGearAvatarMeta(slot, character);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  const showDim = dimWhenUnequipped && !slot.enabled;

  return (
    <div
      className={`relative flex h-full w-full items-center justify-center overflow-hidden bg-transparent ${
        showDim ? 'opacity-70 saturate-75' : ''
      } ${className}`}
    >
      {src && !hasError ? (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          draggable={false}
          onError={() => setHasError(true)}
          className="pointer-events-none h-full w-full scale-[1.08] object-contain select-none"
        />
      ) : (
        <span className="text-[10px] font-bold text-[#3f3632]">
          {SLOT_META[slot.slotId].shortName}
        </span>
      )}

      {/* Gold Medal emblem for Normal Rank S (Medali) */}
      {isMedalS && (
        <span
          aria-label="Rank S Medali"
          title="Normal Rank S (Medali)"
          className={`pointer-events-none absolute right-[4%] top-[4%] z-10 inline-flex items-center justify-center rounded-full border border-[#fff3be] bg-gradient-to-b from-[#ffd86b] to-[#c47a07] text-white shadow-xs ${
            size === 'compact' ? 'h-[1.25cqw] min-h-[13px] w-[1.25cqw] min-w-[13px]' : 'h-4 w-4'
          }`}
        >
          <Award
            className={size === 'compact' ? 'h-[72%] w-[72%]' : 'h-2.5 w-2.5'}
            aria-hidden="true"
          />
        </span>
      )}
    </div>
  );
}
