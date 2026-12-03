import { LobbyImageSlice } from './LobbyImageSlice';
import { ActiveTab } from './TopBar';

interface BottomNavProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
}

const NAV_ITEMS: {
  id: ActiveTab;
  label: string;
  sx: number;
  sw: number;
}[] = [
  { id: 'utama', label: 'Home', sx: 150, sw: 118 },
  { id: 'karakter', label: 'Characters', sx: 414, sw: 120 },
  { id: 'arcana', label: 'Gallery', sx: 740, sw: 112 },
  { id: 'referensi', label: 'Referensi', sx: 1000, sw: 116 },
];

export function BottomNav({ activeTab, onSelectTab }: BottomNavProps) {
  return (
    <nav
      aria-label="Navigasi Utama"
      className="fixed bottom-0 left-0 right-0 z-30 h-[54px] sm:h-[58px] w-full bg-gradient-to-b from-[#292220] via-[#1f1a18] to-[#171312] shadow-[0_-2px_10px_rgba(0,0,0,0.2)]"
    >
      {/* Continuous full-width painterly jagged ink border from GAME_LOBBY */}
      <div className="pointer-events-none absolute -top-[10px] left-0 right-0 h-[14px] overflow-hidden">
        <LobbyImageSlice
          sx={6}
          sy={502}
          sw={1248}
          sh={22}
          alt=""
          fillContainer
          className="h-full w-full"
        />
      </div>

      {/* Slim elongated 4-column bar across full width */}
      <div className="mx-auto grid h-full max-w-7xl grid-cols-4 items-center px-2 sm:px-8">
        {NAV_ITEMS.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-label={item.label}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex h-full w-full items-center justify-center transition-opacity cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#e6cfa8] ${
                isActive ? 'opacity-100' : 'opacity-80 hover:opacity-100'
              }`}
            >
              <div
                className="flex items-center justify-center [mask-image:linear-gradient(to_right,transparent,black_14%,black_86%,transparent)]"
              >
                <LobbyImageSlice
                  sx={item.sx}
                  sy={522}
                  sw={item.sw}
                  sh={60}
                  alt={item.label}
                  className="h-[46px] sm:h-[50px]"
                />
              </div>
              {isActive && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-0 left-1/2 h-[2px] w-14 -translate-x-1/2 rounded-full bg-[#e6cfa8]/90"
                />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
