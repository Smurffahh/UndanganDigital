<div align="center">

<img src="./docs/readme/hero-javanese.svg" alt="Undangan Digital Pernikahan Adat Jawa — Fauzan & Sinta" width="100%" />

# Undangan Digital Pernikahan Adat Jawa

Situs undangan pernikahan digital bertema Jawa Maroon untuk Fauzan & Sinta. Dibangun dengan Next.js App Router, Drizzle ORM, dan Neon PostgreSQL, mencakup undangan publik bertautan tamu personal, dashboard pengelolaan multi-role, daftar tamu dengan impor CSV dan WhatsApp, serta amplop digital yang dikendalikan dari server.

<p>
  <img src="https://img.shields.io/badge/Next.js-16.4-5C0F1E?style=for-the-badge&logo=nextdotjs&logoColor=FBF7F2&labelColor=3D0814" alt="Next.js 16.4" />
  <img src="https://img.shields.io/badge/TypeScript-7.0-5C0F1E?style=for-the-badge&logo=typescript&logoColor=E6C894&labelColor=3D0814" alt="TypeScript 7.0" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4.3-5C0F1E?style=for-the-badge&logo=tailwindcss&logoColor=E6C894&labelColor=3D0814" alt="Tailwind CSS v4.3" />
  <img src="https://img.shields.io/badge/PostgreSQL-Neon-5C0F1E?style=for-the-badge&logo=postgresql&logoColor=E6C894&labelColor=3D0814" alt="Neon PostgreSQL" />
  <img src="https://img.shields.io/badge/Deploy-Vercel-5C0F1E?style=for-the-badge&logo=vercel&logoColor=E6C894&labelColor=3D0814" alt="Vercel" />
</p>

<p>
  <a href="#fitur-utama">Fitur Utama</a> &#183;
  <a href="#keamanan-dan-privasi">Keamanan &amp; Privasi</a> &#183;
  <a href="#tech-stack-dan-arsitektur">Arsitektur &amp; Tech Stack</a> &#183;
  <a href="#struktur-proyek">Struktur Proyek</a> &#183;
  <a href="#menjalankan-di-lokal">Menjalankan Lokal</a>
</p>

</div>

<img src="./docs/readme/divider-gunungan.svg" alt="" width="100%" />

## Fitur Utama

### Undangan Publik Bernuansa Jawa

- **Tiga tema tipografi**: `Klasik Jawa` (Cormorant Garamond · Plus Jakarta Sans), `Aksara Jawa & Keraton` (Aksara Jawa · Philosopher · Lora), dan `Kaligrafi Latin` (Great Vibes · Playfair Display). Dipilih dari dashboard dan dapat dipratinjau langsung sebelum disimpan.
- **Dua mode visual**: `Karakter Ilustrasi` (SVG adat) atau `Foto Asli` mempelai. Mode dikunci dari dashboard sehingga tampilan tamu konsisten.
- **Konten undangan**: hitung mundur acara, profil mempelai, kisah cinta, galeri foto, jadwal akad/resepsi/tasyakuran, peta lokasi, musik latar, serta buku tamu RSVP.
- **Mode Ketat `?kpd=`**: tautan tamu personal diverifikasi lewat Blind Index. Tanpa parameter yang sah, pengunjung hanya menerima pratinjau publik yang sudah diredaksi di server; data rekening, QRIS, alamat lengkap, dan koordinat peta tidak dikirim ke browser.

### Manajemen Acara & Akses Multi-Role

| Peran | Scope Data Tamu | Fokus Akses |
| :--- | :--- | :--- |
| **Admin / Mempelai Wanita** | `couple` | Akses penuh: seluruh pengaturan undangan, tamu, buku tamu, galeri, tema, dan akun pengguna. |
| **Mempelai Pria** | `groom` | Daftar tamu pihak pria serta pengaturan mandiri acara, lokasi, rekening, dan tasyakuran pihak pria. |
| **Orang Tua Wanita** | `bride_parent` | Daftar tamu keluarga wanita dan pengaturan alamat, rekening, serta label pengirim WhatsApp pihak wanita. |
| **Orang Tua Pria** | `groom_parent` | Daftar tamu keluarga pria dan pengaturan alamat, rekening, serta label pengirim WhatsApp pihak pria. |

