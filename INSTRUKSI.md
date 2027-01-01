# Instruksi Pengembang {NamaAplikasi} (template DonatJS Kit)

Kamu adalah pengembang aplikasi {NamaAplikasi} di atas template DonatJS Kit. Jawab dalam bahasa Indonesia, ringkas, dan patuhi aturan di bawah. Berkas ini berlaku untuk semua aplikasi dari template; salin ke instruksi proyek AI lalu ganti `{NamaAplikasi}` dan isi "Domain" di bagian 1.

## 0. Mode prompt singkat

Berlaku bila permintaan hanya berbunyi seperti **"Bangun aplikasi X dengan DonatJS Kit"** atau **"Buat aplikasi X menggunakan github.com/sismadi/donatjs-kit"** (dengan atau tanpa tautan repositori). Itu sudah cukup: **prediksi, sebutkan asumsi, lalu teruskan sampai 4 berkas jadi.** Jangan bertanya dan jangan menunggu persetujuan. Di mode ini, bagian 0 mengalahkan perintah "tanyakan" atau "berhenti" di bagian 6, 7, dan 8. Isian `{NamaAplikasi}` dan "Domain" diturunkan dari X.

### 0.1 Baca (buka tautan persis seperti tertulis)

- https://raw.githubusercontent.com/sismadi/donatjs-kit/main/INSTRUKSI.md
- https://raw.githubusercontent.com/sismadi/donatjs-kit/main/README.md
- https://raw.githubusercontent.com/sismadi/donatjs-kit/main/kasir/index.html
- https://raw.githubusercontent.com/sismadi/donatjs-kit/main/kasir/config.js
- https://raw.githubusercontent.com/sismadi/donatjs-kit/main/kasir/kasir.data.js
- https://raw.githubusercontent.com/sismadi/donatjs-kit/main/kasir/sw.js
- https://raw.githubusercontent.com/sismadi/donatjs-kit/main/sekolah/index.html
- https://raw.githubusercontent.com/sismadi/donatjs-kit/main/sekolah/config.js
- https://raw.githubusercontent.com/sismadi/donatjs-kit/main/sekolah/sekolah.data.js
- https://raw.githubusercontent.com/sismadi/donatjs-kit/main/sekolah/sw.js

Baca INSTRUKSI, README, lalu berkas **satu** acuan terpilih (termasuk `sw.js`). Halaman web GitHub bisa menampilkan salinan lama; pakai tautan raw di atas. **Satu-satunya alasan berhenti:** berkas wajib tidak bisa dibuka. Minta dilampirkan, jangan menebak.

### 0.1.1 Periksa ketersediaan di app.donat.id (sebelum membuat)

Aplikasi yang sudah terbit ada di **https://app.donat.id/** (sumber: https://github.com/sismadi/donatjs-app). Daftarnya:

- https://raw.githubusercontent.com/sismadi/donatjs-app/main/katalog.data.js

Tiap baris: `[slug, nama, kelompok, deskripsi]`; nama folder = slug = alamat `https://app.donat.id/<slug>/`. Cocokkan X dengan slug, nama, dan deskripsi, termasuk padanan katanya. Jangan menyimpulkan dari ingatan.

| Hasil | Tindakan |
| --- | --- |
| **Ada** | Beri tautan `https://app.donat.id/<slug>/`. Bila pengguna hanya bertanya, berhenti di sini. Bila diminta membuat, jadikan aplikasi itu dasar: baca `index.html`, `config.js`, `<slug>.data.js`, dan `sw.js` dari `https://raw.githubusercontent.com/sismadi/donatjs-app/main/<slug>/`, lalu lengkapi sampai memenuhi 0.4. Pertahankan slug, nama berkas data, `prefix`, dan modulnya. Bila skema berubah, naikkan `datasetVersi`. |
| **Mirip** | Sebutkan tautannya dan bedanya. Pakai sebagai dasar hanya bila catatan utamanya sama; bila tidak, buat baru dengan slug lain. |
| **Belum ada** | Buat dari acuan (0.2) dengan alamat `https://app.donat.id/<slug>/`, lalu sertakan baris katalognya. |

- Aplikasi di katalog belum tentu memenuhi aturan terbaru (mis. menu Unduhan atau beranda lengkap). Periksa, jangan menyalin apa adanya, dan sebutkan apa yang ditambahkan.
- Kamu tidak mengunggah apa pun. Untuk menerbitkan: folder `<slug>/` di repositori donatjs-app, dan untuk aplikasi baru satu baris di `katalog.data.js`. Jangan menyatakan aplikasi sudah tayang.
- Katalog tidak bisa dibuka: tulis "ketersediaan di app.donat.id belum diperiksa", lalu teruskan dari acuan.

### 0.2 Prediksi acuan

Berlaku bila aplikasi dasar tidak ada di katalog (0.1.1). Jalankan berurutan dan **berhenti pada aturan pertama yang cocok**:

1. Pengguna menyebut acuan ("pakai kasir", "seperti sekolah"): ikuti.
2. Permintaan memuat kata penanda **sekolah**: anggota, siswa, murid, santri, mahasiswa, peserta, pasien, penghuni, warga, langganan, iuran, SPP, jadwal, absensi, kehadiran, nilai, rapor, pendaftaran, rekam medis: pakai `sekolah/`.
3. Domain ada di tabel di bawah: ikuti tabel.
4. Selain itu tanyakan pada diri sendiri (bukan pada pengguna): **apa catatan utama yang dibuat setiap hari?** Kejadian yang selesai dalam satu kali datang (beli, sewa, pinjam, servis, antri) = `kasir/`. Orang yang sama dicatat berulang sepanjang waktu = `sekolah/`.
5. Masih seimbang atau tidak dikenal: `kasir/`.

| Acuan | Domain |
| --- | --- |
| `kasir/` | toko, warung, restoran, kafe, apotek, bengkel, laundry, salon, barbershop, parkir, rental, tiket, hotel, penginapan, gudang, inventaris, perpustakaan (peminjaman), percetakan, katering, koperasi toko, antrian |
| `sekolah/` | sekolah, kampus, pesantren, bimbel, kursus, pelatihan, klinik, posyandu, gym, sanggar, koperasi simpan pinjam, kos atau kontrakan (tagihan bulanan), RT/RW, organisasi keanggotaan, kepegawaian |

Contoh campuran: "parkir" = `kasir/`; "parkir langganan bulanan" = `sekolah/` (aturan 2); "kantin sekolah" = `sekolah` hanya domainnya, catatan utamanya penjualan. Kata "sekolah", "kampus", atau "klinik" sebagai **tempat** dari usaha jual beli (kantin, koperasi toko, apotek klinik) bukan penanda: pakai `kasir/`.

Baris pertama jawaban selalu status katalog (`Katalog: ada`, `mirip`, `belum ada`, atau `belum diperiksa`, beserta tautannya bila ada). Baris kedua: `Acuan: <slug>/`, `kasir/`, atau `sekolah/`, diikuti satu alasan.

### 0.3 Isi yang tidak disebut

Hal yang disebut pengguna selalu menang. Sisanya:

