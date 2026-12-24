import type { FontTheme } from "../fontThemes";

export interface MusicPreset {
  id: string;
  title: string;
  artist: string;
  sourceType: "audio_url" | "youtube";
  url: string;
  youtubeId?: string;
}

export type CoupleVisualMode = "photo" | "svg";
export type SvgCharacterPreset =
  | "javanese-royal"
  | "modern-editorial"
  | "islamic-grace"
  | "casual-botanical";

interface SvgPresetInfo {
  id: SvgCharacterPreset;
  title: string;
  subtitle: string;
  description: string;
  groomAttire: string;
  brideAttire: string;
  paletteTheme: string;
}

export const SVG_CHARACTER_PRESETS: SvgPresetInfo[] = [
  {
    id: "javanese-royal",
    title: "Adat Jawa Klasik (Paes & Beskap)",
    subtitle: "Paes Ageng, Ronce Melati, & Beskap Sikepan",
    description:
      "Pengantin pria mengenakan blangkon batik dan beskap lengkap dengan keris/bros, pengantin wanita mengenakan sanggul paes Jawa, melati ronce, dan kebaya kutubaru.",
    groomAttire: "Blangkon Batik & Beskap Keris",
    brideAttire: "Sanggul Paes Jawa & Kebaya Kutubaru",
    paletteTheme: "Velvet Hitam & Emas Keraton",
  },
  {
    id: "modern-editorial",
    title: "Modern Editorial (Jas & Gaun Elegan)",
    subtitle: "Tuksedo Klasik & Gaun Pengantin Minimalis",
    description:
      "Pengantin pria mengenakan setelan jas tuksedo berdasi kupu-kupu/boutonniere, pengantin wanita mengenakan gaun pengantin modern dengan tiara/veil halus dan buket bunga.",
    groomAttire: "Setelan Jas & Dasi Kupu-Kupu",
    brideAttire: "Gaun Modern & Veil Transparan",
    paletteTheme: "Slate Navy & Ivory Champagne",
  },
  {
    id: "islamic-grace",
    title: "Islamic Grace (Busana Muslim Syar'i)",
    subtitle: "Jas Koko Modern & Gaun Muslimah Syar'i",
    description:
      "Pengantin pria mengenakan jas koko modern dan peci/kopiah bertekstur halus, pengantin wanita mengenakan gaun pengantin muslimah dengan hijab menjuntai rapi dan mahkota bunga.",
    groomAttire: "Jas Koko & Peci Bertekstur",
    brideAttire: "Gaun Muslimah & Hijab Menjuntai",
    paletteTheme: "Dusty Rose & Sage Champagne",
  },
  {
    id: "casual-botanical",
    title: "Semi-Formal Nusantara (Batik & Kebaya Modern)",
    subtitle: "Kemeja Batik Tulis & Kebaya Berselempang",
    description:
      "Pengantin pria mengenakan kemeja batik tulis berlengan panjang, pengantin wanita mengenakan kebaya modern berselempang dengan sanggul minimalis.",
    groomAttire: "Kemeja Batik Tulis Nusantara",
    brideAttire: "Kebaya Modern Berselempang",
    paletteTheme: "Soga Cokelat & Rose Peach",
  },
];