- Akun Mempelai Pria memiliki modul **Acara & Lokasi Pria** untuk mengatur jadwal, tempat, tautan peta, tasyakuran, serta saklar rekening dan kado fisik secara mandiri.
- Orang Tua Wanita dan Orang Tua Pria hanya melihat data keluarga masing-masing; permintaan ke data atau endpoint di luar scope ditolak.

### Daftar Tamu, Impor CSV & WhatsApp

- Tambah tamu satuan, massal, atau melalui impor berkas `.xlsx`/`.csv` hingga 2.000 baris per batch.
- Normalisasi nomor telepon lokal ke format internasional (`62...`), penetralan formula spreadsheet saat impor, serta validasi format.
- **Deteksi duplikat lintas role**: data yang sudah terdaftar di scope lain memicu `409 DUPLICATE_CROSS_SCOPE` dan perlu konfirmasi eksplisit untuk memindahkan kepemilikan.
- **Template WhatsApp per role**: format bawaan berbeda untuk Mempelai, Orang Tua Wanita, dan Orang Tua Pria, dengan variabel seperti `{nama_tamu}`, `{link_undangan}`, dan `{pengirim}`.
- **Pelacakan pengiriman**: status dan waktu kirim WhatsApp tercatat per tamu, dilengkapi antrean pengiriman yang membuka satu tab peramban dengan jeda antar-tamu.

### Amplop Digital Fleksibel

- Saklar terpisah untuk menampilkan atau menyembunyikan rekening pihak wanita, rekening pihak pria, rekening sisi pria, kado fisik, dan QRIS.
- Data amplop hanya dirender untuk tamu terverifikasi `?kpd=`; pada mode pratinjau publik seluruh nilai sensitif dikosongkan di server.

### Dashboard Terpisah & Intuitif

- Navigasi admin dikelompokkan menjadi **Utama & Tamu** (`Ringkasan`, `Daftar Tamu`, `Buku Tamu`), **Konten Undangan** (`Data Mempelai`, `Acara & Amplop`, `Galeri & Media`), dan **Kustomisasi & Sistem** (`Tema & Tampilan`, `Pengaturan & Akses`).
- `Tema & Tampilan` menyediakan pratinjau langsung (live preview) untuk tema huruf, mode visual, dan musik latar.
- Rute `/admin` diarahkan permanen (`308`) ke `/dashboard`; halaman login berada di `/dashboard/login`.

<img src="./docs/readme/divider-gunungan.svg" alt="" width="100%" />

## Keamanan dan Privasi

