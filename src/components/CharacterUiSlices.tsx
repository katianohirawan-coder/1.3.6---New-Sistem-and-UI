import { CSSProperties } from 'react';
import { ELEMENT_DEFINITIONS, ElementId } from '../engine/memento';

export const DAFTAR_SRC_W = 1267;
export const DAFTAR_SRC_H = 586;
export const DAFTAR_KARAKTER_IMAGE_SRC = '/assets/aistudio/DaftarKarakter_3d9b8fd6.png';

export const INFO_SRC_W = 1153;
export const INFO_SRC_H = 532;
export const INFO_KARAKTER_IMAGE_SRC = '/assets/aistudio/NEW_INFO_a071b831.png';

/**
 * Exact symmetric 46x46 circle bounds around each element orb in DaftarKarakter_3d9b8fd6.png
 * (measured strictly in y=130..176 so top frame edges are never clipped).
 */
export const ELEMENT_ORB_CROPS: Record<
  ElementId,
  { sx: number; sy: number; sw: number; sh: number; cx: number; cy: number }
> = {
  1: { sx: 631, sy: 130, sw: 46, sh: 46, cx: 653.5, cy: 152.5 }, // Azure
  2: { sx: 688, sy: 131, sw: 46, sh: 46, cx: 710.5, cy: 153.5 }, // Crimson
  3: { sx: 748, sy: 131, sw: 46, sh: 46, cx: 771.0, cy: 153.5 }, // Emerald
  4: { sx: 811, sy: 131, sw: 46, sh: 46, cx: 834.0, cy: 153.5 }, // Amber
  5: { sx: 870, sy: 130, sw: 46, sh: 46, cx: 893.0, cy: 153.0 }, // Radiance
  6: { sx: 927, sy: 130, sw: 46, sh: 46, cx: 949.5, cy: 153.0 }, // Chaos
};

interface ElementOrbIconProps {
  elementId: ElementId;
  sizeClass?: string;
  alt?: string;
}

export function ElementOrbIcon({
  elementId,
  sizeClass = 'h-6 w-6',
  alt,
}: ElementOrbIconProps) {
  const crop = ELEMENT_ORB_CROPS[elementId];
  const elemName = ELEMENT_DEFINITIONS[elementId].name;

  // Note: Do NOT apply CSS transform:scale() to this <img> because transform-origin on a
  // multi-thousand-percent image shifts the cropped icon diagonally off-center.
  const imgStyle: CSSProperties = {
    width: `${(DAFTAR_SRC_W / crop.sw) * 100}%`,
    height: `${(DAFTAR_SRC_H / crop.sh) * 100}%`,
    left: `-${(crop.sx / crop.sw) * 100}%`,
    top: `-${(crop.sy / crop.sh) * 100}%`,
  };

  return (
    <span
      className={`relative inline-block shrink-0 overflow-hidden rounded-full select-none ${sizeClass}`}
    >
      <img
        src={DAFTAR_KARAKTER_IMAGE_SRC}
        alt={alt ?? elemName}
        referrerPolicy="no-referrer"
        draggable={false}
        style={imgStyle}
        className="pointer-events-none absolute max-w-none object-fill"
      />
    </span>
  );
}

interface ImageSliceProps {
  src: string;
  srcW: number;
  srcH: number;
  sx: number;
  sy: number;
  sw: number;
  sh: number;
  alt: string;
  className?: string;
  fillContainer?: boolean;
}

function ImageSlice({
  src,
  srcW,
  srcH,
  sx,
  sy,
  sw,
  sh,
  alt,
  className = '',
  fillContainer = false,
}: ImageSliceProps) {
  const imgStyle: CSSProperties = {
    width: `${(srcW / sw) * 100}%`,
    height: `${(srcH / sh) * 100}%`,
    left: `-${(sx / sw) * 100}%`,
    top: `-${(sy / sh) * 100}%`,
  };

  return (
    <div
      className={`relative overflow-hidden select-none ${className}`}
      style={fillContainer ? undefined : { aspectRatio: `${sw} / ${sh}` }}
    >
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        draggable={false}
        style={imgStyle}
        className="pointer-events-none absolute max-w-none object-fill"
      />
    </div>
  );
}

export function DaftarImageSlice(props: Omit<ImageSliceProps, 'src' | 'srcW' | 'srcH'>) {
  return (
    <ImageSlice
      src={DAFTAR_KARAKTER_IMAGE_SRC}
      srcW={DAFTAR_SRC_W}
      srcH={DAFTAR_SRC_H}
      {...props}
    />
  );
}

export function InfoImageSlice(props: Omit<ImageSliceProps, 'src' | 'srcW' | 'srcH'>) {
  return (
    <ImageSlice
      src={INFO_KARAKTER_IMAGE_SRC}
      srcW={INFO_SRC_W}
      srcH={INFO_SRC_H}
      {...props}
    />
  );
}