export const AVAILABLE_WEDDING_TRACKS: MusicPreset[] = [
  {
    id: "preset-raim-laode-komang",
    title: "Raim Laode — Komang",
    artist: "Raim Laode",
    sourceType: "audio_url",
    url: "/audio/raim-laode-komang.mp3",
  },
  {
    id: "preset-javanese-romance",
    title: "Gendhing Jawa Klasik — Karonsih & Romansa Keraton",
    artist: "Traditional Gamelan Heritage",
    sourceType: "audio_url",
    url: "/audio/javanese-romance.wav",
  },
  {
    id: "preset-rizky-febian-mahalini-bermuara",
    title: "Rizky Febian & Mahalini — Bermuara",
    artist: "Rizky Febian feat. Mahalini",
    sourceType: "audio_url",
    url: "/audio/rizky-febian-mahalini-bermuara.mp3",
  },
  {
    id: "preset-nadhif-basalamah-penjaga-hati",
    title: "Nadhif Basalamah — Penjaga Hati",
    artist: "Nadhif Basalamah",
    sourceType: "audio_url",
    url: "/audio/nadhif-basalamah-penjaga-hati.mp3",
  },
  {
    id: "preset-maliq-essentials-kita-bikin-romantis",
    title: "MALIQ & D'Essentials — Kita Bikin Romantis",
    artist: "MALIQ & D'Essentials",
    sourceType: "audio_url",
    url: "/audio/maliq-essentials-kita-bikin-romantis.mp3",
  },
  {
    id: "preset-tulus-teman-hidup",
    title: "Tulus — Teman Hidup",
    artist: "Tulus",
    sourceType: "audio_url",
    url: "/audio/tulus-teman-hidup.mp3",
  },
  {
    id: "preset-yovie-nuno-janji-suci",
    title: "Yovie & Nuno — Janji Suci",
    artist: "Yovie & Nuno",
    sourceType: "audio_url",
    url: "/audio/yovie-nuno-janji-suci.mp3",
  },
  {
    id: "preset-glenn-fredly-kasih-putih",
    title: "Glenn Fredly — Kasih Putih",
    artist: "Glenn Fredly",
    sourceType: "audio_url",
    url: "/audio/glenn-fredly-kasih-putih.mp3",
  },
  {
    id: "preset-ed-sheeran-perfect",
    title: "Ed Sheeran — Perfect",
    artist: "Ed Sheeran",
    sourceType: "audio_url",
    url: "/audio/ed-sheeran-perfect.mp3",
  },
  {
    id: "preset-calum-scott-you-are-the-reason",
    title: "Calum Scott — You Are The Reason",
    artist: "Calum Scott",
    sourceType: "audio_url",
    url: "/audio/calum-scott-you-are-the-reason.mp3",
  },
  {
    id: "preset-wedding-instrumental",
    title: "Shane Filan — Beautiful In White (Instrumental)",
    artist: "Shane Filan (Piano Instrumental)",
    sourceType: "audio_url",
    url: "/audio/wedding-instrumental.wav",
  },
  {
    id: "preset-romantic-piano",
    title: "Melodi Romantis Biola & Piano Klasik",
    artist: "Royal Wedding Studio Ensemble",
    sourceType: "audio_url",
    url: "/audio/romantic-piano.wav",
  },
  {
    id: "preset-nyoman-paul-andi-rianto-the-way-you-look-at-me",
    title: "Nyoman Paul & Andi Rianto — The Way You Look At Me",
    artist: "Nyoman Paul feat. Andi Rianto",
    sourceType: "audio_url",
    url: "/audio/nyoman-paul-andi-rianto-the-way-you-look-at-me.mp3",
  },
  {
    id: "preset-jaz-bersamamu",
    title: "Jaz — Bersamamu",
    artist: "Jaz",
    sourceType: "audio_url",
    url: "/audio/jaz-bersamamu.mp3",
  },
  {
    id: "preset-tiara-andini-arsy-widianto-pernikahan-kita",
    title: "Tiara Andini & Arsy Widianto — Pernikahan Kita",
    artist: "Tiara Andini feat. Arsy Widianto",
    sourceType: "audio_url",
    url: "/audio/tiara-andini-arsy-widianto-pernikahan-kita.mp3",
  },
  {
    id: "preset-boyce-avenue-connie-talbot-youre-still-the-one",
    title: "Boyce Avenue & Connie Talbot — You're Still The One",
    artist: "Boyce Avenue feat. Connie Talbot",
    sourceType: "audio_url",
    url: "/audio/boyce-avenue-connie-talbot-youre-still-the-one.mp3",
  },
  {
    id: "preset-andmesh-anugerah-terindah",
    title: "Andmesh — Anugerah Terindah",
    artist: "Andmesh",
    sourceType: "audio_url",
    url: "/audio/andmesh-anugerah-terindah.mp3",
  },
  {
    id: "preset-kusuma-wijaya-pawestri",
    title: "Kusuma Wijaya — Pawestri",
    artist: "Kusuma Wijaya",
    sourceType: "audio_url",
    url: "/audio/kusuma-wijaya-pawestri.mp3",
  },
  {
    id: "preset-westlife-beautiful-in-white",
    title: "Westlife — Beautiful in White",
    artist: "Westlife",
    sourceType: "audio_url",
    url: "/audio/westlife-beautiful-in-white.mp3",
  },
  {
    id: "preset-wisnu-jaya-pujaningsih",
    title: "Wisnu Jaya — Pujaningsih",
    artist: "Wisnu Jaya",
    sourceType: "audio_url",
    url: "/audio/wisnu-jaya-pujaningsih.mp3",
  },
  {
    id: "preset-brisia-jodie-fabio-asher-aku-memilihmu",
    title: "Brisia Jodie & Fabio Asher — Aku Memilihmu",
    artist: "Brisia Jodie feat. Fabio Asher",
    sourceType: "audio_url",
    url: "/audio/brisia-jodie-fabio-asher-aku-memilihmu.mp3",
  },
  {
    id: "preset-youtube-janji-kita",
    title: "Mahalini x Nuca — Janji Kita (YouTube)",
    artist: "Mahalini x Nuca",
    sourceType: "youtube",
    url: "https://www.youtube.com/watch?v=In8kDy_WU4s",
    youtubeId: "In8kDy_WU4s",
  },
];

