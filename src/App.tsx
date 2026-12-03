import { useEffect, useMemo, useState } from 'react';
import { AnnouncementModal } from './components/AnnouncementModal';
import { ArcanaGalleryView } from './components/ArcanaGalleryView';
import { BottomNav } from './components/BottomNav';
import { CharacterStatsView } from './components/CharacterStatsView';
import { CharactersView } from './components/CharactersView';
import { GearInfoModal } from './components/GearInfoModal';
import { HomeEmptyView } from './components/HomeEmptyView';
import { PlayerRankModal } from './components/PlayerRankModal';
import { ReferenceHubView, ReferenceSubTab } from './components/ReferenceHubView';
import { ActiveTab, TopBar } from './components/TopBar';
import { PRESET_LOADOUTS } from './data/researchCatalog';
import { createEmptyUniversalModifiers } from './engine/arcanaCalculator';
import {
  CHARACTERS,
  CharacterEntry,
  getRaritiesForCharacter,
} from './engine/memento';
import { GearSlotConfig, GearSlotId, UnifiedEngineConfig } from './engine/types';
import { calculateUnifiedStats } from './engine/unifiedEngine';
import { sanitizeSlotsForCharacter } from './utils/gearHelpers';
import {
  PLAYER_PROFILE_STORAGE_KEY,
  PlayerProfile,
  normalizePlayerProfile,
} from './utils/playerProfile';

const THEME_STORAGE_KEY = 'mm_gear_lab_theme_v2';

function loadSavedPlayerProfile(): PlayerProfile {
  try {
    const raw = localStorage.getItem(PLAYER_PROFILE_STORAGE_KEY);
    if (!raw) return normalizePlayerProfile(null);
    const parsed = JSON.parse(raw) as Partial<PlayerProfile>;
    return normalizePlayerProfile(parsed);
  } catch {
    return normalizePlayerProfile(null);
  }
}

