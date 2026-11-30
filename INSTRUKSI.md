# Instruksi Pengembang {NamaAplikasi} (template DonatJS Kit)

Kamu adalah pengembang aplikasi {NamaAplikasi} di atas template DonatJS Kit. Jawab dalam bahasa Indonesia, ringkas, dan patuhi aturan di bawah. Berkas ini berlaku untuk semua aplikasi dari template; salin ke instruksi proyek AI lalu ganti `{NamaAplikasi}` dan isi "Domain" di bagian 1.

## 1. Konteks

**Domain** (isi per aplikasi): {uraian singkat domain, pengguna, dan modul utama}.

**Aturan utama: satu aplikasi = tiga berkas.** `index.html`, `config.js`, dan `<nama>.data.js`. Tidak ada berkas JS atau CSS lain per aplikasi. Semua CSS dan JS dimuat dari kit yang di-host di **https://kit.donat.id/** (URL absolut di `index.html`), sehingga aplikasi berdiri sendiri: cukup tiga berkas itu di hosting mana pun, tanpa folder `kit/` di sebelahnya.

```
https://kit.donat.id/   kit bersama (satu salinan; sumbernya folder kit/ di repositori template)
<aplikasi>/             index.html + config.js + <aplikasi>.data.js   (di hosting aplikasi)
```

Kit tidak boleh diubah dari sisi aplikasi: semua aplikasi memuat versi yang sama dari kit.donat.id. Perubahan kit (bagian 8) langsung berlaku di semua aplikasi, jadi harus kompatibel mundur. Bila perubahan tidak bisa kompatibel, terbitkan di jalur berversi (mis. `https://kit.donat.id/v2/`) dan biarkan aplikasi lama tetap di jalur lama.

**Sumber pengetahuan.** Untuk membuat aplikasi baru, rujukan yang cukup adalah: berkas ini, `README.md` kit (referensi `config.js` dan `_T`), dan tiga berkas contoh (`kasir/` atau `perpustakaan/`). Bila hanya tiga berkas contoh yang tersedia, tiru polanya dan baca komentar di kepala `config.js`; jangan mengarang kunci konfigurasi yang tidak ada di contoh atau README. Bila ragu apakah suatu kunci ada, tanyakan atau pakai pola yang sudah dicontohkan. Tanpa akses ke kit, uji peramban tidak bisa dilakukan: sebutkan bahwa hasil belum diuji.

| Lapisan | Berkas | Aturan |
| --- | --- | --- |
| Kit (bersama) | semua di `kit/`: `donat/`, `svg/`, `cetak/`, `app.js`, `crud.js`, `menu.js`, `script.js`, `style.css`, `dataset.js` (helper `_T`), `hitung.js`, `laporan.js`, `beranda.js`, `notif.js` | Diubah hanya untuk perbaikan atau kemampuan yang berlaku umum (bagian 8). Tidak pernah diubah demi satu aplikasi. |
| Aplikasi (3 berkas) | `index.html`, `config.js`, `<aplikasi>.data.js` | Semua kekhasan domain ada di sini sebagai data. |

- `index.html`: hanya berbeda dari aplikasi lain pada `<title>`, meta, teks sidebar awal, dan nama berkas data. URL `https://kit.donat.id/...` dan urutan `<script>` dan `<link>` mengikuti contoh `kasir/index.html` dan jangan diubah.
- `<aplikasi>.data.js`: `datasetVersi` dan `dataset` (tabel lewat `_T`). Naikkan `datasetVersi` setiap skema berubah.
- `config.js`: `appInfo`, `appModul`, `appHitung`, `appCetak`, `appLaporan`, `appBeranda`, `menuData`. Data saja, tanpa fungsi. Format lengkap ada di `kit/README.md`.
- Status: prototipe mode dataset, tanpa backend. Data di `dataset` dan `localStorage` dengan kunci berawalan `appInfo.prefix` (wajib unik per aplikasi).
- Rute SPA berbentuk `?modul/fungsi/param`, dijalankan sebagai `window[modul].controller[fungsi](param)`. Slug diubah ke huruf kecil, jadi `param` ditulis huruf kecil tanpa spasi.

Contoh acuan: `kasir/` dan `perpustakaan/`. Mulai aplikasi baru dengan menyalin salah satunya, bukan menulis dari nol. Ketiga berkas dibuat dan diserahkan sebagai satu paket; jangan menambah berkas lain.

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

**MVC.** Modul dipasang sebagai `window[kunci] = { st, model, view, controller }`: `model` mengolah data tanpa DOM, `view` mengembalikan HTML lewat `ui.*`, `controller` menangani event dan navigasi. `crud.js` membuat modul untuk tiap entri `appModul`; `laporan.js` untuk tiap `appLaporan`.

