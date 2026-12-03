import { useEffect, useState } from 'react';
import { ArrowLeft, ChevronDown, X } from 'lucide-react';
import { SLOT_META } from '../engine/gearCalculator';
import {
  CharacterEntry,
  ELEMENT_DEFINITIONS,
  JobType,
  getRaritiesForCharacter,
} from '../engine/memento';
import {
  GearSlotId,
  UnifiedEngineConfig,
  UnifiedEngineResult,
} from '../engine/types';
import {
  getAdjacentCharacter,
  getCharacterRarityVisual,
} from '../utils/characterListHelpers';
import { getGearAvatarMeta } from '../utils/equipmentIcons';
import {
  buildEquipAllSlots,
  clampEnhancementToGearLevel,
  getGearDisplayMeta,
} from '../utils/gearHelpers';
import { CharacterAvatar } from './CharacterAvatar';
import { ElementOrbIcon } from './CharacterUiSlices';
import { GearAvatar } from './GearAvatar';

interface CharacterStatsViewProps {
  config: UnifiedEngineConfig;
  result: UnifiedEngineResult;
  onUpdateConfig: (patch: Partial<UnifiedEngineConfig>) => void;
  onSelectCharacter?: (char: CharacterEntry) => void;
  onOpenGearInfo: (slotId: GearSlotId) => void;
  onBackToList: () => void;
}

// Reference canvas proportions matched 1:1 to Screenshot_2026-11-27_194328_ba14dc9d.png (1213 x 628)
const STAGE_W = 1213;
const STAGE_H = 628;

const GEAR_HOTSPOTS: {
  slotId: GearSlotId;
  label: string;
  x: number;
  y: number;
  size: number;
}[] = [
  { slotId: 1, label: 'Weapon', x: 58, y: 101, size: 80 },
  { slotId: 2, label: 'Necklace', x: 58, y: 216, size: 80 },
  { slotId: 3, label: 'Gloves', x: 58, y: 331, size: 80 },
  { slotId: 4, label: 'Helmet', x: 543, y: 101, size: 80 },
  { slotId: 5, label: 'Armor', x: 543, y: 216, size: 80 },
  { slotId: 6, label: 'Boots', x: 543, y: 331, size: 80 },
];

function JobBadgeIcon({ job }: { job: JobType }) {
  if (job === 'Warrior') {
    return (
      <svg
        viewBox="0 0 24 24"
        className="h-[1.35cqw] min-h-[14px] w-[1.35cqw] min-w-[14px] shrink-0 text-[#4a3e38]"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M19.5 3.5L11 12l2 2 8.5-8.5V3.5h-2zm-10.3 9.7l-1.4-1.4-2.1 2.1-1.7-1.7-1.2 1.2 1.7 1.7-1.8 1.8 1.4 1.4 1.8-1.8 1.7 1.7 1.2-1.2-1.7-1.7 2.1-2.1z" />
      </svg>
    );
  }
  if (job === 'Sorcerer') {
    return (
      <svg
        viewBox="0 0 24 24"
        className="h-[1.35cqw] min-h-[14px] w-[1.35cqw] min-w-[14px] shrink-0 text-[#4a3e38]"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M15.5 3a4.5 4.5 0 0 0-3.8 6.9L4.2 17.4l1.9 1.9 7.5-7.5A4.5 4.5 0 1 0 15.5 3zm0 6.5a2 2 0 1 1 0-4 2 2 0 0 1 0 4z" />
      </svg>
    );
  }
  // Sniper — angled flintlock pistol silhouette matching Cordie class emblem
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-[1.35cqw] min-h-[14px] w-[1.35cqw] min-w-[14px] shrink-0 text-[#4a3e38]"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M20.2 5.4l-9.6 5.2-.9-.9-2.2 1.2.6 1-2.6 5.8 2.4 1.1 2.4-5.2 1.6.4 1.4-1.7 8-4.4-1.1-2.5z" />
    </svg>
  );
}

function SwordCpIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-[1.2cqw] min-h-[12px] w-[1.2cqw] min-w-[12px] shrink-0 text-[#2c2523]"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M20.4 3.6l-3.2.5L9.1 12.2l-1.9-1.9-1.4 1.4 2.1 2.1-3.3 3.3L3.2 16l-1.2 1.2 4.8 4.8L8 20.8l-1.1-1.4 3.3-3.3 2.1 2.1 1.4-1.4-1.9-1.9 8.1-8.1.5-3.2z" />
    </svg>
  );
}