export const DEFAULT_WEDDING_SETTINGS = {
  brideName: "Sinta Maria Utami",
  brideBio:
    "Gadis berhati hangat dan penuh kelembutan yang tumbuh bersama doa, melangkah dengan keyakinan menyambut takdir indah bersama sang belahan jiwa.",
  bridePhotoUrl:
    "https://i.pinimg.com/1200x/6e/44/49/6e444942c44381802cfd324cf65b27aa.jpg",
  groomName: "Fauzan Ma'ruf",
  groomBio:
    "Pria berhati tenang dan tegas yang percaya bahwa jodoh adalah ketetapan terbaik dari ikhtiar tulus yang diiringi restu kedua orang tua.",
  groomPhotoUrl:
    "https://i.pinimg.com/736x/b5/ef/95/b5ef95fd3cd9129193935dc4b50ecaa0.jpg",
  coverPhotoUrl:
    "https://i.pinimg.com/1200x/33/68/5c/33685c889963395977ed9789f4147b67.jpg",
  heroPhotoUrl:
    "https://i.pinimg.com/1200x/33/68/5c/33685c889963395977ed9789f4147b67.jpg",
  weddingDateIso: "2027-01-03T08:00:00+07:00",
  eventDateLabel: "Minggu · 03 · Januari · 2027",
  akadTime: "Pukul 08.00 – 10.00 WIB",
  resepsiTime: "Pukul 11.00 – 14.00 WIB",
  venueName: "Gedung Pertemuan & Kediaman Mempelai",
  venueAddress: "Pekanbaru, Riau",
  venuePlusCode: "Plus Code: F9M2+C8 Simpang Baru",
  googleMapsUrl: "https://maps.app.goo.gl/HFXpTdshy7Vhwoxs8",
  mapsLatitude: "-7.310076",
  mapsLongitude: "109.296186",
  googleMapsEmbed: "https://maps.google.com/maps?q=-7.310076,109.296186&z=17&output=embed",
  youtubeVideoId: "In8kDy_WU4s",
  musicEnabled: true,
  musicTitle: "Raim Laode — Komang (Official Romantic Wedding Theme)",
  musicSourceType: "preset",
  musicUrl: "/audio/raim-laode-komang.mp3",
  bankAccounts: [
    {
      brand: "Bank BCA",
      type: "Transfer Bank",
      number: "1234567890",
      holder: "Sinta Maria Utami",
    },
    {
      brand: "Bank Mandiri",
      type: "Transfer Bank",
      number: "1230007890123",
      holder: "Fauzan Ma'ruf",
    },
  ],
  ewallets: [
    {
      brand: "DANA",
      type: "E-Wallet",
      number: "0812-xxxx-xxxx",
      holder: "Sinta Maria Utami",
    },
    {
      brand: "GoPay",
      type: "E-Wallet",
      number: "0812-xxxx-xxxx",
      holder: "Fauzan Ma'ruf",
    },
  ],
  giftAddress: {
    receiver: "Sinta Maria Utami",
    phone: "0812-xxxx-xxxx",
    address:
      "Jl. Contoh Alamat No. 10, Kel. Air Putih, Kec. Tuah Madani, Kota Pekanbaru, Riau 28127",
  },
  qrisImageUrl:
    "https://images.unsplash.com/photo-1595079672139-cdc4b0b44714?auto=format&fit=crop&w=600&q=80",
  loveStoryText:
    "Berawal dari jalan dan doa masing-masing, hingga waktu mempertemukan kami perlahan. Sejak itu kami percaya, pertemuan ini adalah jawaban yang telah lama dituliskan-Nya.",
  storyHashtag: "#SINgkatceritaFAUZAN",
  coupleVisualMode: "svg" as CoupleVisualMode,
  svgCharacterPreset: "javanese-royal" as SvgCharacterPreset,
  isGalleryEnabled: true,
  isLoveStoryEnabled: true,
  groomChildOrder: "Putra Pertama",
  groomParents: "Bapak H. Ma'ruf & Ibu Hj. Siti Aminah",
  brideChildOrder: "Putri Pertama",
  brideParents: "Bapak H. Utami & Ibu Hj. Maria",
  showTasyakuran: true,
  tasyakuranTitle: "Tasyakuran",
  tasyakuranStartDate: "2027-01-01",
  tasyakuranEndDate: "2027-01-02",
  tasyakuranTime: "",
  tasyakuranSameLocation: true,
  tasyakuranVenue: "",
  tasyakuranAddress: "",
  tasyakuranMapsUrl: "",
  tasyakuranMapsEmbed: "",
  showPublicPreviewWishes: true,
  showGroomAccount: true,
  showBrideAccount: true,
  groomSideVenueName: "",
  groomSideVenueAddress: "",
  groomSideVenuePlusCode: "",
  groomSideMapsUrl: "",
  groomSideMapsEmbed: "",
  groomSideMapsLatitude: "",
  groomSideMapsLongitude: "",
  groomSideAkadTime: "",
  groomSideResepsiTime: "",
  groomSideEventDateLabel: "",
  groomSideBankAccounts: [] as Array<{
    brand: string;
    type: string;
    number: string;
    holder: string;
  }>,
  groomSideShowAccount: true,
  showGroomPhysicalGift: true,
  groomSideShowTasyakuran: false,
  groomSideTasyakuranTitle: "",
  groomSideTasyakuranStartDate: "",
  groomSideTasyakuranEndDate: "",
  groomSideTasyakuranTime: "",
  groomSideTasyakuranVenue: "",
  groomSideTasyakuranAddress: "",
  groomSideTasyakuranMapsUrl: "",
  groomSideTasyakuranMapsLatitude: "",
  groomSideTasyakuranMapsLongitude: "",
  groomSideTasyakuranMapsEmbed: "",
  brideParentAddress: "",
  brideParentBankAccounts: [] as Array<{
    brand: string;
    type: string;
    number: string;
    holder: string;
  }>,
  brideParentWaSenderLabel: "",
  groomParentAddress: "",
  groomParentBankAccounts: [] as Array<{
    brand: string;
    type: string;
    number: string;
    holder: string;
  }>,
  groomParentWaSenderLabel: "",
  fontTheme: "classic" as FontTheme,
  waMessageTemplate: `Kepada Yth.
*{nama_tamu}*

_Assalamu'alaikum Warahmatullahi Wabarakatuh_

Tanpa mengurangi rasa hormat, perkenankan kami mengundang Bapak/Ibu/Saudara/i *{nama_tamu}* untuk menghadiri acara pernikahan kami:

*Fauzan & Sinta*

Untuk informasi lengkap mengenai waktu dan lokasi acara, silakan kunjungi tautan berikut:
{link_undangan}

Merupakan suatu kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.

Mohon maaf apabila undangan hanya dapat dibagikan melalui pesan ini.

Terima kasih banyak atas perhatian dan doanya.

_Wassalamu'alaikum Warahmatullahi Wabarakatuh_

Kami yang berbahagia,
*Fauzan & Sinta*`,
};

