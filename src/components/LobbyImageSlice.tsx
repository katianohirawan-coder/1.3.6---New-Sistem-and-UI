import { CSSProperties } from 'react';

const SOURCE_WIDTH = 1260;
const SOURCE_HEIGHT = 583;
export const GAME_LOBBY_IMAGE_SRC = '/assets/aistudio/GAME_LOBBY_ec170c3c.png';

interface LobbyImageSliceProps {
  sx: number;
  sy: number;
  sw: number;
  sh: number;
  alt: string;
  className?: string;
  fillContainer?: boolean;
}

export function LobbyImageSlice({
  sx,
  sy,
  sw,
  sh,
  alt,
  className = '',
  fillContainer = false,
}: LobbyImageSliceProps) {
  const imgStyle: CSSProperties = {
    width: `${(SOURCE_WIDTH / sw) * 100}%`,
    height: `${(SOURCE_HEIGHT / sh) * 100}%`,
    left: `-${(sx / sw) * 100}%`,
    top: `-${(sy / sh) * 100}%`,
  };

  return (
    <div
      className={`relative overflow-hidden select-none ${className}`}
      style={fillContainer ? undefined : { aspectRatio: `${sw} / ${sh}` }}
    >
      <img
        src={GAME_LOBBY_IMAGE_SRC}
        alt={alt}
        referrerPolicy="no-referrer"
        draggable={false}
        style={imgStyle}
        className="pointer-events-none absolute max-w-none object-fill"
      />
    </div>
  );
}
