import { formatLobbyBp, formatRankNumber } from '../data/announcements';
import { PlayerProfile } from '../utils/playerProfile';
import { LobbyImageSlice } from './LobbyImageSlice';

export type ActiveTab = 'utama' | 'karakter' | 'arcana' | 'referensi';

interface TopBarProps {
  playerProfile: PlayerProfile;
  totalBp: number;
  activeCharacterName: string;
  onOpenRankModal: () => void;
  onOpenCharacterStats: () => void;
  onOpenAnnouncements: () => void;
}

export function TopBar({
  playerProfile,
  totalBp,
  activeCharacterName,
  onOpenRankModal,
  onOpenCharacterStats,
  onOpenAnnouncements,
}: TopBarProps) {
  const rankDisplay = formatRankNumber(playerProfile.rank);
  const bpDisplay = formatLobbyBp(totalBp);

  return (
    <header className="relative z-20 w-full">
      <div className="flex w-full items-start justify-between">
        {/* TOP-LEFT: Exact Player Rank circle + Rank 000 + BP brush bar from GAME_LOBBY */}
        <div className="relative w-[195px] sm:w-[25.5vw] sm:max-w-[380px] shrink-0">
          <LobbyImageSlice
            sx={6}
            sy={2}
            sw={319}
            sh={144}
            alt="Player Rank dan Battle Power"
            className="w-full"
          />

          {/* Seamless Rank digits update when user configures a custom Rank */}
          {playerProfile.isConfigured && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-[14.2%] top-[85.5%] flex h-[13.5%] w-[12%] items-center justify-center bg-[#f9f0ee] font-display text-[9px] sm:text-[13px] font-medium leading-none text-[#2c2523] tabular-nums"
            >
              {rankDisplay}
            </span>
          )}

          {/* Clickable Player Rank hotspot (circle + Rank label) */}
          <button
            type="button"
            onClick={onOpenRankModal}
            aria-label={`Rank Player: Rank ${playerProfile.rank}`}
            title="Klik untuk atur Player Rank (1–1100)"
            className="absolute left-[3%] top-[2%] h-[96%] w-[31%] rounded-lg bg-transparent transition-colors hover:bg-black/5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
          />

          {/* Clickable BP bar hotspot -> opens Statistik Karakter */}
          <button
            type="button"
            onClick={onOpenCharacterStats}
            aria-label={`Battle Power ${activeCharacterName}: ${bpDisplay}`}
            title={`${activeCharacterName} (${bpDisplay} BP) · Klik untuk Statistik Karakter`}
            className="absolute left-[33%] top-[22%] h-[28%] w-[65%] rounded-md bg-transparent transition-colors hover:bg-white/10 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
          />
        </div>

        {/* TOP-RIGHT: Exact Announce gradient strip + envelope icon from GAME_LOBBY */}
        <div className="relative w-[126px] sm:w-[40vw] sm:max-w-[585px] shrink-0">
          <div className="sm:hidden">
            <LobbyImageSlice
              sx={1055}
              sy={2}
              sw={199}
              sh={56}
              alt="Announce"
              className="w-full"
            />
          </div>
          <div className="hidden sm:block">
            <LobbyImageSlice
              sx={750}
              sy={2}
              sw={504}
              sh={56}
              alt="Announce"
              className="w-full"
            />
          </div>

          <button
            type="button"
            onClick={onOpenAnnouncements}
            aria-label="Announce — Lihat pengumuman dan perkembangan Update 1.4"
            title="Pengumuman Update 1.4"
            className="absolute right-0 top-0 h-full w-[62%] sm:w-[22%] bg-transparent transition-colors hover:bg-black/5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--accent)]"
          />
        </div>
      </div>
    </header>
  );
}