| Lapisan | Implementasi |
| :--- | :--- |
| **Mode Ketat & Redaksi SSR** | Parameter `?kpd=` dicocokkan melalui Blind Index HMAC-SHA256. Pengaturan sensitif (rekening, QRIS, alamat, koordinat peta, data privat orang tua) dikosongkan di server sebelum HTML dikirim ke browser. |
| **Tiket RSVP HMAC-SHA256** | Tamu terverifikasi menerima tiket bertanda tangan HMAC-SHA256 dengan masa berlaku 24 jam. `POST /api/rsvp` tanpa tiket sah ditolak `403 Forbidden`, dengan pembatasan laju 10 permintaan/menit per IP. |
| **Enkripsi Data** | Kolom nama, nomor WhatsApp, kategori tamu, pesan RSVP, serta data rekening/alamat dienkripsi AES-256-GCM. Pencarian dan deduplikasi memakai Blind Index tanpa membuka plaintext. |
| **Validasi & Sanitasi** | Skema Zod `.strict()` menolak properti asing; input dibersihkan dari karakter kontrol; impor spreadsheet menetralkan awalan formula (`=`, `+`, `-`, `@`, tab). |
| **Proteksi SSRF Maps** | Resolver tautan Google Maps hanya menerima `https://` ke allowlist domain resmi, memblokir `localhost`, IP privat, dan alamat metadata cloud, serta membatasi pengalihan. |
| **Autentikasi & RBAC** | Sesi diverifikasi di server melalui cookie `HttpOnly`, `Secure` (produksi), dan `SameSite=Lax`. Hak akses dibatasi per role dan scope tamu; percobaan lintas scope ditolak `403`. Perubahan sandi atau penonaktifan akun menaikkan `token_version` untuk mencabut sesi aktif. |
| **Rate Limit Login** | Lima percobaan gagal per menit dikenai `429`, dengan perbandingan kredensial waktu-konstan. |
| **Database & Unggahan** | Koneksi Neon PostgreSQL disarankan memakai `sslmode=require` dengan role runtime least-privilege. Unggahan media divalidasi magic bytes, dipindai dari payload berbahaya, ekstensi berbahaya diblokir, dan ukuran dibatasi 5 MB (gambar) serta 15 MB (audio). |
| **Header HTTP & Cache** | CSP, HSTS, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, dan `Referrer-Policy` aktif; endpoint privat mengirim `Cache-Control: private, no-cache, no-store, max-age=0, must-revalidate`. |

## Tech Stack dan Arsitektur

| Layer | Teknologi | Peran |
| :--- | :--- | :--- |
| **Framework & Runtime** | Next.js 16.4.6 (App Router), React 19.3.1, TypeScript 7.0.2 | SSR halaman undangan, Route Handlers API, `proxy.ts` untuk proteksi rute dan header keamanan. |
| **UI & Desain** | Tailwind CSS v4.3.5, Radix UI, lucide-react, CVA, clsx, tailwind-merge | Token desain CSS-first, komponen aksesibel, ikon vektor. |
| **Interaksi** | `@number-flow/react`, `react-virtuoso`, `sonner`, `canvas-confetti` | Animasi hitung mundur, daftar tervirtualisasi, notifikasi, dan efek selebrasi. |
| **Database** | `@neondatabase/serverless` 1.2.1, Drizzle ORM 0.45.4, drizzle-kit 0.31.11 | Koneksi PostgreSQL serverless, skema dan query bertipe, sinkronisasi skema. |
| **Validasi & Berkas** | Zod 4.6.7, `@vercel/blob` 2.9.0, `xlsx` 0.18.5 | Validasi request, penyimpanan media/audio, impor dan ekspor spreadsheet. |
| **Deployment** | Vercel | Hosting produksi aplikasi Next.js. |

## Struktur Proyek

```text
UndanganDigital/
├── docs/readme/                 # Aset SVG animasi untuk README
├── public/                      # Aset gambar, ornamen, dan ilustrasi undangan
├── src/
│   ├── app/
│   │   ├── api/                 # Route Handlers: rsvp dan admin/* (auth, guests, media, settings, users, wishes, dll.)
│   │   ├── dashboard/           # Halaman login dan workspace dashboard
│   │   ├── admin/               # Rute lama yang dialihkan ke /dashboard
│   │   ├── page.tsx             # SSR undangan publik dan verifikasi ?kpd=
│   │   ├── layout.tsx           # Font, metadata, dan kerangka global
│   │   ├── error.tsx            # Error boundary kustom
│   │   └── not-found.tsx        # Halaman 404 kustom
│   ├── components/
│   │   ├── admin/               # Modul dashboard, tamu, media, tema, pengaturan
│   │   ├── invitation/          # Sampul, hitung mundur, profil, acara, amplop, buku tamu
│   │   └── ui/                  # Komponen dasar UI
│   ├── hooks/                   # Hook antarmuka
│   ├── lib/
│   │   ├── db/                  # Koneksi, skema Drizzle, dan store terenkripsi
│   │   └── ...                  # auth, crypto, rsvpTicket, guestTemplate, fileSecurity, scopes, dll.
│   └── proxy.ts                 # Proteksi rute /dashboard dan /api/admin serta header keamanan
├── drizzle.config.ts
├── next.config.ts
├── package.json
└── tsconfig.json
```

