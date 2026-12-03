import { useEffect, useState } from 'react';
import { CharacterEntry, ELEMENT_DEFINITIONS } from '../engine/memento';
import {
  getCharacterAvatarLocalSrc,
  getCharacterInitials,
} from '../utils/characterAvatars';

interface CharacterAvatarProps {
  character: CharacterEntry;
  alt?: string;
  className?: string;
}

const ELEMENT_FALLBACK_BG: Record<CharacterEntry['elementType'], string> = {
  1: 'from-[#dce6f4] to-[#c4d4ea] text-[#283e5d]',
  2: 'from-[#f4dede] to-[#e4c2c4] text-[#5e272b]',
  3: 'from-[#dceee3] to-[#c1decb] text-[#234d36]',
  4: 'from-[#f5ead4] to-[#e6d1ab] text-[#5e441c]',
  5: 'from-[#f4f1ea] to-[#dfd9cf] text-[#4c453c]',
  6: 'from-[#e8dff0] to-[#d2c3df] text-[#452e59]',
};

export function CharacterAvatar({
  character,
  alt,
  className = '',
}: CharacterAvatarProps) {
  const localSrc = getCharacterAvatarLocalSrc(character.id);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [character.id]);

  if (!localSrc || hasError) {
    const elemName = ELEMENT_DEFINITIONS[character.elementType].name;
    return (
      <div
        aria-label={alt || `${character.nameEn} (${elemName})`}
        className={`flex h-full w-full flex-col items-center justify-center bg-gradient-to-b ${ELEMENT_FALLBACK_BG[character.elementType]} select-none ${className}`}
      >
        <span className="font-display text-sm font-bold leading-none tracking-tight">
          {getCharacterInitials(character)}
        </span>
      </div>
    );
  }

  return (
    <img
      src={localSrc}
      alt={alt ?? character.nameEn}
      loading="lazy"
      decoding="async"
      draggable={false}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={`pointer-events-none h-full w-full object-cover object-top select-none ${className}`}
    />
  );
}
