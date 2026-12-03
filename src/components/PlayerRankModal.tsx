import { useEffect, useState } from 'react';
import {
  Check,
  HelpCircle,
  Info,
  PenTool,
  RefreshCw,
  Settings,
  X,
} from 'lucide-react';
import { formatLobbyBp, formatRankNumber } from '../data/announcements';
import {
  CHARACTERS,
  CharacterEntry,
  ELEMENT_DEFINITIONS,
  MAX_PLAYER_RANK,
} from '../engine/memento';
import {
  PlayerProfile,
  formatPlayerRankBonuses,
  validatePlayerRankInput,
} from '../utils/playerProfile';
import { CharacterAvatar } from './CharacterAvatar';

interface PlayerRankModalProps {
  isOpen: boolean;
  profile: PlayerProfile;
  totalBp: number;
  activeCharacter: CharacterEntry;
  activeRarityLabel: string;
  activeLevelLabel: string;
  onSave: (nextProfile: PlayerProfile) => void;
  onClose: () => void;
}

type EditField = 'name' | 'rank' | 'guild' | 'comment' | 'playerId' | 'vip' | null;

const BRUSH_LABEL_CLASS =
  'inline-flex items-center px-2.5 py-0.5 text-xs font-semibold text-white bg-gradient-to-r from-[#6b6765] via-[#7c7875]/85 to-transparent shrink-0';