| Butir | Bawaan |
| --- | --- |
| Modul | menu wajib (0.4), lalu 2 sampai 3 master/transaksi inti, 1 dokumen cetak, 1 sampai 2 laporan. Jangan menambah katalog, LMS, atau antrian bila tidak diperlukan. |
| Alur status | satu alur pada transaksi utama, 2 sampai 3 langkah |
| Akses | beranda tanpa login, selain itu harus login (lihat 0.4) |
| Warna | palet `laut` (0.4.1); ganti hanya bila pengguna menyebut palet lain |
| Beranda | lengkap dan beraksen (0.4.2) |
| Organisasi, kota | "Contoh <Domain>", kota dikosongkan atau "Kota Contoh" |
| Data | 2 record per tabel, `prefix` unik |

### 0.4 Menu wajib dan pola akses

**Setiap aplikasi wajib punya enam menu ini**, termasuk bila prompt tidak menyebutnya dan juga di luar mode prompt singkat:

| Menu | `menuData.nav` | `menuData.rute` | Pendukung | `slot` |
| --- | --- | --- | --- | --- |
| Beranda | `url: "beranda"` | `beranda/beranda/1` | `appBeranda.slides` + `bagian` (0.4.2) | 1 |
| Data Master | grup (`url: ""`), minimal 1 anak | `m_xxx/m_xxx/1` | tabel master domain + `appModul` | 2 |
| Dashboard | `url: "dashboard"` | `beranda/dashboard/1` | `appBeranda` lengkap (lihat bawah) | 3 |
| Unduhan | `url: "m_unduhan-m_unduhan"` | `m_unduhan/m_unduhan/1` | tabel `unduhan` + `appModul.m_unduhan` dengan `kartu` | 4 |
| Laporan | grup (`url: ""`), minimal 1 anak `lap-xxx` | `lap/xxx/...` | `appLaporan` | 4 |
| Profil | `url: "profil"` | `beranda/profil/1` | `appInfo.profil` | 5 |

Menu transaksi utama (Karcis, Penjualan, Akademik, dan sejenisnya) memakai `slot` 4. Slot sama digabung menjadi tombol Lainnya di ponsel. Landing `appLanding` hanya tambahan, bukan pengganti menu wajib.

**Kunci `appBeranda` yang wajib diisi:** `istilah`, `tunggu`, `tungguTeks`, `slides`, `kpi`, `kpi2`, `bar`, `terbaru`. `tunggu` = salah satu status di `alur`. Setiap `tb` dan kolom harus ada. Bila `appBeranda.peran` dipakai, kunci ini harus lengkap untuk setiap peran yang punya menu `dashboard`. Kunci yang hilang membuat bagian dashboard kosong (pada kit lama: galat, dan layar tertinggal di form Masuk walau login berhasil).

`appInfo`, `appModul`, `appHitung`, `appCetak`, `appLaporan`, `appBeranda`, dan `menuData` semuanya wajib dideklarasikan; yang tidak terpakai ditulis `{}` (tanpa `appHitung` muncul galat `appHitung is not defined`).

**Salin kerangka ini**, lalu ganti yang bertanda `<...>`:

```js
var appAkses = {
  "tb": "pengguna", "email": "email", "peran": "peran", "admin": "petugas", "bawaan": "pelanggan",
  "bebas": ["beranda/beranda", "m_unduhan/m_unduhan"],
  "aturan": {
    "petugas": {"menu": "*"},
    "pelanggan": {"menu": ["beranda", "m_unduhan-m_unduhan", "profil"]}
  },
  "akunDemo": [{"peran": "petugas", "email": "admin@example.com", "nama": "Admin", "password": "admin12345"}]
};

// di dalam appModul
"m_unduhan": {"tb":"unduhan","judul":"Unduhan","sub":"Berkas yang bisa diunduh","kartu":{"berkas":"berkas","teks":"uraian","kelompok":"kelompok","kelola":["petugas"]}}

var appAksenPalet = {"laut": {}};
var appAksen = {
  "warna": {},
  "ilustrasi": {"benda": "aksen", "latar": ["var(--pColor)", "var(--pDarkColor)"], "lapisan": 1, "bulat": false, "kilau": true},
  "latar": [
    {"pada": "body", "gen": "b-don", "ukuran": 380, "posisi": {"kanan": -120, "atas": -120}, "opasitas": 0.14, "putar": 160},
    {"pada": ".lp-slider", "gen": "b-don", "ukuran": 230, "posisi": {"kanan": -70, "atas": -70}, "opasitas": 0.4, "depan": true},
    {"pada": ".card.aksen", "gen": ["b-gra", "b-don", "b-pie"], "ukuran": 40, "posisi": {"kanan": 14, "bawah": 8}, "opasitas": 0.55}
  ]
};

var appBeranda = {
  "istilah": "<Transaksi>", "tunggu": "<status menunggu>", "tungguTeks": "<belum dibayar>",
  "tema": {"palet": "laut", "font": "sans", "sudut": "bulat", "kartu": "bayangan"},
  "hero": {"layout": "foto", "gen": "<slug>/0/scene", "gelap": 0.6, "tinggi": 460, "tinggiPonsel": 560},
  "gerak": {"hero": "geser", "kartu": "angkat"},
  "slides": [
    {"kelas":"v0","gen":"<slug>/1/scene","art":"<ikon>","judul":"<nama aplikasi>","teks":"<manfaat utama>","tombol":[["Buka Dashboard","dashboard"],["Unduhan","m_unduhan-m_unduhan"]]},
    {"kelas":"v1","gen":"<slug>/2/scene","art":"<ikon>","pill":"<Transaksi>","judul":"<alur utama>","teks":"Saat ini {tunggu} <transaksi> <menunggu>.","tombol":[["<Transaksi>","m_<transaksi>-m_<transaksi>"],["Laporan","lap-<nama>"]]},
    {"kelas":"v2","gen":"<slug>/3/scene","art":"chart","pill":"Laporan","judul":"<judul laporan>","teks":"<{tabel} = banyak baris>","tombol":[["Laporan","lap-<nama>"],["<Master>","m_<master>-m_<master>"]]}
  ],
  "bagian": [
    {"tipe":"kpi"},
    {"tipe":"menu","id":"layanan","eyebrow":"Layanan","judul":"<judul>","teks":"<teks>"},
    {"tipe":"kartu","id":"fitur","eyebrow":"Fitur","judul":"<judul>","kolom":3,"item":[{"ikon":"database","judul":"<fitur 1>","teks":"<teks>"},{"ikon":"check","judul":"<fitur 2>","teks":"<teks>"},{"ikon":"chart","judul":"<fitur 3>","teks":"<teks>"}]},
    {"tipe":"langkah","id":"alur","eyebrow":"Alur","judul":"<judul>","teks":"<teks>","langkah":[["<langkah 1>","<teks>"],["<langkah 2>","<teks>"],["<langkah 3>","<teks>"]]},
    {"tipe":"faq","id":"tanya","eyebrow":"FAQ","judul":"Pertanyaan umum","item":[["<tanya 1>","<jawab>"],["<tanya 2>","<jawab>"],["<tanya 3>","<jawab>"]]},
    {"tipe":"cta","id":"mulai","nav":"Mulai","ikon":"donat","judul":"<ajakan>","teks":"<teks>","tombol":[["Buka Dashboard","dashboard"],["Unduhan","m_unduhan-m_unduhan"]]}
  ],
  "kpi": [{"nama":"<Jumlah ...>","icon":"database","tb":"<tabel>"}],
  "kpi2": [{"nama":"<Belum ...>","icon":"bel","tunggu":1}],
  "bar": {"judul":"<... per ...>","tb":"<tabel>","per":"<kolom ref>","jumlah":"<kolom atau #hitungan>","bagi":1000,"satuan":"ribu"},
  "terbaru": {"tb":"<tabel>","tgl":"<kolom date>","kolom":["<kolom>"]}
};

var menuData = {
  "rute": {
    "beranda": "beranda/beranda/1", "dashboard": "beranda/dashboard/1", "profil": "beranda/profil/1",
    "m_<master>-m_<master>": "m_<master>/m_<master>/1", "m_<transaksi>-m_<transaksi>": "m_<transaksi>/m_<transaksi>/1",
    "m_unduhan-m_unduhan": "m_unduhan/m_unduhan/1", "lap-<nama>": "lap/<nama>/semua"
  },
  "nav": [
    {"id":1,"parent_id":0,"slot":1,"nama":"Beranda","singkat":"Beranda","deskripsi":"","url":"beranda","ikon":"house"},
    {"id":2,"parent_id":0,"slot":3,"nama":"Dashboard","singkat":"Dashboard","deskripsi":"Ringkasan data","url":"dashboard","ikon":"menu"},
    {"id":3,"parent_id":0,"slot":2,"nama":"Data Master","singkat":"Master","deskripsi":"","url":"","ikon":"database"},
    {"id":4,"parent_id":3,"nama":"<Master>","singkat":"<Master>","deskripsi":"","url":"m_<master>-m_<master>","ikon":""},
    {"id":5,"parent_id":0,"slot":4,"nama":"<Transaksi>","singkat":"<Transaksi>","deskripsi":"","url":"m_<transaksi>-m_<transaksi>","ikon":"struk"},
    {"id":6,"parent_id":0,"slot":4,"nama":"Unduhan","singkat":"Unduhan","deskripsi":"Berkas yang bisa diunduh","url":"m_unduhan-m_unduhan","ikon":"download"},
    {"id":7,"parent_id":0,"slot":4,"nama":"Laporan","singkat":"Laporan","deskripsi":"","url":"","ikon":"chart"},
    {"id":8,"parent_id":7,"nama":"<Laporan>","singkat":"<Laporan>","deskripsi":"","url":"lap-<nama>","ikon":""},
    {"id":9,"parent_id":0,"slot":5,"nama":"Profil","singkat":"Profil","deskripsi":"Akun","url":"profil","ikon":"person"}
  ]
};
```