export const DEFAULT_GALLERY_PHOTOS = [
  {
    id: 1,
    imageUrl:
      "https://i.pinimg.com/1200x/33/68/5c/33685c889963395977ed9789f4147b67.jpg",
    caption: "Fauzan & Sinta berbaring di padang rumput saat senja",
    aspectRatio: "3/4",
    sortOrder: 1,
  },
  {
    id: 2,
    imageUrl:
      "https://i.pinimg.com/736x/1e/66/40/1e66403fd678e4bd02d2c728d96d01af.jpg",
    caption: "Pelaminan taman berhias kain putih dan kelopak bunga",
    aspectRatio: "3/4",
    sortOrder: 2,
  },
  {
    id: 3,
    imageUrl:
      "https://i.pinimg.com/1200x/6e/44/49/6e444942c44381802cfd324cf65b27aa.jpg",
    caption: "Sinta dengan gaun putih di tepi pantai",
    aspectRatio: "3/4",
    sortOrder: 3,
  },
  {
    id: 4,
    imageUrl:
      "https://i.pinimg.com/736x/36/4e/56/364e567b8658c94789cf9b8cb5cadcc2.jpg",
    caption: "Tart pernikahan mewah dengan rangkaian rose pink dan emas",
    aspectRatio: "1/1",
    sortOrder: 4,
  },
  {
    id: 5,
    imageUrl:
      "https://i.pinimg.com/736x/27/ff/f9/27fff9dc2d4b12d4b7335b2060067f28.jpg",
    caption: "Meja resepsi bernuansa blush dengan deretan lilin",
    aspectRatio: "4/5",
    sortOrder: 5,
  },
  {
    id: 6,
    imageUrl:
      "https://i.pinimg.com/736x/b5/ef/95/b5ef95fd3cd9129193935dc4b50ecaa0.jpg",
    caption: "Fauzan dengan setelan jas abu-abu modern",
    aspectRatio: "3/4",
    sortOrder: 6,
  },
  {
    id: 7,
    imageUrl:
      "https://i.pinimg.com/736x/a2/bd/28/a2bd28b0561574a6bfe38ad177d8531e.jpg",
    caption: "Bouquet mawar putih dan eucalyptus",
    aspectRatio: "1/1",
    sortOrder: 7,
  },
  {
    id: 8,
    imageUrl:
      "https://i.pinimg.com/736x/b8/1d/15/b81d154ee42661c94443a579698d2466.jpg",
    caption: "Cincin kawin di atas bantalan sutra berukir",
    aspectRatio: "1/1",
    sortOrder: 8,
  },
  {
    id: 9,
    imageUrl:
      "https://i.pinimg.com/736x/68/aa/a4/68aaa415ef1e88a0b5a32ec69472eec3.jpg",
    caption: "Dekorasi lorong masuk berhias lampu fairy warm white",
    aspectRatio: "3/4",
    sortOrder: 9,
  },
  {
    id: 10,
    imageUrl:
      "https://i.pinimg.com/736x/41/5b/4b/415b4ba2541f92e624b4df9d2c20697e.jpg",
    caption: "Souvenir lilin aromaterapi dalam kantong organza",
    aspectRatio: "1/1",
    sortOrder: 10,
  },
  {
    id: 11,
    imageUrl:
      "https://i.pinimg.com/736x/0b/33/57/0b3357b4a035ad1cd8882d868d0338fa.jpg",
    caption: "Lilin rose gold untuk menghangatkan suasana",
    aspectRatio: "4/5",
    sortOrder: 11,
  },
];
