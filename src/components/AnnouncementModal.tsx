import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { ANNOUNCEMENTS, LATEST_APP_VERSION } from '../data/announcements';

interface AnnouncementModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AnnouncementModal({ isOpen, onClose }: AnnouncementModalProps) {
  const [selectedVersion, setSelectedVersion] = useState<string>(LATEST_APP_VERSION);

  useEffect(() => {
    if (!isOpen) return;
    setSelectedVersion(LATEST_APP_VERSION);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const activeRelease =
    ANNOUNCEMENTS.find((item) => item.version === selectedVersion) ?? ANNOUNCEMENTS[0];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 px-4 py-6 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="announce-modal-title"
        className="relative flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[var(--border-line)] px-5 py-4 sm:px-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
              <span>Pengumuman Pembaruan</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono font-semibold text-[var(--accent-text)]">
                Versi {LATEST_APP_VERSION}
              </span>
            </div>
            <h2
              id="announce-modal-title"
              className="mt-1 font-display text-xl font-bold text-[var(--text-main)]"
            >
              Perkembangan Update New Star
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Pengumuman"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--border-line)] bg-[var(--bg-subtle)] text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--text-main)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Version Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto border-b border-[var(--border-line)] bg-[var(--bg-subtle)]/55 px-5 py-2.5 sm:px-6">
          {ANNOUNCEMENTS.map((release) => {
            const active = release.version === activeRelease.version;
            return (
              <button
                key={release.version}
                type="button"
                onClick={() => setSelectedVersion(release.version)}
                className={`min-h-[36px] rounded-xl px-3.5 py-1.5 font-mono text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[var(--accent)] text-white'
                    : 'border border-[var(--border-line)] bg-[var(--bg-surface)] text-[var(--text-muted)] hover:text-[var(--text-main)]'
                }`}
              >
                v{release.version}
                {release.isLatest ? ' · Terbaru' : ''}
              </button>
            );
          })}
        </div>

        {/* Release Detail Content */}
        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5 sm:px-6">
          <div className="space-y-1.5 border-b border-[var(--border-line)] pb-4">
            <div className="font-mono text-xs font-semibold text-[var(--warm-text)]">
              {activeRelease.dateLabel}
            </div>
            <h3 className="font-display text-lg font-bold text-[var(--text-main)]">
              {activeRelease.title}
            </h3>
            <p className="text-sm leading-relaxed text-[var(--text-muted)]">
              {activeRelease.summary}
            </p>
          </div>

          <div className="space-y-3">
            <div className="text-xs font-semibold text-[var(--text-muted)]">
              Rincian Perubahan
            </div>
            <ul className="divide-y divide-[var(--border-line)]">
              {activeRelease.changes.map((entry, idx) => (
                <li key={idx} className="py-3 first:pt-0 last:pb-0 space-y-1">
                  <div className="text-xs font-semibold text-[var(--accent-text)]">
                    {entry.category}
                  </div>
                  <p className="text-sm leading-relaxed text-[var(--text-main)]">
                    {entry.detail}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end border-t border-[var(--border-line)] bg-[var(--bg-subtle)]/45 px-5 py-3 sm:px-6">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[38px] rounded-xl bg-[var(--accent)] px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[var(--accent-hover)] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