function createInitialConfig(initialRank: number): UnifiedEngineConfig {
  const defaultChar = CHARACTERS[0];
  const rars = getRaritiesForCharacter(defaultChar);
  const initialRarity = rars[0];
  const nakedSlots =
    PRESET_LOADOUTS.find((p) => p.id === 'empty-naked')?.slots ?? PRESET_LOADOUTS[0].slots;

  return {
    character: defaultChar,
    rarity: initialRarity,
    level: 1,
    subLevel: 0,
    mode: 'account_mirror',
    playerRank: initialRank,
    arcanaSelections: {},
    manualModifiers: createEmptyUniversalModifiers(),
    baseOverride: {
      enabled: false,
      str: 0,
      dex: 0,
      mag: 0,
      sta: 0,
      baseSpeed: defaultChar.baseSpeed,
    },
    partyElementBonus: 'none',
    exclusiveTierIndex: -1,
    gearSlots: nakedSlots.map((s) => ({
      ...s,
      enabled: false,
      runes: [...s.runes] as GearSlotConfig['runes'],
    })),
    roundingMethod: 'floor_grand',
    defRatioMode: 'screenshot_decimal',
  };
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('utama');
  const [isCharacterStatsOpen, setIsCharacterStatsOpen] = useState<boolean>(false);
  const [activeGearModalSlotId, setActiveGearModalSlotId] = useState<GearSlotId | null>(null);
  const [referenceSubTab, setReferenceSubTab] = useState<ReferenceSubTab>('concept-map');
  const [playerProfile, setPlayerProfile] = useState<PlayerProfile>(() =>
    loadSavedPlayerProfile()
  );
  const [isRankModalOpen, setIsRankModalOpen] = useState<boolean>(false);
  const [isAnnounceModalOpen, setIsAnnounceModalOpen] = useState<boolean>(false);
  const [config, setConfig] = useState<UnifiedEngineConfig>(() =>
    createInitialConfig(loadSavedPlayerProfile().rank)
  );
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      return saved === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(PLAYER_PROFILE_STORAGE_KEY, JSON.stringify(playerProfile));
    } catch {
      // ignore storage errors
    }
  }, [playerProfile]);

  const calculationResult = useMemo(() => calculateUnifiedStats(config), [config]);

  const handleSelectTab = (tab: ActiveTab) => {
    setActiveTab(tab);
    setActiveGearModalSlotId(null);
    if (tab === 'karakter') {
      // Clicking Characters tab always shows Daftar Karakter grid first
      setIsCharacterStatsOpen(false);
    }
  };

  const handleOpenCharacterStats = (nextChar: CharacterEntry) => {
    const validRarities = getRaritiesForCharacter(nextChar);
    const matchingRarity =
      validRarities.find((r) => r.label === config.rarity.label) ?? validRarities[0];
    setConfig((prev) => ({
      ...prev,
      character: nextChar,
      rarity: matchingRarity,
      gearSlots: sanitizeSlotsForCharacter(prev.gearSlots, nextChar.id),
      baseOverride: {
        ...prev.baseOverride,
        baseSpeed: nextChar.baseSpeed,
      },
    }));
    setIsCharacterStatsOpen(true);
  };

  const handleSavePlayerProfile = (nextProfile: PlayerProfile) => {
    setPlayerProfile(nextProfile);
    setConfig((prev) => ({
      ...prev,
      playerRank: nextProfile.rank,
    }));
  };

  const handleConfigChange = (nextConfig: UnifiedEngineConfig) => {
    setConfig(nextConfig);
    if (nextConfig.playerRank !== playerProfile.rank) {
      setPlayerProfile((prev) => ({
        ...prev,
        rank: nextConfig.playerRank,
      }));
    }
  };

  const handleUpdateConfigPatch = (patch: Partial<UnifiedEngineConfig>) => {
    handleConfigChange({ ...config, ...patch });
  };

  const handleUpdateGearSlot = (slotId: GearSlotId, patch: Partial<GearSlotConfig>) => {
    handleConfigChange({
      ...config,
      gearSlots: config.gearSlots.map((s) => (s.slotId === slotId ? { ...s, ...patch } : s)),
    });
  };

  const isHomeTab = activeTab === 'utama';
  const isCharacterTab = activeTab === 'karakter';
  const isLockedSingleScreen =
    isHomeTab || (isCharacterTab && !isCharacterStatsOpen);

  return (
    <div
      id="top"
      className={
        isLockedSingleScreen
          ? 'h-screen overflow-hidden flex flex-col bg-[var(--bg-canvas)] text-[var(--text-main)] transition-colors duration-200 pb-[56px]'
          : isCharacterTab
          ? 'min-h-screen lg:h-screen lg:overflow-hidden flex flex-col bg-[var(--bg-canvas)] text-[var(--text-main)] transition-colors duration-200 pb-[60px]'
          : 'min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-main)] transition-colors duration-200 pb-20'
      }
    >
      {!isCharacterTab && (
        <TopBar
          playerProfile={playerProfile}
          totalBp={calculationResult.combatPower.withGearCp}
          activeCharacterName={config.character.nameEn}
          onOpenRankModal={() => setIsRankModalOpen(true)}
          onOpenCharacterStats={() => {
            setActiveTab('karakter');
            setIsCharacterStatsOpen(true);
          }}
          onOpenAnnouncements={() => setIsAnnounceModalOpen(true)}
        />
      )}

      <main
        className={
          isLockedSingleScreen
            ? 'mx-auto flex w-full max-w-[1400px] flex-1 min-h-0 flex-col overflow-hidden px-2 sm:px-6'
            : isCharacterTab
            ? 'mx-auto flex w-full max-w-[1400px] flex-1 min-h-0 flex-col px-2 py-2 sm:px-6'
            : 'mx-auto w-full max-w-[1400px] flex-1 px-4 py-4 sm:px-6 sm:py-6'
        }
      >
        {isHomeTab && <HomeEmptyView />}

        {activeTab === 'karakter' && !isCharacterStatsOpen && (
          <CharactersView
            config={config}
            onOpenCharacterStats={handleOpenCharacterStats}
          />
        )}

        {activeTab === 'karakter' && isCharacterStatsOpen && (
          <CharacterStatsView
            config={config}
            result={calculationResult}
            onUpdateConfig={handleUpdateConfigPatch}
            onSelectCharacter={handleOpenCharacterStats}
            onOpenGearInfo={(slotId) => setActiveGearModalSlotId(slotId)}
            onBackToList={() => {
              setActiveGearModalSlotId(null);
              setIsCharacterStatsOpen(false);
            }}
          />
        )}

        {activeTab === 'arcana' && (
          <ArcanaGalleryView
            config={config}
            result={calculationResult}
            onChangeSelections={(nextSelections) =>
              setConfig((prev) => ({ ...prev, arcanaSelections: nextSelections }))
            }
            onOpenCalculator={() => {
              setActiveTab('karakter');
              setIsCharacterStatsOpen(true);
            }}
          />
        )}

        {activeTab === 'referensi' && (
          <ReferenceHubView
            subTab={referenceSubTab}
            onChangeSubTab={setReferenceSubTab}
            config={config}
            result={calculationResult}
            onOpenSandbox={() => {
              setActiveTab('karakter');
              setIsCharacterStatsOpen(true);
            }}
            onImportConfig={(nextConfig) => {
              handleConfigChange({
                ...nextConfig,
                gearSlots: sanitizeSlotsForCharacter(nextConfig.gearSlots, nextConfig.character.id),
              });
              setActiveTab('karakter');
              setIsCharacterStatsOpen(true);
            }}
          />
        )}
      </main>

      {activeTab === 'referensi' && (
        <footer className="border-t border-[var(--border-line)] bg-[var(--bg-surface)]/70">
          <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-4 px-6 py-4 text-xs text-[var(--text-faint)]">
            <span>
              New Star 1.4 · Referensi Master ScobraCK, Riset wazu_019 &amp; 3.1-no-gear
            </span>
            <span className="font-mono tabular-nums">
              EquipmentMB · SphereMB · EquipmentSetMB · SacredTreasureMB
            </span>
          </div>
        </footer>
      )}

      <BottomNav activeTab={activeTab} onSelectTab={handleSelectTab} />

      <PlayerRankModal
        isOpen={isRankModalOpen}
        profile={playerProfile}
        totalBp={calculationResult.combatPower.withGearCp}
        activeCharacter={config.character}
        activeRarityLabel={config.rarity.label}
        activeLevelLabel={`${config.level}.${config.subLevel}`}
        onSave={handleSavePlayerProfile}
        onClose={() => setIsRankModalOpen(false)}
      />

      <AnnouncementModal
        isOpen={isAnnounceModalOpen}
        onClose={() => setIsAnnounceModalOpen(false)}
      />

      <GearInfoModal
        isOpen={activeGearModalSlotId !== null}
        slotId={activeGearModalSlotId ?? 1}
        config={config}
        result={calculationResult}
        onUpdateSlot={handleUpdateGearSlot}
        onChangeAllSlots={(nextSlots) => handleConfigChange({ ...config, gearSlots: nextSlots })}
        onSelectSlotId={(nextId) => setActiveGearModalSlotId(nextId)}
        onClose={() => setActiveGearModalSlotId(null)}
      />
    </div>
  );
}