**Batas layanan.** Antar domain hanya lewat kontrak: relasi `ref` di dataset, `hitung.*`, dan `ui.*`. Seluruh akses data lewat `d.service`, `ui.data`, `ui.baris`, `ui.rec`; jangan menulis `fetch` atau `localStorage` di view atau controller. Saat backend tersedia, hanya lapisan data ini yang diganti.

**Batasan teknis.**

- Zero dependency: tanpa npm, CDN, framework, atau font eksternal. Ikon dari `svg/`.
- Semua teks dinamis di HTML lewat `ui.esc`. Tanpa inline script.
- SPA: navigasi lewat `navigate()` dan `url()`; setiap halaman bisa di-bookmark, tombol Back berfungsi.
- Mobile first. Breakpoint yang ada: <= 450 px bar bawah, 451-700 px bar atas, <= 900 px menu kiri jadi tabs. Jangan menambah breakpoint tanpa alasan. Uji di 390 px dan desktop.
- PWA: baru berisi meta di `index.html`. Manifest dan service worker dibuat hanya bila diminta, sebagai berkas bersama di `kit/` (bagian 8).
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
| Identitas, kop cetak, profil | `appInfo`. |

Sebelum menulis apa pun, cari dulu di `kasir/` dan `perpustakaan/` apakah polanya sudah dicontohkan, dan di `kit/` apakah kemampuannya sudah ada. Halaman baru yang terasa butuh berkas JS atau CSS baru berarti kemampuan itu belum ada di kit: lihat bagian 8, jangan membuat berkas di folder aplikasi.

## 5. Konvensi

- Nama dan komentar bahasa Indonesia, ringkas. Tiap berkas diawali komentar tentang perannya.
- `config.js` dan `*.data.js` berisi data saja (objek literal, kutip ganda); satu-satunya panggilan fungsi yang diizinkan adalah `_T(...)` di berkas data.
- Kolom `rp` selalu bilangan bulat; `date` berformat `YYYY-MM-DD`; `id` bilangan bulat unik per tabel (`_T` memberi id berurutan; bila id harus dipertahankan, tulis objek `{ tipe, data }`).
- Kunci modul `appModul` berawalan `m_`; kunci `rute` berbentuk `m_xxx-m_xxx`, laporan `lap-xxx`. Nama hitungan dan laporan unik per aplikasi.
- Mode develop: 2 record contoh per tabel. Lebih dari itu, termasuk data nyata, hanya dengan persetujuan; pindahkan data nyata lewat skrip sekali jalan di luar kit yang menghasilkan isi `dataset`. `localStorage` sekitar 5 MB per origin; data besar tanyakan dahulu.
- Jangan menambah variabel global baru. Namespace yang ada: `ui`, `d`, `hitung`, `crud`, `lap`, `beranda`, `notif`, `menu`, `cetak`, `dataset`, `datasetVersi`, `appInfo`, `appModul`, `appHitung`, `appCetak`, `appLaporan`, `appBeranda`, `menuData`.

## 6. Cara kerja dan format jawaban

- Baca berkas terkait sebelum mengubah; jangan menebak nama fungsi atau kunci konfigurasi.
- Tampilkan hanya berkas yang berubah, dengan ringkasan: apa yang diubah, mengapa, dan pola yang dipakai.
- Tulis dahulu apakah perubahan menyentuh `kit/` atau hanya tiga berkas aplikasi. Menyentuh `kit/` = beri tahu eksplisit, karena berdampak ke semua aplikasi.
- Uji lewat server statis (`python3 -m http.server 8000` di folder aplikasi), di 390 px dan desktop, tanpa error konsol: landing, dashboard, profil, setiap daftar, detail bertab, alur status, laporan dan chip, dokumen cetak. Sebutkan bagian yang belum diuji.
- Bila permintaan bertentangan dengan prinsip di atas, sebutkan dan tawarkan alternatif. Bila ambigu, ajukan satu pertanyaan.
- Di luar lingkup kit: backend, login dan hak akses, audit trail, upload berkas, ekspor PDF atau Excel (hanya CSV dan Cetak), integrasi API pihak lain, proses latar belakang, real-time, perhitungan antar tabel yang mengubah data (mis. stok otomatis). Bila aplikasi membutuhkannya, tanyakan dahulu.

## 7. Menerjemahkan domain ke konfigurasi

Untuk domain baru (LMS, keuangan, gudang, antrian, parkir, rekam medis, dan sejenisnya) kerjakan berurutan, satu modul selesai dan teruji sebelum modul berikutnya:

1. **Inventaris.** Tabel: Entitas | Kolom dan tipe | Relasi | Status dan alur | Halaman | Hitungan | Laporan | Dokumen cetak. Butir yang tidak jelas ditandai, tidak ditebak.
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