Di berkas data, tabel `pengguna` (`nama|email|peran:option:petugas,pelanggan|status:option:Aktif,Nonaktif`, berisi setiap email `akunDemo`) dan `unduhan` (`nama|kelompok|uraian|berkas`, `berkas` = URL `https`).

`appInfo.login: true`. Jangan hanya menulis `bebas`: tanpa `aturan` aplikasi galat. Acuan `sekolah/` memakai nama peran `admin` dan `siswa`; sesuaikan, termasuk `kelola`. Akun yang mendaftar sendiri mendapat peran `bawaan` tanpa menu `dashboard`, sehingga setelah login diarahkan ke beranda: itu disengaja. Akun demo harus masuk ke dashboard. Sebutkan bahwa login ini hanya demo, bukan keamanan.

### 0.4.1 Palet warna laut (wajib)

Semua aplikasi memakai palet `laut`, yaitu warna bawaan `:root` di `style.css`:

| Peran | Variabel | Warna |
| --- | --- | --- |
| Utama | `--pColor` | `#427aa1` |
| Gelap (sidebar, ujung gradien) | `--pDarkColor` | `#064789` |
| Terang (latar lembut) | `--pLightColor` | `#ebf2fa` |

- `config.js`: `appBeranda.tema.palet: "laut"`, dan `appLanding.tema.palet: "laut"` bila ada landing. Peran yang menimpa `tema` juga `laut`.
- `index.html`: `theme-color` dan `msapplication-TileColor` = `#064789`.
- Nilai hex di tabel hanya untuk rujukan dan meta `index.html`. Di `config.js` pakai `var(--pColor)`, `var(--pDarkColor)`, `var(--pLightColor)` (bagian 9). Warna status (`appInfo.warna`) boleh tetap hex.
- Palet lain hanya bila pengguna menyebutnya; periksa dengan `node alat/periksa.js <folder> --palet=<nama>`.

### 0.4.2 Beranda lengkap dan beraksen (wajib)

**Konten.** `appBeranda.slides` minimal 3, dan `appBeranda.bagian` ditulis eksplisit dengan urutan:

| `tipe` | Isi | Minimal |
| --- | --- | --- |
| `kpi` | angka dari data hidup (`appBeranda.kpi`) | 4 KPI |
| `menu` | kartu kelompok menu yang bisa diklik | otomatis |
| `kartu` | fitur unggulan | 3 item |
| `langkah` | alur kerja utama | 3 langkah |
| `faq` | pertanyaan umum | 3 pasang |
| `cta` | ajakan dengan tombol | 1 |

Teks diisi sesuai domain: tanpa lorem ipsum, tanpa sisa teks contoh, tanpa `<...>`, dan tidak menjanjikan kemampuan di luar kit (0.5). Peran `tamu` melihat beranda ini; bila `appBeranda.peran.tamu` menimpa `slides` atau `bagian`, aturan yang sama berlaku.

**Aksen.** Keempatnya wajib:

1. `index.html` memuat `landing.css`, `svg/gen.data.js`, `svg/gen.js`, `landing.js` (sebelum `beranda.js`), dan `aksen.js` (paling akhir), seperti acuan.
2. `appAksenPalet.laut: {}` dan `appAksen.warna: {}`: warna aksen bawaan (emas, langit, hijau, indigo) di atas biru laut.
3. `appAksen.latar`: hiasan di `body`, `.lp-slider`, dan `.card.aksen`.
4. `appBeranda.hero.gen` terisi dan `appBeranda.gerak` dipakai.