export function PlayerRankModal({
  isOpen,
  profile,
  totalBp,
  activeCharacter,
  activeRarityLabel,
  activeLevelLabel,
  onSave,
  onClose,
}: PlayerRankModalProps) {
  const [editingField, setEditingField] = useState<EditField>(null);
  const [showBonusDrawer, setShowBonusDrawer] = useState<boolean>(false);
  const [showHelpDrawer, setShowHelpDrawer] = useState<boolean>(false);
  const [showCharPicker, setShowCharPicker] = useState<boolean>(false);

  const [nameInput, setNameInput] = useState<string>(profile.userName);
  const [rankInput, setRankInput] = useState<string>(String(profile.rank));
  const [guildInput, setGuildInput] = useState<string>(profile.guild);
  const [birthdayInput, setBirthdayInput] = useState<string>(profile.birthday);
  const [commentInput, setCommentInput] = useState<string>(profile.comment);
  const [playerIdInput, setPlayerIdInput] = useState<string>(profile.playerId);
  const [vipInput, setVipInput] = useState<string>(profile.vipLabel);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setNameInput(profile.userName);
    setRankInput(String(profile.rank));
    setGuildInput(profile.guild);
    setBirthdayInput(profile.birthday);
    setCommentInput(profile.comment);
    setPlayerIdInput(profile.playerId);
    setVipInput(profile.vipLabel);
    setEditingField(null);
    setShowCharPicker(false);
    setErrorMsg(null);
  }, [isOpen, profile]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const showcaseChar =
    (profile.showcaseCharId
      ? CHARACTERS.find((c) => c.id === profile.showcaseCharId)
      : null) ?? activeCharacter;
  const elementDef = ELEMENT_DEFINITIONS[showcaseChar.elementType];

  const rankCheck = validatePlayerRankInput(rankInput);
  const previewRank = editingField === 'rank' && rankCheck.valid ? rankCheck.value : profile.rank;
  const bonusItems = formatPlayerRankBonuses(previewRank);
  const rankProgressPct = Math.min(100, Math.max(0, (previewRank / MAX_PLAYER_RANK) * 100));

  const saveName = () => {
    onSave({
      ...profile,
      userName: nameInput.trim() || 'Player',
      isConfigured: true,
    });
    setEditingField(null);
  };

  const saveRank = () => {
    const check = validatePlayerRankInput(rankInput);
    if (!check.valid) {
      setErrorMsg(check.error);
      return;
    }
    onSave({
      ...profile,
      rank: check.value,
      isConfigured: true,
    });
    setErrorMsg(null);
    setEditingField(null);
  };

  const saveGuildBirthday = () => {
    onSave({
      ...profile,
      guild: guildInput.trim(),
      birthday: birthdayInput.trim(),
      isConfigured: true,
    });
    setEditingField(null);
  };

  const saveComment = () => {
    onSave({
      ...profile,
      comment: commentInput.trim(),
      isConfigured: true,
    });
    setEditingField(null);
  };

  const savePlayerId = () => {
    onSave({
      ...profile,
      playerId: playerIdInput.trim(),
      isConfigured: true,
    });
    setEditingField(null);
  };

  const saveVip = () => {
    onSave({
      ...profile,
      vipLabel: vipInput.trim() || 'VIP?',
      isConfigured: true,
    });
    setEditingField(null);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 sm:p-5 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="player-rank-modal-title"
        className="relative max-h-[92vh] w-full max-w-[780px] overflow-y-auto rounded-sm border border-[#b6aba6] bg-[#faf7f4] p-4 text-[#3b3330] shadow-[0_24px_64px_rgba(24,18,16,0.45)] sm:p-5"
      >
        {/* Top-Right Controls matching RANK GAME: ? button + X close button */}
        <div className="mb-2 flex items-center justify-between">
          <h2 id="player-rank-modal-title" className="sr-only">
            Basic Info &amp; Player Rank
          </h2>
          <div className="text-[11px] font-medium text-[#7b716d]">
            Basic Info · Rank Player
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowHelpDrawer((v) => !v)}
              aria-label="Informasi Profil & Rank"
              title="Bantuan Basic Info & Rank"
              className={`inline-flex h-8 w-8 items-center justify-center rounded-md border transition-colors cursor-pointer ${
                showHelpDrawer
                  ? 'border-[#6b6765] bg-[#6b6765] text-white'
                  : 'border-[#c8bfba] bg-[#f1ebe8] text-[#5e5551] hover:bg-[#e7dfdb]'
              }`}
            >
              <HelpCircle className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup dialog Player Rank"
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#c8bfba] bg-[#f1ebe8] text-[#5e5551] transition-colors hover:bg-[#e7dfdb] hover:text-[#2a2320] cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Help note drawer when ? is clicked */}
        {showHelpDrawer && (
          <div className="mb-3 rounded-sm border border-[#cfc6c1] bg-[#f1ece9] px-3.5 py-2.5 text-xs text-[#544b48]">
            Ketuk ikon pena di sebelah <strong>Name</strong>, <strong>Rank</strong>,{' '}
            <strong>Comment</strong>, atau <strong>Player ID</strong> untuk mengubah data secara
            langsung. Nilai <strong>Rank (1–1100)</strong> langsung memengaruhi perhitungan bonus
            stat &amp; Combat Power di halaman Characters.
          </div>
        )}

        {/* Main 2-column layout matching RANK GAME.png */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-[265px_1fr]">
          {/* LEFT COLUMN: Vertical Showcase Character Card + bottom-right Swap icon */}
          <div className="relative flex min-h-[220px] md:min-h-[372px] flex-col justify-between border border-[#7c7470] bg-gradient-to-b from-[#fdfbfa] via-[#f5efec] to-[#eae1dc] p-4">
            <div className="flex items-center justify-between text-[11px] font-mono text-[#6a605d]">
              <span className="font-semibold uppercase tracking-wide">{elementDef.name}</span>
              <span className="font-semibold">{showcaseChar.job}</span>
            </div>

            <div className="my-auto flex flex-col items-center justify-center py-4 text-center">
              <div className="h-24 w-24 overflow-hidden rounded-full border-2 border-[#948b87] bg-white/90 shadow-sm">
                <CharacterAvatar
                  character={showcaseChar}
                  alt={showcaseChar.nameEn}
                />
              </div>
              <div className="mt-3 font-display text-lg font-bold tracking-tight text-[#2e2623]">
                {showcaseChar.nameEn}
              </div>
              <div className="mt-0.5 font-mono text-[11px] text-[#6d6460] tabular-nums">
                {showcaseChar.id === activeCharacter.id
                  ? `${activeRarityLabel} · Lv ${activeLevelLabel}`
                  : `Base SPD ${showcaseChar.baseSpeed.toLocaleString('en-US')}`}
              </div>
            </div>

            {showCharPicker && (
              <div className="mb-9 rounded-sm border border-[#b9afa9] bg-white/95 p-2 shadow-md">
                <label
                  htmlFor="showcase-char-select"
                  className="mb-1 block text-[11px] font-semibold text-[#4e4542]"
                >
                  Pilih Karakter Tampilan
                </label>
                <select
                  id="showcase-char-select"
                  value={showcaseChar.id}
                  onChange={(e) => {
                    onSave({
                      ...profile,
                      showcaseCharId: Number(e.target.value),
                      isConfigured: true,
                    });
                    setShowCharPicker(false);
                  }}
                  className="w-full rounded-sm border border-[#c8bfba] bg-[#faf7f4] px-2 py-1.5 text-xs text-[#3b3330] focus:border-[#6b6765] focus:outline-none cursor-pointer"
                >
                  {CHARACTERS.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nameEn} ({c.job})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowCharPicker((v) => !v)}
              aria-label="Ganti Karakter Tampilan"
              title="Ganti Karakter Tampilan"
              className="absolute bottom-2 right-2 inline-flex h-7 w-7 items-center justify-center rounded-xs bg-[#3c3634] text-white transition-colors hover:bg-[#272221] cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          {/* RIGHT COLUMN: Name + Sub-split (Avatar/VIP + Rank/BP/Guild/Birthday) + Comment + Player ID + Penerbit */}
          <div className="flex flex-col justify-between gap-2.5">
            {/* Row 1: Name + Pen Edit Button */}
            <div className="flex items-center justify-between gap-2 border-b border-[#b9afa9] pb-1.5">
              {editingField === 'name' ? (
                <div className="flex flex-1 items-center gap-2">
                  <input
                    id="player-name-input"
                    type="text"
                    aria-label="Edit Name"
                    maxLength={32}
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        saveName();
                      }
                    }}
                    autoFocus
                    className="flex-1 rounded-xs border border-[#8e8580] bg-white px-2.5 py-1 text-sm font-semibold text-[#2e2623] focus:border-[#4b4340] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={saveName}
                    aria-label="Simpan Name"
                    className="inline-flex h-7 items-center gap-1 rounded-xs bg-[#585452] px-2.5 text-xs font-semibold text-white hover:bg-[#3f3b39] cursor-pointer"
                  >
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Save</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setNameInput(profile.userName);
                      setEditingField(null);
                    }}
                    className="inline-flex h-7 items-center rounded-xs border border-[#c8bfba] bg-[#f1ebe8] px-2 text-xs text-[#5e5551] hover:bg-[#e7dfdb] cursor-pointer"
                  >
                    Batal
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex min-w-0 items-baseline gap-2">
                    <span className="text-xs font-semibold text-[#706763]">Name</span>
                    <span className="truncate font-display text-lg font-bold text-[#2f2825]">
                      {profile.userName || 'Player'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setNameInput(profile.userName);
                      setEditingField('name');
                    }}
                    aria-label="Edit Name"
                    title="Edit Name"
                    className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-xs text-[#4f4744] transition-colors hover:bg-[#ebe4e0] cursor-pointer"
                  >
                    <PenTool className="h-4 w-4" aria-hidden="true" />
                  </button>
                </>
              )}
            </div>

            {/* Row 2: Sub-split -> Left Avatar + VIP | Right Rank, Rank Progression, BP, Guild, Birthday */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
              {/* Sub-left: Square Avatar Frame + Gold VIP Plaque */}
              <div className="flex shrink-0 flex-row items-center gap-2 sm:w-[96px] sm:flex-col">
                <div className="relative h-[88px] w-[88px] sm:h-[96px] sm:w-[96px] overflow-hidden border-2 border-[#7c7470] bg-white shadow-inner">
                  <CharacterAvatar
                    character={showcaseChar}
                    alt={showcaseChar.nameEn}
                  />
                  <span className="pointer-events-none absolute inset-x-0 bottom-0 truncate bg-gradient-to-t from-[#1a1514]/80 to-transparent px-1 pb-0.5 pt-2 text-center text-[10px] font-medium text-white">
                    {showcaseChar.nameEn}
                  </span>
                </div>

                {editingField === 'vip' ? (
                  <div className="flex w-[96px] flex-col gap-1">
                    <input
                      type="text"
                      aria-label="Edit VIP"
                      maxLength={12}
                      value={vipInput}
                      onChange={(e) => setVipInput(e.target.value)}
                      className="w-full rounded-xs border border-[#a58640] bg-white px-1.5 py-0.5 text-center text-xs font-bold text-[#3b3330] focus:outline-none"
                    />
                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={saveVip}
                        className="flex-1 rounded-xs bg-[#a98942] py-0.5 text-[10px] font-semibold text-white cursor-pointer"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingField(null)}
                        className="rounded-xs border border-[#c8bfba] px-1.5 py-0.5 text-[10px] text-[#5e5551] cursor-pointer"
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setVipInput(profile.vipLabel);
                      setEditingField('vip');
                    }}
                    title="Klik untuk ubah label VIP"
                    className="flex h-[32px] w-[96px] items-center justify-center border border-[#a3843e] bg-gradient-to-b from-[#d8be77] via-[#c7a85c] to-[#a98a42] font-display text-sm font-bold tracking-wide text-white shadow-xs transition-opacity hover:opacity-95 cursor-pointer"
                  >
                    {profile.vipLabel}
                  </button>
                )}
              </div>

              {/* Sub-right: Rank + Rank Progression + BP + Guild + Birthday */}
              <div className="flex-1 min-w-0 space-y-2">
                {/* Rank + Progress */}
                <div className="space-y-1 border-b border-[#c8bfba] pb-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex flex-1 items-center gap-2 min-w-0">
                      <span className={`${BRUSH_LABEL_CLASS} w-24`}>Rank</span>
                      {editingField === 'rank' ? (
                        <div className="flex flex-1 flex-wrap items-center gap-1.5">
                          <input
                            id="player-rank-input"
                            type="number"
                            aria-label="Edit Rank"
                            min={1}
                            max={MAX_PLAYER_RANK}
                            step={1}
                            value={rankInput}
                            onChange={(e) => {
                              setRankInput(e.target.value);
                              if (errorMsg) setErrorMsg(null);
                            }}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                saveRank();
                              }
                            }}
                            autoFocus
                            className="w-24 rounded-xs border border-[#8e8580] bg-white px-2 py-0.5 font-mono text-xs font-bold text-[#2e2623] tabular-nums focus:border-[#4b4340] focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={saveRank}
                            aria-label="Simpan Rank"
                            className="inline-flex h-6 items-center gap-1 rounded-xs bg-[#585452] px-2 text-[11px] font-semibold text-white hover:bg-[#3f3b39] cursor-pointer"
                          >
                            <Check className="h-3 w-3" aria-hidden="true" />
                            <span>Save</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setRankInput(String(profile.rank));
                              setErrorMsg(null);
                              setEditingField(null);
                            }}
                            className="inline-flex h-6 items-center rounded-xs border border-[#c8bfba] bg-[#f1ebe8] px-1.5 text-[11px] text-[#5e5551] cursor-pointer"
                          >
                            Batal
                          </button>
                        </div>
                      ) : (
                        <span className="font-mono text-sm font-bold text-[#2e2623] tabular-nums">
                          {profile.isConfigured ? formatRankNumber(profile.rank) : profile.rank}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      {editingField !== 'rank' && (
                        <button
                          type="button"
                          onClick={() => {
                            setRankInput(String(profile.rank));
                            setErrorMsg(null);
                            setEditingField('rank');
                          }}
                          aria-label="Edit Rank"
                          title="Edit Rank (1–1100)"
                          className="inline-flex h-6 w-6 items-center justify-center rounded-xs text-[#4f4744] hover:bg-[#ebe4e0] cursor-pointer"
                        >
                          <PenTool className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setShowBonusDrawer((v) => !v)}
                        aria-label="Lihat Bonus Stat Rank"
                        title="Lihat rincian bonus Rank"
                        className={`inline-flex h-6 w-6 items-center justify-center rounded-full border transition-colors cursor-pointer ${
                          showBonusDrawer
                            ? 'border-[#585452] bg-[#585452] text-white'
                            : 'border-[#a89f9b] bg-[#f1ebe8] text-[#58504d] hover:bg-[#e7dfdb]'
                        }`}
                      >
                        <Info className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  {errorMsg && (
                    <p className="text-[11px] font-medium text-red-700" role="alert">
                      {errorMsg}
                    </p>
                  )}

                  <div className="pl-1 space-y-1">
                    <div className="flex items-center justify-between text-[11px] font-semibold text-[#564d49]">
                      <span>Rank Progression</span>
                      <span className="font-mono text-[10px] text-[#7b716d] tabular-nums">
                        {previewRank} / {MAX_PLAYER_RANK}
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-xs bg-[#b1acab]">
                      <div
                        className="h-full bg-[#5e5a58] transition-all duration-200"
                        style={{ width: `${rankProgressPct}%` }}
                      />
                    </div>
                  </div>

                  {showBonusDrawer && (
                    <div className="mt-1.5 rounded-xs border border-[#c8bfba] bg-[#f1ece9] p-2">
                      <div className="mb-1 text-[10px] font-semibold text-[#5c534f]">
                        Bonus Stat Rank {previewRank}
                      </div>
                      {bonusItems.length > 0 ? (
                        <div className="grid grid-cols-2 gap-x-3 gap-y-0.5 font-mono text-[11px] tabular-nums">
                          {bonusItems.map((b) => (
                            <div key={b.label} className="flex items-center justify-between gap-1">
                              <span className="text-[#6f6662]">{b.label}</span>
                              <span className="font-semibold text-[#2e2623]">{b.value}</span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-[11px] text-[#7b716d]">
                          Rank 1 belum memiliki bonus tambahan.
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* BP Row */}
                <div className="flex items-center gap-2 border-b border-[#c8bfba] pb-1">
                  <span className={`${BRUSH_LABEL_CLASS} w-24`}>BP</span>
                  <span className="font-mono text-xs font-bold text-[#2e2623] tabular-nums">
                    {formatLobbyBp(totalBp)}
                  </span>
                </div>

                {/* Guild Row + Settings button */}
                <div className="flex items-center justify-between gap-2 border-b border-[#c8bfba] pb-1">
                  <div className="flex flex-1 items-center gap-2 min-w-0">
                    <span className={`${BRUSH_LABEL_CLASS} w-24`}>Guild</span>
                    {editingField === 'guild' ? (
                      <input
                        type="text"
                        aria-label="Edit Guild"
                        maxLength={28}
                        value={guildInput}
                        onChange={(e) => setGuildInput(e.target.value)}
                        placeholder="Nama Guild"
                        className="flex-1 min-w-0 rounded-xs border border-[#8e8580] bg-white px-2 py-0.5 text-xs text-[#2e2623] focus:outline-none"
                      />
                    ) : (
                      <span className="truncate text-xs font-medium text-[#3b3330]">
                        {profile.guild || '—'}
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (editingField === 'guild') {
                        saveGuildBirthday();
                      } else {
                        setGuildInput(profile.guild);
                        setBirthdayInput(profile.birthday);
                        setEditingField('guild');
                      }
                    }}
                    aria-label="Edit Guild dan Birthday"
                    title="Edit Guild & Birthday"
                    className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-xs bg-[#4a4442] text-white hover:bg-[#332e2c] cursor-pointer"
                  >
                    {editingField === 'guild' ? (
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Settings className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </button>
                </div>

                {/* Birthday Row */}
                <div className="flex items-center gap-2 border-b border-[#c8bfba] pb-1">
                  <span className={`${BRUSH_LABEL_CLASS} w-24`}>Birthday</span>
                  {editingField === 'guild' ? (
                    <div className="flex flex-1 items-center gap-1.5">
                      <input
                        type="text"
                        aria-label="Edit Birthday"
                        maxLength={20}
                        value={birthdayInput}
                        onChange={(e) => setBirthdayInput(e.target.value)}
                        placeholder="Contoh: 12 / 08"
                        className="flex-1 min-w-0 rounded-xs border border-[#8e8580] bg-white px-2 py-0.5 text-xs text-[#2e2623] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={saveGuildBirthday}
                        className="rounded-xs bg-[#585452] px-2 py-0.5 text-[11px] font-semibold text-white cursor-pointer"
                      >
                        Save
                      </button>
                    </div>
                  ) : (
                    <span className="text-xs font-medium text-[#3b3330]">
                      {profile.birthday || '—'}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Row 3: Comment (Deskripsi) + Pen Edit Button + Dark Charcoal Box */}
            <div className="space-y-1 pt-0.5">
              <div className="flex items-center justify-between">
                <span className={`${BRUSH_LABEL_CLASS} w-28`}>Comment</span>
                {editingField !== 'comment' && (
                  <button
                    type="button"
                    onClick={() => {
                      setCommentInput(profile.comment);
                      setEditingField('comment');
                    }}
                    aria-label="Edit Comment"
                    title="Edit Deskripsi / Comment"
                    className="inline-flex h-6 w-6 items-center justify-center rounded-xs text-[#4f4744] hover:bg-[#ebe4e0] cursor-pointer"
                  >
                    <PenTool className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>

              <div className="min-h-[68px] w-full rounded-xs border border-[#444241] bg-[#585655] px-3 py-2 text-xs text-[#f2ece9] shadow-inner">
                {editingField === 'comment' ? (
                  <div className="space-y-2">
                    <textarea
                      id="player-comment-input"
                      aria-label="Isi Comment atau Deskripsi"
                      rows={2}
                      maxLength={160}
                      value={commentInput}
                      onChange={(e) => setCommentInput(e.target.value)}
                      placeholder="Tulis catatan atau deskripsi profil di sini..."
                      autoFocus
                      className="w-full resize-none rounded-xs border border-[#7c7875] bg-[#454342] px-2 py-1.5 text-xs text-white placeholder:text-[#b8b1ae] focus:border-[#d8be77] focus:outline-none"
                    />
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setCommentInput(profile.comment);
                          setEditingField(null);
                        }}
                        className="rounded-xs border border-[#8e8885] px-2.5 py-0.5 text-[11px] text-[#e8e1de] hover:bg-[#6a6664] cursor-pointer"
                      >
                        Batal
                      </button>
                      <button
                        type="button"
                        onClick={saveComment}
                        aria-label="Simpan Comment"
                        className="inline-flex items-center gap-1 rounded-xs bg-[#c7a85c] px-2.5 py-0.5 text-[11px] font-semibold text-[#231d1b] hover:bg-[#d8be77] cursor-pointer"
                      >
                        <Check className="h-3 w-3" aria-hidden="true" />
                        <span>Save</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="whitespace-pre-wrap leading-relaxed text-[#f2ece9]/95">
                    {profile.comment || (
                      <span className="text-[#c5beb9]/75 italic">
                        Belum ada komentar. Ketuk ikon pena untuk mengisi deskripsi.
                      </span>
                    )}
                  </p>
                )}
              </div>
            </div>

            {/* Row 4: Player ID + Pen Edit Button */}
            <div className="flex items-center justify-between gap-2 border-b border-[#c8bfba] pb-1">
              <div className="flex flex-1 items-center gap-2 min-w-0">
                <span className={`${BRUSH_LABEL_CLASS} w-28`}>Player ID</span>
                {editingField === 'playerId' ? (
                  <div className="flex flex-1 items-center gap-1.5">
                    <input
                      id="player-id-input"
                      type="text"
                      aria-label="Edit Player ID"
                      maxLength={24}
                      value={playerIdInput}
                      onChange={(e) => setPlayerIdInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          savePlayerId();
                        }
                      }}
                      placeholder="Contoh: 100234891"
                      autoFocus
                      className="flex-1 min-w-0 rounded-xs border border-[#8e8580] bg-white px-2 py-0.5 font-mono text-xs text-[#2e2623] tabular-nums focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={savePlayerId}
                      aria-label="Simpan Player ID"
                      className="inline-flex h-6 items-center gap-1 rounded-xs bg-[#585452] px-2 text-[11px] font-semibold text-white cursor-pointer"
                    >
                      <Check className="h-3 w-3" aria-hidden="true" />
                      <span>Save</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setPlayerIdInput(profile.playerId);
                        setEditingField(null);
                      }}
                      className="inline-flex h-6 items-center rounded-xs border border-[#c8bfba] bg-[#f1ebe8] px-1.5 text-[11px] text-[#5e5551] cursor-pointer"
                    >
                      Batal
                    </button>
                  </div>
                ) : (
                  <span className="font-mono text-xs font-medium text-[#2e2623] tabular-nums">
                    {profile.playerId || '—'}
                  </span>
                )}
              </div>

              {editingField !== 'playerId' && (
                <button
                  type="button"
                  onClick={() => {
                    setPlayerIdInput(profile.playerId);
                    setEditingField('playerId');
                  }}
                  aria-label="Edit Player ID"
                  title="Edit Player ID"
                  className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-xs text-[#4f4744] hover:bg-[#ebe4e0] cursor-pointer"
                >
                  <PenTool className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>

            {/* Row 5: Penerbit */}
            <div className="flex items-center gap-2 border-b border-[#c8bfba] pb-1">
              <span className={`${BRUSH_LABEL_CLASS} w-28`}>Penerbit</span>
              <span className="text-xs font-medium text-[#3b3330]">{profile.publisher}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