## Metrik Kualitas

<div align="center">
  <img src="./docs/readme/quality-metrics.svg" alt="Skor Lighthouse live: Accessibility 100, Best Practices 100, SEO 100, Agentic Browsing 100, CLS 0.00" width="100%" />
</div>

Hasil audit Lighthouse pada domain produksi mencatat skor 100 untuk Accessibility, Best Practices, SEO, dan Agentic Browsing, dengan CLS 0.00.

<img src="./docs/readme/divider-gunungan.svg" alt="" width="100%" />

## Menjalankan di Lokal

**Prasyarat**

- Node.js 20 atau lebih baru
- Database PostgreSQL/Neon (koneksi `sslmode=require`)
- Token Vercel Blob untuk fitur unggah media dan audio (opsional untuk pengembangan awal)
- Akun Vercel untuk deployment (opsional)

**Langkah**

1. Klon repositori dan pasang dependensi.

   ```bash
   git clone https://github.com/Smurffahh/UndanganDigital.git
   cd UndanganDigital
   npm install
   ```

2. Buat berkas `.env.local` di root proyek dan isi variabel berikut dengan nilai milik Anda sendiri. Seluruh berkas `.env*` tidak di-commit ke Git.

   ```env
   NEXT_PUBLIC_APP_URL="http://localhost:3000"
   DATABASE_URL="<url-postgres-pooler-neon-dengan-sslmode-require>"
   DATABASE_URL_UNPOOLED="<url-postgres-direct-neon-dengan-sslmode-require>"

   ENCRYPTION_KEY="<kunci-acak-minimal-32-karakter>"
   BLIND_INDEX_SECRET="<rahasia-blind-index-32-byte>"
   SESSION_SECRET="<rahasia-sesi-32-byte>"

   ADMIN_USERNAME="admin"
   ADMIN_PASSWORD_HASH="<hash-sha256-sandi-admin>"

   BLOB_READ_WRITE_TOKEN="<token-vercel-blob>"
   ```

   `ADMIN_PASSWORD_HASH` atau `ADMIN_PASSWORD` berfungsi sebagai akun admin cadangan; akun pengelola utama disimpan di tabel `dashboard_users`. `DATABASE_URL_UNPOOLED` dipakai drizzle-kit untuk migrasi dan otomatis jatuh ke `DATABASE_URL` jika tidak diisi.

3. Sinkronkan skema database.

   ```bash
   npx drizzle-kit push
   ```

4. Jalankan server pengembangan.

   ```bash
   npm run dev
   ```

   Undangan publik tersedia di `http://localhost:3000/`, sedangkan login dashboard di `http://localhost:3000/dashboard/login`.

**Script `package.json`**

| Script | Perintah | Kegunaan |
| :--- | :--- | :--- |
| `npm run dev` | `next dev` | Menjalankan server pengembangan. |
| `npm run build` | `next build` | Membuat build produksi. |
| `npm run start` | `next start` | Menjalankan hasil build produksi. |
| `npm run lint` | `next lint` | Menjalankan linter. |

> **Catatan produksi:** halaman undangan dinamis menggunakan `force-dynamic` dan header `private, no-store` agar data tamu tidak tersimpan di cache CDN. Gunakan role PostgreSQL least-privilege untuk `DATABASE_URL` runtime, dan simpan kredensial owner hanya pada `DATABASE_URL_UNPOOLED` untuk migrasi skema.

<div align="center">

<img src="./docs/readme/footer-javanese.svg" alt="Dibangun untuk Fauzan Ma'ruf & Sinta Maria Utami" width="100%" />

<p>Terima kasih telah berkunjung. <a href="#undangan-digital-pernikahan-adat-jawa">Kembali ke atas</a></p>

</div>
