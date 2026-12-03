export interface AnnouncementRelease {
  version: string;
  dateLabel: string;
  title: string;
  summary: string;
  isLatest?: boolean;
  changes: {
    category: 'UI & Lobby' | 'Karakter & Gear' | 'Engine & Data';
    detail: string;
  }[];
}

export const LATEST_APP_VERSION = '1.4';

export const ANNOUNCEMENTS: AnnouncementRelease[] = [
  {
    version: '1.4',
    dateLabel: 'Update 1.4 · Terbaru',
    title: 'Tampilan Lobby Baru, Panel Announce & Navigasi Bawah Ink-Wash',
    summary:
      'Pembaruan antarmuka utama mengikuti tata letak lobby bergaya MementoMori lengkap dengan Rank & Live BP di kiri atas, tombol Announce di kanan atas, serta navigasi halaman di bagian bawah.',
    isLatest: true,
    changes: [
      {
        category: 'UI & Lobby',
        detail:
          'Penerapan HUD kiri atas untuk Player Rank (lingkaran profil + Rank 3 digit yang dapat diklik) beserta bar Battle Power (BP) langsung.',
      },
      {
        category: 'UI & Lobby',
        detail:
          'Penambahan tombol Announce di kanan atas untuk melihat log perkembangan fitur dari versi 1.0 hingga 1.4 serta pengaturan tema Terang / Gelap.',
      },
      {
        category: 'UI & Lobby',
        detail:
          'Navigasi bawah bergaya sapuan tinta gelap untuk berpindah antara Home, Characters, Gallery, dan Referensi.',
      },
      {
        category: 'Karakter & Gear',
        detail:
          'Sinkronisasi nilai BP di bar atas secara real-time mengikuti karakter aktif, level, arcana, dan 6 slot gear yang terpasang.',
      },
    ],
  },
  {
    version: '1.3.5',
    dateLabel: 'Update 1.3.5 · Avatar Karakter',
    title: 'Penambahan Avatar Wajah Karakter Resmi (ScobraCK & ALL-AVATAR)',
    summary:
      'Setiap border karakter di Daftar Karakter, halaman Info Karakter, dan kartu Showcase Rank kini menampilkan potret wajah resmi masing-masing karakter.',
    changes: [
      {
        category: 'UI & Lobby',
        detail:
          'Seluruh border karakter pada Daftar Karakter 7-kolom kini menampilkan avatar wajah karakter beserta tombol filter "All" di sebelah kiri orb Azure.',
      },
      {
        category: 'Karakter & Gear',
        detail:
          'Bingkai potret karakter di Info Karakter dan Showcase Player Rank kini menampilkan potret karakter aktif dengan fallback aman untuk karakter terbaru.',
      },
    ],
  },
  {
    version: '1.3.4',
    dateLabel: 'Update 1.3.4 · UI Karakter Baru',
    title: 'Desain Ulang Daftar Karakter 7-Kolom & Halaman Info Karakter',
    summary:
      'Pembaruan menyeluruh antarmuka halaman Daftar Karakter (7 kolom dengan scroll rapi & filter 6 orb elemen di kanan) serta tata letak Info Karakter tanpa mengubah rumus kalkulasi.',
    changes: [
      {
        category: 'UI & Lobby',
        detail:
          'Daftar Karakter kini menggunakan bingkai tinta bergaya in-game dengan 7 baris kesamping, ikon elemen/soul di kiri atas tiap kotak, serta hanya nama karakter di bawah border.',
      },
      {
        category: 'UI & Lobby',
        detail:
          'Penambahan barisan 6 tombol elemen (Azure, Crimson, Emerald, Amber, Radiance, Chaos) di kanan atas daftar dan kontainer scroll vertikal yang rapi.',
      },
      {
        category: 'Karakter & Gear',
        detail:
          'Halaman Info Karakter kini menampilkan 2 kolom slot gear (Weapon/Necklace/Gloves & Helmet/Armor/Boots), tombol Remove All / Equip All, panah kiri-kanan ganti karakter, serta kartu Potential & tombol UPGRADE + detail (i) 20 atribut.',
      },
    ],
  },
  {
    version: '1.3.3',
    dateLabel: 'Update 1.3.3 · Penamaan Gear',
    title: 'Penamaan Gear Asli Master ScobraCK (Exclusive, Series & Normal)',
    summary:
      'Menggantikan seluruh nama template gear dengan penamaan resmi in-game untuk 123 Exclusive Weapon, 14 Series Set per job & slot, serta 88 varian Normal Gear.',
    changes: [
      {
        category: 'Karakter & Gear',
        detail:
          'Penamaan asli 123 Exclusive Weapon unik per karakter (contoh: Helpless Ingot untuk Fia, Jack & Pot untuk Cordie), serta pembatasan opsi Exclusive Weapon pada 16 karakter yang memang tidak memilikinya.',
      },
      {
        category: 'Karakter & Gear',
        detail:
          'Seluruh 14 Series Gear Set kini menampilkan nama asli spesifik per Set, Slot, dan Job Warrior/Sniper/Sorcerer (seperti Metatron’s Empyrean Savior & Satan’s Midnight Ball Gown).',
      },
      {
        category: 'Engine & Data',
        detail:
          'Seluruh 88 entri Normal Gear (D–S Medali, Lv 1–180) kini memakai nama item resmi dari EquipmentMB & TextResourceEnUsMB.',
      },
    ],
  },
  {
    version: '1.3.2',
    dateLabel: 'Update 1.3.2 · The Day After',
    title: 'Perbaikan Normal Gear (S vs S Medali), Basic Info & Kunci Scroll Home',
    summary:
      'Pembaruan sistem Normal Gear S Biasa vs S Medali sesuai Master EquipmentMB ScobraCK, penguncian scroll halaman Home dengan bar navigasi bawah yang lebih ramping, serta desain ulang kartu Basic Info & Rank Player.',
    changes: [
      {
        category: 'UI & Lobby',
        detail:
          'Halaman utama (Home) kini terkunci penuh di satu layar tanpa scroll vertikal, dengan bar navigasi bawah yang lebih ramping memanjang horizontal.',
      },
      {
        category: 'Engine & Data',
        detail:
          'Pemisahan Normal Gear Rank S Biasa (QualityLv 0) dan Rank S Medali / S+ (QualityLv 1, +10% Base Stat, Additional Total & Performance Point) sesuai data Master ScobraCK.',
      },
      {
        category: 'UI & Lobby',
        detail:
          'Kartu Player Rank / Basic Info baru dilengkapi tombol pena untuk mengedit Name, Rank (1–1100), Comment / deskripsi, Player ID, Guild, Birthday, serta karakter tampilan.',
      },
    ],
  },
  {
    version: '1.3',
    dateLabel: 'Update 1.3',
    title: 'Daftar Karakter, Statistik Karakter & Modal Info Gear 6 Tab',
    summary:
      'Alur pengelolaan karakter dibagi menjadi grid Daftar Karakter, layar Statistik Karakter 2 kolom, dan dialog Info Gear khusus untuk setiap slot perlengkapan.',
    changes: [
      {
        category: 'Karakter & Gear',
        detail:
          'Halaman Characters menampilkan grid seluruh 139 karakter dengan pencarian, filter elemen/job, dan pengurutan.',
      },
      {
        category: 'Karakter & Gear',
        detail:
          'Layar Statistik Karakter memisahkan 6 slot Gear + tombol Remove All / Equip All di kiri dan Potensial, Atributes, serta tombol Upgrade bebas (termasuk Lv > 1000) di kanan.',
      },
      {
        category: 'Karakter & Gear',
        detail:
          'Modal Info Gear memiliki 6 menu: Equip, Upgrade (dibatasi otomatis <= Level Gear), Reforge (manual & Acak Reforge batas 60%), Augment, Enchance (beserta Awaken set), dan Rune.',
      },
    ],
  },
  {
    version: '1.2',
    dateLabel: 'Update 1.2',
    title: 'Modal Player Rank (1–1100), Nama User, ID & Tillie (Winter)',
    summary:
      'Penambahan konfigurasi profil pemain beserta bonus stat per Rank dan pembaruan daftar karakter.',
    changes: [
      {
        category: 'UI & Lobby',
        detail:
          'Dialog Player Rank mendukung input Nama User, Rank (1–1100), ID Pemain, penyimpanan lokal otomatis, serta pratinjau rincian bonus stat rank.',
      },
      {
        category: 'Engine & Data',
        detail:
          'Penambahan karakter Tillie (Winter) beserta parameter dasar, koefisien job, dan data senjata eksklusif.',
      },
    ],
  },
  {
    version: '1.1',
    dateLabel: 'Update 1.1',
    title: 'Kalibrasi Rumus Gear, Runes, Augment & Arcana',
    summary:
      'Penyelarasan kalkulator terhadap hasil stat in-game dengan akurasi penuh dari level awal hingga endgame.',
    changes: [
      {
        category: 'Engine & Data',
        detail:
          'Validasi hasil Total CP dan Atribut dengan kasus uji karakter LR+5 Lv 333 dan kombinasi Set Metatron / Satan / Michael.',
      },
      {
        category: 'Engine & Data',
        detail:
          'Dukungan penuh galeri Arcana, Gear Set Effect (2pc/4pc/6pc), dan pasif Unique Exclusive Weapon.',
      },
    ],
  },
];

export function formatRankNumber(rank: number): string {
  const safe = Number.isFinite(rank) ? Math.max(1, Math.floor(rank)) : 1;
  return safe < 1000 ? String(safe).padStart(3, '0') : String(safe);
}

export function formatLobbyBp(cp: number): string {
  const safe = Number.isFinite(cp) ? Math.max(0, Math.floor(cp)) : 0;
  return safe.toLocaleString('en-US');
}
