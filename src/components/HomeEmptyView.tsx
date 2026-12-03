export function HomeEmptyView() {
  return (
    <section
      aria-label="Halaman Utama"
      className="flex h-full w-full items-center justify-center overflow-hidden"
    >
      <div className="sr-only">
        Lobby utama New Star. Klik lingkaran Rank di kiri atas untuk mengatur Player Rank dan
        informasi dasar pemain, klik Announce di kanan atas untuk melihat perkembangan Update,
        atau pilih menu Home, Characters, Gallery, dan Referensi di bagian bawah.
      </div>
    </section>
  );
}