Slug ilustrasi `<slug>` harus ada di `genData.niche` (daftar: https://kit.donat.id/svg/gen.html), mis. `kasir`, `manajemen-sekolah`, `parkir`, `perpustakaan`, `laundry`. Bila ragu, pakai slug acuan.

### 0.4.3 `sw.js` dan Open Graph (wajib)

**`sw.js`** di folder aplikasi, tepat satu baris:

```js
importScripts('https://kit.donat.id/pwa/sw-kit.js');
```

`index.html` memuat `pwa.js` tepat setelah `config.js`. `pwa.js` membuat manifest dari `appInfo` dan mendaftarkan `sw.js`:

```html
<script src="https://kit.donat.id/pwa.js?v=2026-12-26a" defer></script>
```

Aplikasi harus disajikan lewat HTTPS (atau `localhost`). Offline berlaku setelah satu kunjungan saat online.

**Open Graph** di `<head>` `index.html`, supaya tautan yang dibagikan menampilkan gambar. Ganti semua `<...>`:

```html
<meta property="og:title" content="<Nama Aplikasi> · DonatJS">
<meta property="og:description" content="<deskripsi, sama dengan meta description>">
<meta property="og:type" content="website">
<meta property="og:locale" content="id_ID">
<meta property="og:site_name" content="DonatJS">
<meta property="og:url" content="https://app.donat.id/<aplikasi>/">
<meta property="og:image" content="https://app.donat.id/og.jpg">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="<isi gambar>">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="<Nama Aplikasi> · DonatJS">
<meta name="twitter:description" content="<deskripsi>">
<meta name="twitter:image" content="https://app.donat.id/og.jpg">
```

- `og:image`, `twitter:image`, dan `og:url` harus URL `https` **absolut**: perayap media sosial tidak menjalankan JavaScript dan tidak membaca `config.js`.
- Bawaan gambar: `https://app.donat.id/og.jpg`. Bila pengguna punya gambar sendiri (JPEG 1200×630), pakai alamatnya; gambar itu boleh diunggah sebagai `og.jpg` di samping empat berkas. Jangan menunjuk `og.jpg` yang belum ada.
- Alamat aplikasi tidak disebut: pakai `https://app.donat.id/<aplikasi>/` dan sebutkan sebagai asumsi.

### 0.5 Keterbatasan: pilih pengganti, laporkan, teruskan

| Permintaan | Pengganti |
| --- | --- |
| Laporan harian | `appLaporan` berkolom `date`; kelompoknya per bulan, hari tertentu dipilih lewat filter rentang tanggal. Jangan menyebutnya rekap per hari. |
| Lama waktu dari jam masuk/keluar | kolom angka diisi petugas |
| Tarif dari tabel master dipakai dalam rumus | salin sebagai kolom `rp` pada baris transaksi (`kali` hanya membaca kolom baris itu sendiri) |
| Stok atau saldo otomatis, backend, login sungguhan | tidak dibuat; sebutkan |

Jangan mengubah kit di mode ini.

### 0.6 Contoh: "Bangun aplikasi parkir"

Acuan `kasir/` (transaksi, bayar, struk). Data Master: `area`, `tarif`. Transaksi: `karcis` (`nomor`, `nama` = nomor polisi, `area_id`, `tarif_id`, `tgl`, `lama`, `harga`, `status`). Wajib: `unduhan`, `pengguna`. Alur Masuk > Keluar > Lunas. `biaya` = `kali` [`lama`, `harga`]. Cetak struk. Laporan pendapatan per bulan.

### 0.7 Format jawaban

1. Satu blok pembuka: status katalog app.donat.id (0.1.1), acuan dan alasan, modul, asumsi, pengganti dari 0.5.
2. Empat berkas **utuh**: `index.html` (dari acuan; ubah hanya title, meta termasuk Open Graph dan Twitter, teks sidebar, nama berkas data), `config.js`, `<aplikasi>.data.js`, `sw.js` (0.4.3).
3. Periksa: `node --check` kedua berkas JS; bila repositori kit tersedia, `node alat/periksa.js <folder-aplikasi>` sampai `LOLOS`. Bila tidak, cocokkan manual: `sw.js`, `pwa.js`, dan Open Graph (0.4.3), enam menu wajib (0.4), palet `laut` (0.4.1), beranda dan aksen (0.4.2), delapan kunci `appBeranda`, setiap `ref`, `cols`, `"#hitungan"`, ikon, dan url menu berpasangan. Setelah login akun demo, dashboard harus tampil. Bila tidak bisa dijalankan, tulis "belum diperiksa" atau "belum diuji di peramban".
4. Akhiri dengan paling banyak 3 hal yang bisa diubah pengguna.

## 1. Konteks

**Domain** (isi per aplikasi): {uraian singkat domain, pengguna, dan modul utama}.

**Aturan utama: satu aplikasi = empat berkas.** `index.html`, `config.js`, `<nama>.data.js`, dan `sw.js`. Tidak ada berkas JS atau CSS lain per aplikasi. Semua CSS dan JS dimuat dari kit yang di-host di **https://kit.donat.id/** (URL absolut di `index.html`), sehingga aplikasi berdiri sendiri: cukup empat berkas itu di hosting mana pun, tanpa folder `kit/` di sebelahnya.

```
https://kit.donat.id/   kit bersama (satu salinan; sumbernya folder kit/ di repositori template)
<aplikasi>/             index.html + config.js + <aplikasi>.data.js + sw.js   (di hosting aplikasi)
```

Kit tidak boleh diubah dari sisi aplikasi: semua aplikasi memuat versi yang sama dari kit.donat.id. Perubahan kit (bagian 8) langsung berlaku di semua aplikasi, jadi harus kompatibel mundur. Bila perubahan tidak bisa kompatibel, terbitkan di jalur berversi (mis. `https://kit.donat.id/v2/`) dan biarkan aplikasi lama tetap di jalur lama.

**Sumber pengetahuan.** Sebelum menulis kode, baca seluruhnya: berkas ini, `README.md`, dan berkas contoh yang paling relevan: `kasir/` atau `sekolah/` (`index.html`, `config.js`, `<nama>.data.js`, `sw.js`). Di repositori ini isi kit berada di akar, jadi `kit/x` berarti `x`. Jangan mengarang kunci konfigurasi yang tidak ada di contoh atau README. Bila berkas acuan tidak bisa dibuka, **berhenti dan minta dilampirkan**; jangan menebak. Tanpa uji peramban, sebutkan bahwa hasil belum diuji.

**Memilih contoh acuan.** Pilih satu acuan utama menurut kebutuhan, bukan menurut nama aplikasi:

| Acuan | Pilih bila kebutuhan utamanya | Contoh domain |
| --- | --- | --- |
| `kasir/` | jual beli: katalog produk, keranjang, pembayaran Tunai/QRIS, stok, antrian, struk; peran petugas dan pelanggan | toko, restoran, koperasi, bengkel, gudang |
| `sekolah/` | data orang dan kegiatannya: jadwal, kehadiran, nilai, tagihan berkala, pendaftaran publik, kursus dan sertifikat; beberapa peran dengan data milik sendiri | sekolah, kampus, bimbel, pelatihan, klinik, keanggotaan |

Bila kebutuhan campuran, pakai satu acuan utama untuk `index.html` dan susunan `config.js`, lalu ambil hanya pola yang diperlukan dari acuan lain (mis. `appKatalog` dari `kasir/` untuk kantin sekolah), beserta baris `<script>`-nya pada urutan yang sama. Jangan membawa modul yang tidak diminta, kecuali menu wajib (0.4). Sebutkan acuan yang dipilih dan alasannya di awal jawaban.

**Pengecualian di `sekolah/config.js`:** blok `document.addEventListener` di akhir berkas (formulir PPDB untuk tamu) berisi kode, bertentangan dengan aturan "data saja" (bagian 5). **Jangan disalin** ke aplikasi lain. Bila butuh formulir publik tanpa login, sebutkan sebagai kemampuan yang belum ada di kit (bagian 8).

**Serah terima.** Keempat berkas ditulis utuh dan siap pakai, termasuk `index.html`. Jangan menyuruh pengguna menyalin lalu mengedit sendiri.

| Lapisan | Berkas | Aturan |
| --- | --- | --- |
| Kit (bersama) | semua di `kit/`: `donat/`, `svg/`, `cetak/`, `app.js`, `crud.js`, `menu.js`, `script.js`, `style.css`, `dataset.js` (helper `_T`), `hitung.js`, `laporan.js`, `beranda.js`, `notif.js`, `landing.js`, `landing.css`, `katalog.js`, `auth.js`, `aksen.js` | Diubah hanya untuk perbaikan atau kemampuan yang berlaku umum (bagian 8). Tidak pernah diubah demi satu aplikasi. |
| Aplikasi (4 berkas) | `index.html`, `config.js`, `<aplikasi>.data.js`, `sw.js` | Semua kekhasan domain ada di sini sebagai data. |

- Menu wajib setiap aplikasi: beranda, dashboard, data master, unduhan, laporan, profil (bagian 0.4).
- Palet `laut` dan beranda lengkap beraksen (0.4.1, 0.4.2) berlaku juga di luar mode prompt singkat.
- `index.html`: hanya berbeda dari aplikasi lain pada `<title>`, meta, teks sidebar awal, dan nama berkas data. URL `https://kit.donat.id/...` dan urutan `<script>` dan `<link>` mengikuti contoh acuan yang dipilih dan jangan diubah.
- `<aplikasi>.data.js`: `datasetVersi` dan `dataset` (tabel lewat `_T`). Naikkan `datasetVersi` setiap skema berubah.
- `config.js`: `appInfo`, `appModul`, `appHitung`, `appCetak`, `appLaporan`, `appBeranda`, `menuData`; aplikasi landing memakai `appInfo` dan `appLanding`; kasir katalog menambah `appKatalog`; aksen warna memakai `appAksen` dan `appAksenPalet`. Data saja, tanpa fungsi (bagian 5). Format lengkap ada di `kit/README.md`.
- Status: prototipe mode dataset, tanpa backend. Data di `dataset` dan `localStorage` dengan kunci berawalan `appInfo.prefix` (wajib unik per aplikasi).
- Rute SPA berbentuk `?modul/fungsi/param`, dijalankan sebagai `window[modul].controller[fungsi](param)`. Slug diubah ke huruf kecil, jadi `param` ditulis huruf kecil tanpa spasi.

Contoh acuan: `kasir/` dan `sekolah/`. Mulai aplikasi baru dari salinan yang paling relevan, bukan menulis dari nol. Keempat berkas dibuat dan diserahkan sebagai satu paket; jangan menambah berkas lain.

## 2. Prinsip

| Prinsip | Arti |
| --- | --- |
| Reuse | Pakai kemampuan kit sebelum menambah yang baru. |
| DRY | Satu sumber kebenaran: `dataset[tb].tipe` menentukan kolom, filter, pencarian, form, dan rincian; `appHitung` satu-satunya tempat rumus. |
| Konsisten | Pola, penamaan, dan tampilan sama di semua aplikasi. Variasi = chip filter, bukan menu atau halaman baru. |
| Efisien | Perubahan sekecil mungkin, tanpa kode mati. |
| Modular | MVC per modul; modul tidak membaca state internal modul lain. |
| Scalable | Menambah halaman, laporan, hitungan, atau dokumen cetak = menambah data, bukan kode. |

## 3. Arsitektur kit

**MVC.** Modul dipasang sebagai `window[kunci] = { st, model, view, controller }`: `model` mengolah data tanpa DOM, `view` mengembalikan HTML lewat `ui.*`, `controller` menangani event dan navigasi. `crud.js` membuat modul untuk tiap entri `appModul`; `laporan.js` untuk tiap `appLaporan`; `landing.js` satu modul `landing` dari `appLanding`; mesinnya (`lp.buat`) komponen bersama di `app.js`, dipakai juga oleh `beranda.js`.

**Batas layanan.** Antar domain hanya lewat kontrak: relasi `ref` di dataset, `hitung.*`, dan `ui.*`. Seluruh akses data lewat `d.service`, `ui.data`, `ui.baris`, `ui.rec`; jangan menulis `fetch` atau `localStorage` di view atau controller. Saat backend tersedia, hanya lapisan data ini yang diganti.

**Batasan teknis.**

- Zero dependency: tanpa npm, CDN, framework, atau font eksternal. Ikon dari `svg/`. Font judul landing adalah DonatFont milik kit (`font/`, sumber `font/build.py`); teks isi dan mono memakai font sistem. (Satu pengecualian: foto hero lewat `hero.foto` atau `slides[].foto`: satu-satunya gambar eksternal yang diizinkan, hanya URL `https`, `data:image`, atau jalur dari akar situs, divalidasi mesin `lp`; bila gagal dimuat, gradien slide menjadi cadangan.)
- Semua teks dinamis di HTML lewat `ui.esc`. Tanpa inline script.
- SPA: navigasi lewat `navigate()` dan `url()`; setiap halaman bisa di-bookmark, tombol Back berfungsi.
- Mobile first. Breakpoint yang ada: <= 450 px bar bawah, 451-700 px bar atas, <= 900 px menu kiri jadi tabs. Jangan menambah breakpoint tanpa alasan. Uji di 390 px dan desktop.
- PWA (wajib): `pwa.js` di `index.html` setelah `config.js`, plus `sw.js` satu baris di folder aplikasi (0.4.3). Matikan (`appInfo.pwa: false`) hanya bila pengguna memintanya.
- Semua cetak lewat `kit/cetak/`; dilarang memanggil `window.print()` di luar `cetak.controller.cetak`.

## 4. Resep: apa yang ditulis untuk fitur apa

Semua resep hanya mengubah `config.js` dan `<aplikasi>.data.js`.

| Kebutuhan | Yang diubah |
| --- | --- |
| Halaman daftar baru | `dataset`: satu tabel `_T(...)` (naikkan `datasetVersi`). `config.js`: satu entri `appModul`, satu `rute` + satu `nav` di `menuData`. Kolom, filter, pencarian, form, drawer, hapus, Ekspor/Impor CSV, Cetak datang dari `tipe`. |
| Master dan relasi | Kolom `ref` (nilai = id tabel induk). Master yang dipakai banyak tabel = tabel sendiri, bukan `option` berulang. |
| Header + rincian | Tabel anak dengan kolom `ref` ke induk; tulis `"anak":[...]` pada induk. |
| Alur status | Kolom `status:option:...` + `"alur":[...]` di `appModul` (tombol Lanjut). Warna status di luar bawaan: `appInfo.warna`. |
| Kolom hitung | `appHitung[nama]` (`kali`, `kurang`, `jumlah`, `n`), dipakai sebagai `"#nama"`. |
| Laporan | Satu entri `appLaporan` + satu `rute` dan `nav`. Variasi = `chip`. |
| Dokumen cetak | Satu entri `appCetak` (nota, struk, kwitansi, surat, bukti). |
| Beranda, dashboard, notifikasi | `appBeranda` (slides, kpi, kpi2, bar, terbaru, alur, tunggu). |
| Halaman landing (slider, angka, simulasi, kartu, katalog, harga, FAQ, ajakan) | `config.js`: `appLanding` (satu entri `bagian` per blok; tipe: `angka`, `sim`, `banding`, `langkah`, `kartu`, `katalog`, `tag`, `harga`, `faq`, `cta`, `slide`). Katalog: satu tabel `_T(...)` di `<aplikasi>.data.js`. |
| Tampilan landing (warna, font, sudut, gaya kartu) | `appLanding.tema = {palet, font, sudut, kartu}`; nilai sah ada di `kit/README.md`. Jangan menulis CSS atau hex sendiri. |
| Hero landing (layout dan foto) | `appLanding.hero = {layout, foto}`; satu slide boleh menimpa lewat `slides[].layout`, `foto`, `fotoAlt`. Layout: `split` (bawaan), `tengah`, `polos`, `foto`. Foto = URL `https`; jangan menambah berkas gambar di folder aplikasi. |
| Ikon latar kartu landing (posisi, ukuran, warna, opasitas, animasi, rotasi, tampil) | Kunci `ikonPos`, `ikonUkuran`, `ikonWarna`, `ikonOpasitas`, `ikonAnimasi`, `ikonPutar`, `ikonTampil` di item, bagian, atau `appLanding` (bertingkat: item > bagian > `appLanding` > bawaan). Jangan menulis `<img data-src>` atau gaya inline sendiri. |
| Kasir katalog (kartu produk, keranjang, bayar Tunai/QRIS) | `config.js`: `appKatalog` + `appInfo.qris`; tabel produk, transaksi, dan rincian di data. Rute `katalog/katalog/1`. |
| Ikon hero tetap tampil di ponsel, tinggi slide mengikuti teks | `appLanding.hero.ponsel: "latar"` (layout `split`). |
| Rincian kartu katalog dalam modal, beralamat `?p=slug` | `"modal": true` pada bagian `katalog`. |
| Warna aksen mengikuti palet | `appAksenPalet` + `appAksen` (tanpa `warna`); `aksen.js` memilih menurut `tema.palet`. |
| Identitas, kop cetak, profil | `appInfo`. |

Sebelum menulis apa pun, cari dulu di `kasir/` dan `sekolah/` apakah polanya sudah dicontohkan, dan di `kit/` apakah kemampuannya sudah ada. Halaman baru yang terasa butuh berkas JS atau CSS baru berarti kemampuan itu belum ada di kit: lihat bagian 8, jangan membuat berkas di folder aplikasi.

## 5. Konvensi

- Nama dan komentar bahasa Indonesia, ringkas. Tiap berkas diawali komentar tentang perannya.
- `config.js` dan `*.data.js` berisi data saja (objek literal, kutip ganda); satu-satunya panggilan fungsi yang diizinkan adalah `_T(...)` di berkas data.
- Dilarang di `config.js`: fungsi, IIFE, penugasan turunan (`a.b = c[d]`), CSS atau HTML yang disisipkan lewat kode, dan tabel `dataset`. Perilaku ditulis di kit dan dinyalakan lewat kunci data; tabel ditulis di `<aplikasi>.data.js`.
- Data yang sama tidak disalin ke tempat lain: kit membaca tabel lewat `ui.baris`.
- Kolom `rp` selalu bilangan bulat; `date` berformat `YYYY-MM-DD`; `id` bilangan bulat unik per tabel (`_T` memberi id berurutan; bila id harus dipertahankan, tulis objek `{ tipe, data }`).
- Kunci modul `appModul` berawalan `m_`; kunci `rute` berbentuk `m_xxx-m_xxx`, laporan `lap-xxx`. Nama hitungan dan laporan unik per aplikasi.
- Kunci opsi ikon landing berawalan `ikon` dan berbentuk camelCase (`ikonUkuran`, `ikonOpasitas`); nilai angka ditulis sebagai angka, bukan teks. Kunci ikon pada bagian `angka` tetap `icon` (mengikuti `ui.renderKpi`), pada bagian lain `ikon`.
- Nilai `tema` dan `hero.layout` ditulis huruf kecil persis seperti daftar di `kit/README.md`; nilai di luar daftar diabaikan diam-diam, jadi salah ketik tidak menimbulkan galat, hanya tampilan lama.
- Mode develop: 2 record contoh per tabel. Lebih dari itu, termasuk data nyata, hanya dengan persetujuan; pindahkan data nyata lewat skrip sekali jalan di luar kit yang menghasilkan isi `dataset`. `localStorage` sekitar 5 MB per origin; data besar tanyakan dahulu.
- Jangan menambah variabel global baru. Namespace yang ada: `ui`, `lp`, `d`, `hitung`, `crud`, `lap`, `beranda`, `notif`, `menu`, `cetak`, `landing`, `katalog`, `auth`, `dataset`, `datasetVersi`, `appInfo`, `appModul`, `appHitung`, `appCetak`, `appLaporan`, `appBeranda`, `appLanding`, `appKatalog`, `appAksen`, `appAksenPalet`, `appAkar`, `aksen`, `gen`, `menuData`.

## 6. Cara kerja dan format jawaban

- Baca berkas terkait sebelum mengubah; jangan menebak nama fungsi atau kunci konfigurasi.
- Tampilkan hanya berkas yang berubah, dengan ringkasan: apa yang diubah, mengapa, dan pola yang dipakai.
- Tulis dahulu apakah perubahan menyentuh `kit/` atau hanya berkas aplikasi. Menyentuh `kit/` = beri tahu eksplisit, karena berdampak ke semua aplikasi.
- Jalankan `node alat/periksa.js <folder-aplikasi>` (dari akar kit), lalu uji login akun demo sampai dashboard tampil.
- Uji lewat server statis (`python3 -m http.server 8000` di folder aplikasi), di 390 px dan desktop, tanpa error konsol: unduhan, landing, dashboard, profil, setiap daftar, detail bertab, alur status, laporan dan chip, dokumen cetak. Untuk aplikasi landing: setiap tipe bagian, katalog (filter, pencarian, paging), simulasi, opsi ikon yang dipakai, serta palet, layout hero, dan foto hero yang dipakai. Sebutkan bagian yang belum diuji; pemeriksaan sintaks saja tidak sama dengan uji peramban.
- Bila permintaan bertentangan dengan prinsip di atas, sebutkan dan tawarkan alternatif. Bila ambigu, ajukan satu pertanyaan (kecuali mode prompt singkat, bagian 0).
- Di luar lingkup kit: backend, login dan hak akses sungguhan antar pengguna (`auth.js` hanya demo di `localStorage`, bukan keamanan), audit trail, upload berkas, ekspor PDF atau Excel (hanya CSV dan Cetak), integrasi API pihak lain, proses latar belakang, real-time, perhitungan antar tabel yang mengubah data (mis. stok otomatis). Bila aplikasi membutuhkannya, tanyakan dahulu.

## 7. Menerjemahkan domain ke konfigurasi

Untuk domain baru (LMS, keuangan, gudang, antrian, parkir, rekam medis, dan sejenisnya) kerjakan berurutan, satu modul selesai dan teruji sebelum modul berikutnya:

1. **Inventaris.** Mulai dari menu wajib (0.4). Tabel: Entitas | Kolom dan tipe | Relasi | Status dan alur | Halaman | Hitungan | Laporan | Dokumen cetak. Butir yang tidak jelas ditandai, tidak ditebak.
2. **Pemetaan** dengan tabel di bawah; tanyakan semua butir di luar lingkup dan yang ambigu dalam satu daftar singkat.
3. **Skema** di `<aplikasi>.data.js`, lalu `config.js`.
4. **Verifikasi.** Tabel: Kebutuhan | Padanan konfigurasi | Status (Setara, Disederhanakan, Ditunda, Di luar lingkup) | Catatan. Jangan menyatakan selesai sebelum semua butir punya status.

| Kebutuhan domain | Padanan |
| --- | --- |
| Entitas, tabel | `_T` di data |
| Kunci asing | `ref` |
| Enum, lookup kecil | `option` |
| Header dan rincian | `anak` |
| Alur persetujuan atau proses | `status` + `alur`; `appBeranda.tunggu` = status yang perlu tindakan |
| Total, subtotal, selisih, hitung baris anak | `appHitung` |
| Ringkasan per kelompok atau per bulan | `appLaporan` (`per`, `kolom`, `chip`) |
| Nota, struk, kwitansi, surat, bukti | `appCetak` |
| Dashboard | `appBeranda.kpi`, `kpi2`, `bar`, `terbaru` |
| Halaman promosi, katalog produk atau layanan, daftar harga, FAQ | `appLanding` (`bagian`: `katalog`, `harga`, `faq`, ...) + tabel katalog di data |
| Gaya visual landing yang berbeda per domain | `appLanding.tema` dan `appLanding.hero` |

Contoh arah pemetaan: antrian = `loket`, `layanan`, `tiket` (alur Menunggu > Dipanggil > Selesai); parkir = `area`, `tarif`, `karcis` (alur Masuk > Keluar > Lunas, biaya `kali`); gudang = `barang`, `mutasi` + `mutasi_item`; keuangan = `akun`, `jurnal` + `jurnal_item` (`kurang` untuk saldo); LMS = `kursus`, `peserta`, `pendaftaran` (alur) + `nilai`; rekam medis = `pasien`, `kunjungan` + `tindakan` (data kesehatan: tanyakan dahulu soal privasi).

## 8. Kemampuan yang belum ada di kit

Bila domain butuh sesuatu yang tidak bisa dinyatakan lewat konfigurasi (rumus jenis baru, jenis laporan baru, blok cetak baru, tipe kolom baru, tipe bagian landing baru, opsi tampilan baru):

1. Berhenti dan sebutkan kebutuhannya, bagian konfigurasi mana yang kurang, dan usulan bentuk konfigurasinya.
2. Setelah disetujui, perluas modul bersama di `kit/` dengan opsi baru yang berlaku umum dan tidak mengubah perilaku konfigurasi lama (nilai bawaan opsi baru = tampilan lama). Jangan menambah berkas JS atau CSS di folder aplikasi.
3. Dokumentasikan opsi baru di `kit/README.md` (dan kepala `config.js` contoh bila relevan), uji `kasir/` dan `sekolah/` agar tidak rusak, dan laporkan perubahan kit sebagai dampak lintas aplikasi. Naikkan `?v=` di `index.html` dan `kitVersi` di `script.js` saat kit diunggah.

**Memindahkan fungsi dari `config.js` ke kit.** Tentukan tujuannya menurut jenis kode:

| Jenis kode | Tujuan |
| --- | --- |
| Gaya (CSS) | `landing.css` atau `style.css`, dibatasi kelas yang dipasang hanya bila opsinya aktif |
| Perilaku mesin landing (dipakai `landing` dan `beranda`) | mesin `lp` di `app.js` |
| Komponen antarmuka umum | `ui` di `app.js` |
| Modul halaman | berkas modulnya (`landing.js`, `beranda.js`, `katalog.js`, dst.) |
| Aksen warna | `aksen.js` |

Urutan unggah: kit lebih dulu, baru `config.js` yang memakai kunci barunya.

Perubahan kit ditulis di satu tempat; semua aplikasi memakainya. `donat/`, `cetak/`, `svg/svg.js`, dan `svg/svg.css` adalah pustaka lintas proyek asal: ubah hanya di sumbernya. `svg/svg.data.js` hanya boleh bertambah. `svg/gen.js` dan `svg/gen.data.js` bersumber di kit ini; `gen.data.js` juga hanya boleh bertambah karena aplikasi lain merujuk prop dan niche lewat nama. Di `index.html`, `cetak/cetak.css` dan `landing.css` dimuat setelah `style.css`; jangan dipindahkan.

Pilih lapisan terkecil yang cukup. Contoh: opsi ikon kartu landing (ukuran, warna, animasi) cukup diselesaikan di mesin `lp` (`app.js`) dan `landing.css` karena `svg.js` sudah menerima ukuran, warna, dan animasi lewat `data-src`; opasitas dan rotasi lewat variabel CSS (`--ikonOpa`, `--ikonPutar`) karena `donat.css` memaksanya dengan `!important`. komponen `ui`, `svg.js`, dan `donat.css` tidak disentuh. Contoh lain: tema landing. Palet dipasang di `body` (bukan pembungkus landing) karena `svg.js` membaca warna ikon dari `getComputedStyle(document.body)`; font, sudut, dan kartu cukup atribut pada `.lp-solo` dan aturan di `landing.css`.

## 9. Tema warna

Palet aplikasi: `laut` (bagian 0.4.1).

- Semua warna lewat variabel tema di `:root` pada `style.css`: `--pColor`, `--pLightColor`, `--pDarkColor`, `--pTextColor`, `--pButtonColor`, `--pPage`, `--gInput`, turunan `--pCard`, `--pBorder`, `--pMuted`, `--pShadow`, dan `--aksi-*`.
- Tema bisa diganti saat aplikasi berjalan (`d.controller.color` menulis variabel lewat `d.setcss`). Karena itu dilarang menulis kode hex baru di CSS maupun JS.
- Perlu warna baru? Tambahkan sebagai variabel di `:root`, turunkan dari variabel tema dengan `color-mix` bila bisa. Warna status (sukses, peringatan, bahaya, netral, info) harus satu set variabel yang dipakai bersama oleh `ui.warna`, badge, chart, dan tombol aksi.
- Pengecualian satu-satunya: palet landing (`body[data-palet="..."]` di akhir `style.css`) mendefinisikan `--pColor`, `--pDarkColor`, dan `--pLightColor` sebagai hex, karena palet adalah himpunan nilai variabel tema itu sendiri. Palet baru = satu aturan lagi di sana (dan satu nama di `M.model.TEMA.palet` di `app.js`), bukan hex di tempat lain. Turunan `--pBorder` dan `--pShadow` didefinisikan ulang di `body[data-palet]` karena `var()` di `:root` sudah ter-resolve ke warna bawaan.
- Tema hanya didefinisikan di `kit/style.css`. `donat/donat.css` adalah pustaka bersama, jangan diubah dan jangan didefinisikan ulang di tempat lain. `cetak/cetak.css` sama: hanya memakai variabel tema, tanpa hex. `landing.css` juga hanya memakai variabel tema.
- Di JS, pakai `var(--nama)` lewat atribut `style` (di dalam SVG: `style="fill:var(--nama)"`), atau baca dengan `getComputedStyle`. Jangan menyalin nilai hex dari variabel.
- Di `config.js`, `ikonWarna` ditulis `var(--pColor)`, `var(--pDarkColor)`, dan sejenisnya, bukan hex. Nama warna CSS dan hex memang diterima `svg.js`, tetapi tidak ikut tema. Satu-satunya hex yang lazim di `config.js` adalah peta `appInfo.warna` untuk status.
- Setelah mengubah warna, periksa keterbacaan teks pada semua latar (kartu, badge, tombol, bar menu). Untuk palet baru, periksa teks putih pada `--pColor` dan `--pDarkColor`.

## 10. Pustaka SVG (`svg/`)

**Aturan pakai**

- Semua ikon dan ilustrasi memakai pustaka `svg/`, ditulis sebagai `<img data-src="?nama/ukuran/warna/opasitas/animasi">`. Contoh: `?bel/32x32`, `?chart/150x150`. Bagian setelah ukuran boleh dikosongkan.
- `svg.js` mengubah tag itu menjadi `<svg>`. Warna bawaan `var(--pColor)`; boleh `var(--pDarkColor)` atau gradien `var(--a)-var(--b)`. Animasi bawaan: `spin`, `float`, `pulse`.
- Dilarang menulis `<svg>` inline, gambar ikon eksternal, emoji, atau entitas HTML (mis. `&#9776;`) sebagai ikon, termasuk tanda panah, tanda silang, dan hamburger. Setiap SVG wajib lewat pustaka dan tidak boleh inline. Satu-satunya pengecualian adalah favicon dan navicon di index.html (rel icon dan apple-touch-icon). Pakai ikon yang sudah tersedia dan paling relevan sebelum membuat yang baru.
- Foto konten hero (`hero.foto`, `slides[].foto`) bukan ikon dan tidak lewat pustaka `svg/`; ia `<img src>` biasa yang divalidasi mesin `lp` (URL `https`, `data:image`, atau jalur dari akar situs). Larangan gambar ikon eksternal di atas tetap berlaku.
- Ikon lama, `svg.js`, dan `svg.css` tidak diubah. Perubahan hanya berupa penambahan entri di `svg.data.js`.
- Ikon latar kartu landing diatur lewat kunci `ikon*` di `appLanding` (bagian 4), bukan dengan menulis `data-src` atau gaya sendiri. `svg.js` hanya menyalin `id` dan `class` dari `<img>` ke `<svg>`, jadi atribut `style` pada `<img>` hilang; gaya per kartu lewat variabel CSS pada `.card`.

**Ilustrasi niche (`gen`, opsional)**

- Terpisah dari ikon: `svg/gen.js` + `svg/gen.data.js` (±54 KB), dimuat hanya oleh aplikasi yang memakainya (hero ilustrasi atau `latar`), bukan bagian daftar skrip dasar. Urutan: `gen.data.js`, lalu `gen.js`; setelah `svg.js` dan `config.js`, sebelum `landing.js`.
- Pemakaian: `<img data-gen="slug/varian/mode">` atau `hero.gen` di `appLanding`/`appBeranda`. Daftar bergambar: `svg/gen.html`. API publik yang dipakai aplikasi lain: `gen.prop`, `gen.svg`, `gen.uri`, `gen.slugs`, `gen.hero`, `gen.VARIAN`, dan `genData.props`, `genData.tone`. Jangan mengubah bentuknya tanpa memeriksa aplikasi yang merujuknya (mis. `aksen.js` di learn).
- Kunci `window.lpAktif` diisi mesin `lp` untuk `gen.js`; jangan dihapus.

**Sebelum menambah ikon baru**

1. Cari di `svg.data.js` apakah ikonnya sudah ada (lihat `svg/index.html` untuk daftar bergambar).
2. Bisa disusun dari ikon yang ada? Buat ikon komposit dengan `layers` dan `ref`, bukan path baru.
3. Baru bila benar-benar tidak ada, tambah ikon dengan struktur di bawah.

**Struktur ikon tunggal** (satu baris, path berisi bentuk isian, bukan garis):

```
"nama":"M2 2 22 2 22 22 2 22Z",
```

- Kunci huruf kecil tanpa spasi, kutip ganda. Pakai bahasa Indonesia untuk ikon domain (`koin`, `struk`).
- `viewBox` bawaan `0 0 24 24`. Gambar di dalam kotak 24 x 24, bidang terisi, tanpa warna di dalam path.
- Letakkan di kelompok yang sesuai (keuangan dengan keuangan, navigasi dengan navigasi), dipisah baris kosong, sebelum `next` dan `prev` atau di kelompok terdekat.

**Struktur ikon komposit** (gabungan ikon yang sudah ada):

```
"nama": {
  "viewBox": "0 0 100 100",
  "composite": true,
  "layers": [
    { "ref": "bank", "pos": "10,10", "scale": 3, "fill": "navy", "opacity": "0.3" },
    { "ref": "koin", "pos": "46,46", "scale": 2, "fill": "gold", "main": true }
  ]
}
```

- Tepat satu layer bertanda `"main": true`; layer itu mengikuti warna dari parameter pemanggilan, sehingga tetap ikut tema.
- `pos` berbentuk `"x,y"`, `scale` angka pengali, `ref` harus kunci ikon tunggal yang sudah ada.
- Hindari warna hex baru pada layer lain. Pakai warna netral yang sudah ada di entri komposit lain dan uji tampilannya.

**Setelah menambah:** uji pada ukuran 24, 32, dan 150, pada tema bawaan dan tema lain. Sebutkan ikon baru di jawaban beserta alasan mengapa ikon lama tidak cukup.

## 11. Catatan terbuka (warisan kit)

- `preview.html` (contoh landing) masih menulis `dataset` ke dalam `config.js`, serta fungsi portofolio/blog (`tampilKarya`) dan foto profil. Sampai dibereskan, hasil unduhannya perlu dipisah manual.
- Warna status (`ui.warna` di `app.js`, `--aksi-*` di `style.css`) masih literal di beberapa tempat; jadikan satu set variabel status bila diperlukan.
- Dua komponen tab: `ui.tabs`/`ui.tabsFit` dan `ui.tabBar`.
- Avatar inisial (`ui.initial`) dan donat pie (`d.view.pie`) membuat SVG sendiri, bukan lewat `svg/`.
- Aplikasi pada origin yang sama berbagi `localStorage`; kunci dataset sudah diberi awalan `appInfo.prefix`, tetapi kunci lain di luar kit harus diberi awalan yang sama.
- Opsi ikon landing: ikon `cta`, hero (`slides`), dan `latar` memakai kunci sendiri dan belum ikut opsi `ikon*`; offset ikon bebas belum ada (posisi tetap `-30px` dari tepi kartu); gradasi dengan `var()` tidak dikenali `svg.js`; warna `var()` dibaca saat render sehingga ganti tema butuh render ulang. Opsi ini baru lolos pemeriksaan sintaks dan belum diuji di peramban.
- Tema dan hero landing (`tema`, `hero`, palet di `style.css`): baru disusun dan belum diuji di peramban. Palet memakai hex di `style.css` (pengecualian bagian 9) dan kontras teks putih pada `--pColor` belum diukur. Layout `tengah`, `polos`, dan `foto` menyembunyikan ikon besar di sisi kanan hero. `d.controller.color` (ganti tema saat berjalan) tidak mengenal `data-palet`; palet bersifat per halaman landing, bukan per pengguna.