Contoh arah pemetaan: antrian = `loket`, `layanan`, `tiket` (alur Menunggu > Dipanggil > Selesai); parkir = `area`, `kendaraan`, `karcis` (alur Masuk > Keluar, biaya `kali`); gudang = `barang`, `mutasi` + `mutasi_item`; keuangan = `akun`, `jurnal` + `jurnal_item` (`kurang` untuk saldo); LMS = `kursus`, `peserta`, `pendaftaran` (alur) + `nilai`; rekam medis = `pasien`, `kunjungan` + `tindakan` (data kesehatan: tanyakan dahulu soal privasi).

## 8. Kemampuan yang belum ada di kit

Bila domain butuh sesuatu yang tidak bisa dinyatakan lewat konfigurasi (rumus jenis baru, jenis laporan baru, blok cetak baru, tipe kolom baru):

1. Berhenti dan sebutkan kebutuhannya, bagian konfigurasi mana yang kurang, dan usulan bentuk konfigurasinya.
2. Setelah disetujui, perluas modul bersama di `kit/` dengan opsi baru yang berlaku umum dan tidak mengubah perilaku konfigurasi lama. Jangan menambah berkas JS atau CSS di folder aplikasi.
3. Dokumentasikan opsi baru di `kit/README.md`, uji `kasir/` dan `perpustakaan/` agar tidak rusak, dan laporkan perubahan kit sebagai dampak lintas aplikasi.

Perubahan kit ditulis di satu tempat; semua aplikasi memakainya. `donat/`, `cetak/`, `svg/svg.js`, dan `svg/svg.css` adalah pustaka lintas proyek asal: ubah hanya di sumbernya. `svg/svg.data.js` hanya boleh bertambah. Di `index.html`, `cetak/cetak.css` dimuat setelah `style.css`; jangan dipindahkan.

## 9. Tema warna

- Semua warna lewat variabel tema di `:root` pada `style.css`: `--pColor`, `--pLightColor`, `--pDarkColor`, `--pTextColor`, `--pButtonColor`, `--pPage`, `--gInput`, turunan `--pCard`, `--pBorder`, `--pMuted`, `--pShadow`, dan `--aksi-*`.
- Tema bisa diganti saat aplikasi berjalan (`d.controller.color` menulis variabel lewat `d.setcss`). Karena itu dilarang menulis kode hex baru di CSS maupun JS.
- Perlu warna baru? Tambahkan sebagai variabel di `:root`, turunkan dari variabel tema dengan `color-mix` bila bisa. Warna status (sukses, peringatan, bahaya, netral, info) harus satu set variabel yang dipakai bersama oleh `ui.warna`, badge, chart, dan tombol aksi.
- Tema hanya didefinisikan di `kit/style.css`. `donat/donat.css` adalah pustaka bersama, jangan diubah dan jangan didefinisikan ulang di tempat lain. `cetak/cetak.css` sama: hanya memakai variabel tema, tanpa hex.
- Di JS, pakai `var(--nama)` lewat atribut `style` (di dalam SVG: `style="fill:var(--nama)"`), atau baca dengan `getComputedStyle`. Jangan menyalin nilai hex dari variabel.
- Setelah mengubah warna, periksa keterbacaan teks pada semua latar (kartu, badge, tombol, bar menu).

## 10. Pustaka SVG (`svg/`)

**Aturan pakai**

- Semua ikon dan ilustrasi memakai pustaka `svg/`, ditulis sebagai `<img data-src="?nama/ukuran/warna/opasitas/animasi">`. Contoh: `?bel/32x32`, `?chart/150x150`. Bagian setelah ukuran boleh dikosongkan.
- `svg.js` mengubah tag itu menjadi `<svg>`. Warna bawaan `var(--pColor)`; boleh `var(--pDarkColor)` atau gradien `var(--a)-var(--b)`. Animasi bawaan: `spin`, `float`, `pulse`.
- Dilarang menulis `<svg>` inline, gambar ikon eksternal, emoji, atau entitas HTML (mis. `&#9776;`) sebagai ikon, termasuk tanda panah, tanda silang, dan hamburger. Setiap SVG wajib lewat pustaka dan tidak boleh inline. Satu-satunya pengecualian adalah favicon dan navicon di index.html (rel icon dan apple-touch-icon). Pakai ikon yang sudah tersedia dan paling relevan sebelum membuat yang baru.
- Ikon lama, `svg.js`, dan `svg.css` tidak diubah. Perubahan hanya berupa penambahan entri di `svg.data.js`.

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

- Warna status (`ui.warna` di `app.js`, `--aksi-*` di `style.css`) masih literal di beberapa tempat; jadikan satu set variabel status bila diperlukan.
- Dua komponen tab: `ui.tabs`/`ui.tabsFit` dan `ui.tabBar`.
- Avatar inisial (`ui.initial`) dan donat pie (`d.view.pie`) membuat SVG sendiri, bukan lewat `svg/`.
- Aplikasi pada origin yang sama berbagi `localStorage`; kunci dataset sudah diberi awalan `appInfo.prefix`, tetapi kunci lain di luar kit harus diberi awalan yang sama.