function PortraitStar({ tone }: { tone: 'silver' | 'gold' }) {
  return (
    <svg
      viewBox="0 0 20 20"
      className={`h-[1.15cqw] min-h-[11px] w-[1.15cqw] min-w-[11px] drop-shadow-[0_1px_1px_rgba(0,0,0,0.9)] ${
        tone === 'gold' ? 'text-[#f6d378]' : 'text-[#f3f0eb]'
      }`}
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M10 1.4l2.45 5.1 5.6.78-4.08 3.92.98 5.58L10 14.12l-4.95 2.66.98-5.58-4.08-3.92 5.6-.78L10 1.4z" />
    </svg>
  );
}

function UnlockedCornerIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-[2.05cqw] min-h-[20px] w-[2.05cqw] min-w-[20px] text-[#7c9487]"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="5" y="11" width="14" height="10" rx="2" fill="rgba(124,148,135,0.22)" />
      <path d="M8 11V7a4 4 0 0 1 7.6-1.7" />
      <circle cx="12" cy="16" r="1.3" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function CharacterStatsView({
  config,
  result,
  onUpdateConfig,
  onSelectCharacter,
  onOpenGearInfo,
  onBackToList,
}: CharacterStatsViewProps) {
  const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState<boolean>(false);
  const [isAllStatsModalOpen, setIsAllStatsModalOpen] = useState<boolean>(false);

  useEffect(() => {
    if (!isUpgradeModalOpen && !isAllStatsModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsUpgradeModalOpen(false);
        setIsAllStatsModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isUpgradeModalOpen, isAllStatsModalOpen]);

  const elementInfo = ELEMENT_DEFINITIONS[config.character.elementType];
  const availableRarities = getRaritiesForCharacter(config.character);
  const rarityVisual = getCharacterRarityVisual(config.rarity.label);

  const getStatRow = (id: string) => result.cpBreakdown.find((r) => r.id === id);
  const hpStat = getStatRow('hp');
  const atkStat = getStatRow('atk');

  const getBaseParamVal = (id: 1 | 2 | 3 | 4) =>
    result.baseParams.find((b) => b.id === id)?.withGearFinal ?? 0;

  const hasEquippedGear = config.gearSlots.some((s) => s.enabled);

  const handleEquipAll = () => {
    const nextSlots = buildEquipAllSlots(config.gearSlots, config.character.job);
    onUpdateConfig({ gearSlots: nextSlots });
  };

  const handleRemoveAll = () => {
    const nextSlots = config.gearSlots.map((s) => ({ ...s, enabled: false }));
    onUpdateConfig({ gearSlots: nextSlots });
  };

  const handleSetCharacterLevel = (nextLv: number) => {
    const safe = Math.max(1, Math.floor(nextLv || 1));
    onUpdateConfig({ level: safe });
  };

  const handleCycleCharacter = (direction: -1 | 1) => {
    if (!onSelectCharacter) return;
    const nextChar = getAdjacentCharacter(config.character.id, direction);
    onSelectCharacter(nextChar);
  };

  const formatStatValue = (row: (typeof result.cpBreakdown)[number] | undefined) => {
    if (!row) return '0';
    if (row.isPct) return `${row.finalValue.toFixed(2)}%`;
    return Math.floor(row.finalValue).toLocaleString('en-US');
  };

  const pctX = (x: number) => `${(x / STAGE_W) * 100}%`;
  const pctY = (y: number) => `${(y / STAGE_H) * 100}%`;

  const levelDisplay =
    config.subLevel > 0 ? `${config.level}.${config.subLevel}` : `${config.level}`;

  return (
    <div className="font-[family-name:var(--font-roboto)] relative flex flex-1 min-h-0 w-full items-center justify-center overflow-hidden bg-[#f9f0ee] px-1 py-1">
      {/* Main 1213 x 628 stage matched to reference UI */}
      <div
        className="relative w-full"
        style={{
          maxWidth: `min(1240px, calc((100dvh - 74px) * ${STAGE_W} / ${STAGE_H}))`,
          aspectRatio: `${STAGE_W} / ${STAGE_H}`,
          containerType: 'inline-size',
        }}
      >
        {/* Seamless radial watercolor glow behind the gear showcase */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-[4%] top-[6%] h-[88%] w-[52%] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.92)_0%,rgba(255,255,255,0.45)_54%,transparent_80%)]"
        />

        {/* Subtle watercolor sage/charcoal wash in top-left corner */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-[2%] -top-[3%] h-[18%] w-[16%] rounded-full bg-[radial-gradient(circle,rgba(78,96,95,0.20)_0%,rgba(130,142,138,0.06)_52%,transparent_76%)] blur-[2px]"
        />

        {/* Top-Left Back to List ribbon button */}
        <button
          type="button"
          onClick={onBackToList}
          aria-label="Kembali ke Daftar Karakter"
          title="Kembali ke Daftar Karakter"
          className="absolute left-[1.4%] top-[2.6%] z-20 inline-flex items-center gap-1 rounded-full border border-[#a59992] bg-gradient-to-b from-[#fdfbfa] to-[#eee5df] px-[1.05cqw] py-[0.28cqw] text-[clamp(10px,0.95cqw,12px)] font-medium text-[#4a403c] shadow-[0_1px_4px_rgba(24,18,16,0.10)] transition-all hover:border-[#6e615b] hover:text-[#221c1a] cursor-pointer"
        >
          <ArrowLeft
            className="h-[1.02cqw] min-h-[11px] w-[1.02cqw] min-w-[11px]"
            aria-hidden="true"
          />
          <span>List</span>
        </button>

        {/* Left "<" Character Cycle Arrow */}
        {onSelectCharacter && (
          <button
            type="button"
            onClick={() => handleCycleCharacter(-1)}
            aria-label="Karakter Sebelumnya"
            title="Karakter Sebelumnya"
            style={{
              left: pctX(2),
              top: pctY(264),
              width: pctX(26),
              height: pctY(100),
            }}
            className="group absolute z-10 flex items-center justify-start cursor-pointer focus-visible:outline-2 focus-visible:outline-[#384967]"
          >
            <svg viewBox="0 0 24 88" className="h-full w-full drop-shadow-[1px_1px_2px_rgba(36,30,28,0.22)]">
              <polygon
                points="22,6 4,44 22,82"
                fill="#e2dbd4"
                stroke="#9e958e"
                strokeWidth="1.5"
                className="transition-colors group-hover:fill-[#d6cdc4]"
              />
            </svg>
          </button>
        )}

        {/* Right ">" Character Cycle Arrow */}
        {onSelectCharacter && (
          <button
            type="button"
            onClick={() => handleCycleCharacter(1)}
            aria-label="Karakter Berikutnya"
            title="Karakter Berikutnya"
            style={{
              right: pctX(2),
              top: pctY(264),
              width: pctX(22),
              height: pctY(100),
            }}
            className="group absolute z-10 flex items-center justify-end opacity-75 transition-opacity hover:opacity-100 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#384967]"
          >
            <svg viewBox="0 0 24 88" className="h-full w-full drop-shadow-[0_1px_2px_rgba(36,30,28,0.18)]">
              <polygon
                points="4,8 20,44 4,80"
                fill="#e2dbd4"
                stroke="#9e958e"
                strokeWidth="1.5"
                className="transition-colors group-hover:fill-[#d6cdc4]"
              />
            </svg>
          </button>
        )}

        {/* LEFT PANE: 6 Gear Slot Frames — No Gear weathered sketch squares vs Equipped 1:1 rarity-bordered icons */}
        {GEAR_HOTSPOTS.map((spot) => {
          const slot =
            config.gearSlots.find((s) => s.slotId === spot.slotId) ?? config.gearSlots[0];
          const gearMeta = getGearDisplayMeta(slot, config.character, config.gearSlots);
          const { rarityStyle } = getGearAvatarMeta(slot, config.character);
          const brk = result.slots.find((s) => s.slotId === spot.slotId)!;
          const clampedEnh = clampEnhancementToGearLevel(slot.enhancementLv, slot.equipmentLv);

          return (
            <button
              key={spot.slotId}
              type="button"
              onClick={() => onOpenGearInfo(spot.slotId)}
              aria-label={`Buka Info Gear ${spot.label}`}
              title={
                slot.enabled
                  ? `${gearMeta.gearName} (${gearMeta.rarityLabel} · Lv${slot.equipmentLv} +${clampedEnh}) · +${brk.enhancedBaseValue.toLocaleString('en-US')} ${SLOT_META[spot.slotId].primaryStatLabel}`
                  : `Pilih Gear ${spot.label}`
              }
              style={{
                left: pctX(spot.x),
                top: pctY(spot.y),
                width: pctX(spot.size),
              }}
              className={`group absolute aspect-square overflow-hidden p-0 text-left transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#384967] ${
                slot.enabled
                  ? `rounded-[10px] border-[2.5px] bg-transparent ${rarityStyle.borderClass} hover:ring-2 hover:ring-[#384967]/45`
                  : 'rounded-[6px] border border-[#9e968d] bg-[#cac8c3] shadow-[0_1px_3px_rgba(36,30,28,0.18)] hover:brightness-[0.97]'
              }`}
            >
              {slot.enabled ? (
                <>
                  <GearAvatar
                    slot={slot}
                    character={config.character}
                    alt={gearMeta.gearName}
                    size="compact"
                  />
                  <span className="pointer-events-none absolute left-[5%] top-[5%] z-10 rounded-[3px] bg-[#1b1614]/70 px-[0.26cqw] py-[0.1cqw] text-[clamp(7px,0.7cqw,9px)] font-semibold leading-none text-white tabular-nums">
                    Lv{slot.equipmentLv}
                  </span>
                  <span className="pointer-events-none absolute bottom-[5%] right-[5%] z-10 rounded-[3px] bg-[#1b1614]/75 px-[0.28cqw] py-[0.1cqw] text-[clamp(7.5px,0.74cqw,9.5px)] font-bold leading-none text-[#ffe29a] tabular-nums">
                    +{clampedEnh}
                  </span>
                </>
              ) : (
                <img
                  src={`/assets/gear-empty/slot-${spot.slotId}.png`}
                  alt=""
                  draggable={false}
                  className="pointer-events-none h-full w-full scale-[1.03] object-cover select-none"
                />
              )}
            </button>
          );
        })}

        {/* Bottom-Left Painted Action Buttons: "Remove All" & "Equip All" */}
        <button
          type="button"
          onClick={handleRemoveAll}
          aria-label="Remove All"
          title="Lepas semua gear"
          style={{
            left: pctX(156),
            top: pctY(549),
            width: pctX(173),
            height: pctY(40),
          }}
          className={`absolute flex items-center justify-center rounded-[2px] border text-[clamp(11px,1.25cqw,16px)] font-medium tracking-wide transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-[#384967] ${
            hasEquippedGear
              ? 'border-[#4a443f] bg-gradient-to-b from-[#8c837a] via-[#756c64] to-[#5e5650] text-[#f5efe8] shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_2px_4px_rgba(36,30,28,0.2)] hover:brightness-105 active:translate-y-[0.5px]'
              : 'border-[#5a5652] bg-gradient-to-b from-[#999692] via-[#86837f] to-[#74716d] text-[#2c2725] shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_1px_3px_rgba(36,30,28,0.16)] hover:brightness-[1.03]'
          }`}
        >
          Remove All
        </button>

        <button
          type="button"
          onClick={handleEquipAll}
          aria-label="Equip All"
          title="Pasang gear terbaik otomatis"
          style={{
            left: pctX(347),
            top: pctY(549),
            width: pctX(173),
            height: pctY(40),
          }}
          className="absolute flex items-center justify-center rounded-[2px] border border-[#4a5c5b] bg-gradient-to-b from-[#819593] via-[#677d7b] to-[#566b69] text-[clamp(11px,1.25cqw,16px)] font-medium tracking-wide text-[#f7f4ee] shadow-[inset_0_1px_0_rgba(255,255,255,0.32),0_2px_4px_rgba(36,30,28,0.2)] transition-all [text-shadow:0_1px_2px_rgba(20,28,28,0.5)] hover:brightness-105 active:translate-y-[0.5px] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#384967]"
        >
          Equip All
        </button>

        {/* RIGHT CARD: MementoMori Double-Bordered Parchment Character Panel */}
        <section
          aria-label="Ringkasan Karakter"
          style={{
            left: pctX(675),
            top: pctY(29),
            width: pctX(508),
            height: pctY(563),
          }}
          className="absolute flex flex-col overflow-hidden rounded-[3px] border-[2px] border-[#96928a] bg-[#ede8e3] shadow-[0_2px_10px_rgba(36,30,28,0.10),inset_0_0_0_1px_rgba(255,255,255,0.55)]"
        >
          {/* TOP HEADER BAND */}
          <div className="flex items-start gap-[3.6%] border-b border-[#b7ada6] bg-gradient-to-b from-[#dad2ca] via-[#d5ccc3] to-[#cec4bc] px-[4.2%] pb-[3%] pt-[4%]">
            {/* Character Portrait Square (dynamically updates per selected character) */}
            <div
              className={`relative aspect-square w-[25.8%] shrink-0 rounded-[9px] border-[2.5px] bg-[#f4efea] shadow-[0_1px_4px_rgba(0,0,0,0.24),inset_0_0_0_1px_rgba(255,255,255,0.45)] ${rarityVisual.frameBorderClass}`}
            >
              {/* Element Orb top-left */}
              <span className="absolute -left-[0.5cqw] -top-[0.5cqw] z-20">
                <ElementOrbIcon
                  elementId={config.character.elementType}
                  sizeClass="h-[2.2cqw] min-h-[18px] w-[2.2cqw] min-w-[18px]"
                  alt={elementInfo.name}
                />
              </span>

              {/* Portrait Level badge top-right */}
              <span className="pointer-events-none absolute right-[5%] top-[3%] z-20 text-[clamp(9px,1.02cqw,13px)] font-medium leading-none text-white [text-shadow:0_1px_3px_rgba(0,0,0,0.95),0_0_2px_rgba(0,0,0,0.9)] tabular-nums">
                Lv {levelDisplay}
              </span>

              <div className="relative h-full w-full overflow-hidden rounded-[6.5px]">
                <CharacterAvatar
                  character={config.character}
                  alt={config.character.nameEn}
                />
                {/* Subtle top/bottom vignette so Lv and stars stay readable over bright hair */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,rgba(20,16,14,0.34)_0%,transparent_28%,transparent_72%,rgba(20,16,14,0.38)_100%)]"
                />
              </div>

              {/* Rarity Stars bottom edge */}
              {rarityVisual.starCount > 0 && rarityVisual.starTone !== 'none' && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-[3%] left-0 right-0 z-20 flex items-center justify-center gap-[0.12cqw]"
                >
                  {Array.from({ length: rarityVisual.starCount }).map((_, idx) => (
                    <PortraitStar key={idx} tone={rarityVisual.starTone as 'silver' | 'gold'} />
                  ))}
                </div>
              )}
            </div>

            {/* Right Header Info Stack */}
            <div className="flex min-w-0 flex-1 flex-col gap-[0.38cqw]">
              {/* Line 1: Rarity Selector */}
              <div className="flex items-center">
                <div className="relative inline-flex items-center">
                  <select
                    aria-label="Pilih Rarity Karakter"
                    value={config.rarity.label}
                    onChange={(e) => {
                      const found =
                        availableRarities.find((r) => r.label === e.target.value) ??
                        availableRarities[0];
                      onUpdateConfig({ rarity: found });
                    }}
                    className="relative z-10 appearance-none bg-transparent pr-[1.35cqw] text-[clamp(10px,1.05cqw,13.5px)] font-medium leading-none text-[#3d3532] focus:outline-none cursor-pointer"
                  >
                    {availableRarities.map((r) => (
                      <option key={r.label} value={r.label}>
                        {getCharacterRarityVisual(r.label).displayLabel}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    className="pointer-events-none relative -ml-[1.15cqw] h-[0.95cqw] min-h-[10px] w-[0.95cqw] min-w-[10px] text-[#5c514c]"
                    aria-hidden="true"
                  />
                </div>
              </div>

              {/* Line 2: Class/Job Icon + Character Name */}
              <div className="flex items-center gap-[0.45cqw]">
                <JobBadgeIcon job={config.character.job} />
                <span className="truncate text-[clamp(12px,1.45cqw,19px)] font-medium leading-tight tracking-tight text-[#2b2421]">
                  {config.character.nameEn}
                </span>
              </div>

              {/* Line 3: Combat Power Brushed Bar + Sword + (i) Button */}
              <div className="relative my-[0.12cqw] flex items-center pr-[2.2%]">
                <div className="flex h-[2.15cqw] min-h-[20px] w-full items-center justify-between rounded-[2px] border-y border-white/40 bg-gradient-to-r from-[#cbc4bf] via-[#ddd7d2] to-[#cac2bd] pl-[2.5%] pr-[10.5%] shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_1px_2px_rgba(36,30,28,0.10)]">
                  <SwordCpIcon />
                  <span className="text-[clamp(11px,1.38cqw,17.5px)] font-medium leading-none text-[#26201e] tabular-nums">
                    {result.combatPower.withGearCp.toLocaleString('en-US')}
                  </span>
                </div>

                {/* Sculpted Metallic "(i)" Info Button */}
                <button
                  type="button"
                  onClick={() => setIsAllStatsModalOpen(true)}
                  aria-label="Lihat Detail 20 Atribut"
                  title="Detail 20 Atribut Tempur"
                  className="absolute right-0 flex h-[2.5cqw] min-h-[22px] w-[2.5cqw] min-w-[22px] items-center justify-center rounded-full border border-[#96908b] bg-[radial-gradient(circle_at_32%_28%,#ffffff_0%,#dedad6_48%,#a9a39e_100%)] font-serif text-[clamp(11px,1.25cqw,16px)] font-bold italic leading-none text-[#46403d] shadow-[0_1px_3px_rgba(36,30,28,0.32),inset_0_1px_1px_rgba(255,255,255,0.85)] transition-transform hover:scale-105 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#384967]"
                >
                  i
                </button>
              </div>

              {/* Line 4: Blue "Lv." row right above HP */}
              <div className="grid grid-cols-2 gap-x-[5%]">
                <button
                  type="button"
                  onClick={() => setIsUpgradeModalOpen(true)}
                  aria-label={`Level Karakter: ${levelDisplay}`}
                  title="Klik untuk ubah Level Karakter"
                  className="group flex items-baseline justify-between border-b border-[#b9afa8] pb-[2px] text-[clamp(10px,1.12cqw,14.5px)] font-medium leading-tight text-[#227aa3] transition-colors hover:text-[#185d7e] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#384967]"
                >
                  <span>Lv.</span>
                  <span className="tabular-nums group-hover:underline">{levelDisplay}</span>
                </button>
                <div aria-hidden="true" />
              </div>

              {/* Line 5: HP & ATK */}
              <div className="grid grid-cols-2 gap-x-[5%] text-[clamp(10px,1.12cqw,14.5px)] leading-tight text-[#2b2421]">
                <div className="flex items-baseline justify-between border-b border-[#b9afa8] pb-[2px]">
                  <span className="text-[#4a413d]">HP</span>
                  <span className="font-medium tabular-nums">{formatStatValue(hpStat)}</span>
                </div>
                <div className="flex items-baseline justify-between border-b border-[#b9afa8] pb-[2px]">
                  <span className="text-[#4a413d]">ATK</span>
                  <span className="font-medium tabular-nums">{formatStatValue(atkStat)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* MIDDLE SECTION: POTENTIAL */}
          <div className="pt-[2.8%]">
            <div className="bg-gradient-to-r from-[#8f8782] via-[#b0a8a3] to-transparent px-[4.2%] py-[0.22cqw]">
              <span className="text-[clamp(10px,1.15cqw,14.5px)] font-medium tracking-wide text-white [text-shadow:0_1px_1px_rgba(36,30,28,0.3)]">
                Potential
              </span>
            </div>

            <div className="grid grid-cols-2 gap-x-[6.5%] gap-y-[0.75cqw] px-[6.5%] pb-[3.4%] pt-[2.2%] text-[clamp(10px,1.12cqw,14.5px)] text-[#2b2421]">
              <div className="flex items-baseline justify-between border-b border-[#ccc4be] pb-[2px]">
                <span className="text-[#4d4540]">STR</span>
                <span className="font-medium tabular-nums">
                  {getBaseParamVal(1).toLocaleString('en-US')}
                </span>
              </div>
              <div className="flex items-baseline justify-between border-b border-[#ccc4be] pb-[2px]">
                <span className="text-[#4d4540]">DEX</span>
                <span className="font-medium tabular-nums">
                  {getBaseParamVal(2).toLocaleString('en-US')}
                </span>
              </div>
              <div className="flex items-baseline justify-between border-b border-[#ccc4be] pb-[2px]">
                <span className="text-[#4d4540]">MAG</span>
                <span className="font-medium tabular-nums">
                  {getBaseParamVal(3).toLocaleString('en-US')}
                </span>
              </div>
              <div className="flex items-baseline justify-between border-b border-[#ccc4be] pb-[2px]">
                <span className="text-[#4d4540]">STA</span>
                <span className="font-medium tabular-nums">
                  {getBaseParamVal(4).toLocaleString('en-US')}
                </span>
              </div>
            </div>
          </div>

          {/* LOWER SECTION: 4 Recessed Skill Frames + Progress Bar + UPGRADE Button */}
          <div className="mt-auto flex flex-col px-[4.2%] pb-[3.6%]">
            <div className="grid grid-cols-4 gap-[5.2%] px-[4.5%] pb-[4%]">
              {[1, 2, 3, 4].map((slotIndex) => (
                <div
                  key={slotIndex}
                  aria-hidden="true"
                  className="aspect-square rounded-[4px] border border-[#c0b8b2] bg-gradient-to-b from-[#e4ded8] to-[#dad3cc] shadow-[inset_0_1px_3px_rgba(36,30,28,0.12),0_1px_0_rgba(255,255,255,0.65)]"
                />
              ))}
            </div>

            {/* Subtle horizontal progress divider bar */}
            <div
              aria-hidden="true"
              className="mx-[0.4%] mb-[4%] h-[0.45cqw] min-h-[4px] rounded-full bg-gradient-to-r from-[#c8c1bb] via-[#dbd5d0] to-[#c8c1bb] shadow-[inset_0_1px_1px_rgba(36,30,28,0.15)]"
            />

            {/* Bottom Button Row: Centered UPGRADE + Corner Unlocked Emblem */}
            <div className="relative flex items-center justify-center">
              <button
                type="button"
                onClick={() => setIsUpgradeModalOpen(true)}
                aria-label="UPGRADE"
                title="Upgrade level & rarity karakter"
                className="flex h-[3.2cqw] min-h-[30px] w-[35%] items-center justify-center rounded-[2px] border border-[#4a5c5b] bg-gradient-to-b from-[#7f9391] via-[#667c7a] to-[#546967] text-[clamp(11px,1.2cqw,15px)] font-medium tracking-wide text-[#f7f4ee] shadow-[inset_0_1px_0_rgba(255,255,255,0.32),0_2px_4px_rgba(36,30,28,0.18)] transition-all [text-shadow:0_1px_2px_rgba(20,28,28,0.5)] hover:brightness-105 active:translate-y-[0.5px] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#384967]"
              >
                UPGRADE
              </button>

              <div className="pointer-events-none absolute right-[1%] bottom-0 opacity-85">
                <UnlockedCornerIcon />
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* UPGRADE CHARACTER MODAL */}
      {isUpgradeModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsUpgradeModalOpen(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="upgrade-char-modal-title"
            className="w-full max-w-md rounded-xl border border-[#b4a9a2] bg-[#faf7f4] p-5 text-[#2b2320] shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[#dcd3cd] pb-2.5">
              <div>
                <h2
                  id="upgrade-char-modal-title"
                  className="font-[family-name:var(--font-roboto)] text-base font-bold"
                >
                  Upgrade Karakter · {config.character.nameEn}
                </h2>
                <p className="text-xs text-[#6d615c] tabular-nums">
                  Lv {config.level}.{config.subLevel} · {rarityVisual.displayLabel}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsUpgradeModalOpen(false)}
                aria-label="Tutup dialog Upgrade"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#cec5bf] bg-[#f1ebe8] text-[#5e5551] hover:bg-[#e7dfdb] cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="char-upgrade-level"
                  className="mb-1 block text-[11px] font-medium text-[#5c514c]"
                >
                  Level Karakter
                </label>
                <input
                  id="char-upgrade-level"
                  type="number"
                  min={1}
                  value={config.level}
                  onChange={(e) => handleSetCharacterLevel(Number(e.target.value))}
                  className="w-full rounded-lg border border-[#c6bcb6] bg-white px-3 py-1.5 text-xs font-bold text-[#221c1a] tabular-nums focus:border-[#384967] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="char-upgrade-sub"
                  className="mb-1 block text-[11px] font-medium text-[#5c514c]"
                >
                  Sub-Level
                </label>
                <select
                  id="char-upgrade-sub"
                  value={config.subLevel}
                  onChange={(e) => onUpdateConfig({ subLevel: Number(e.target.value) })}
                  className="w-full rounded-lg border border-[#c6bcb6] bg-white px-3 py-1.5 text-xs text-[#221c1a] tabular-nums focus:border-[#384967] focus:outline-none cursor-pointer"
                >
                  {Array.from({ length: 10 }, (_, i) => i).map((sub) => (
                    <option key={sub} value={sub}>
                      .{sub}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="char-upgrade-rarity"
                  className="mb-1 block text-[11px] font-medium text-[#5c514c]"
                >
                  Rarity
                </label>
                <select
                  id="char-upgrade-rarity"
                  value={config.rarity.label}
                  onChange={(e) => {
                    const found =
                      availableRarities.find((r) => r.label === e.target.value) ??
                      availableRarities[0];
                    onUpdateConfig({ rarity: found });
                  }}
                  className="w-full rounded-lg border border-[#c6bcb6] bg-white px-3 py-1.5 text-xs text-[#221c1a] focus:border-[#384967] focus:outline-none cursor-pointer"
                >
                  {availableRarities.map((r) => (
                    <option key={r.label} value={r.label}>
                      {getCharacterRarityVisual(r.label).displayLabel}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {[1, 10, 50, 100].map((step) => (
                <button
                  key={step}
                  type="button"
                  onClick={() => handleSetCharacterLevel(config.level + step)}
                  className="rounded-md border border-[#c6bcb6] bg-white px-3 py-1 text-xs font-semibold text-[#384967] hover:border-[#384967] cursor-pointer"
                >
                  +{step} Lv
                </button>
              ))}
              {[240, 333, 500, 1000].map((milestone) => (
                <button
                  key={milestone}
                  type="button"
                  onClick={() => handleSetCharacterLevel(milestone)}
                  className="rounded-md border border-[#c6bcb6] bg-[#f3ede9] px-2.5 py-1 text-xs text-[#574d48] hover:text-[#221c1a] cursor-pointer"
                >
                  Lv {milestone}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ALL 20 ATTRIBUTES MODAL (triggered via (i) icon) */}
      {isAllStatsModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsAllStatsModalOpen(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="all-stats-modal-title"
            className="max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-[#b4a9a2] bg-[#faf7f4] p-5 text-[#2b2320] shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[#dcd3cd] pb-2.5">
              <div>
                <h2
                  id="all-stats-modal-title"
                  className="font-[family-name:var(--font-roboto)] text-base font-bold"
                >
                  Atributes Lengkap · {config.character.nameEn}
                </h2>
                <p className="text-xs text-[#6d615c] tabular-nums">
                  {rarityVisual.displayLabel} · Lv {config.level}.{config.subLevel} · Total CP{' '}
                  {result.combatPower.withGearCp.toLocaleString('en-US')}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsAllStatsModalOpen(false)}
                aria-label="Tutup dialog Detail Atribut"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#cec5bf] bg-[#f1ebe8] text-[#5e5551] hover:bg-[#e7dfdb] cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-x-8 gap-y-2 sm:grid-cols-2 text-xs tabular-nums">
              {result.cpBreakdown.map((row) => (
                <div
                  key={row.id}
                  className="flex items-center justify-between border-b border-[#e2dad4] py-1.5"
                >
                  <span className="text-[#5c514c]">
                    {row.id === 'speedCoupling' ? 'SPD' : row.name}
                  </span>
                  <span className="font-bold text-[#221c1a]">{formatStatValue(row)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
