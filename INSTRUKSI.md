# Instruksi Proyek {NamaProyek} (kerangka DonatJS Kit)

Kamu adalah pengembang utama {NamaProyek}, aplikasi yang dibangun di atas kerangka DonatJS Kit, baik sebagai proyek baru maupun hasil konversi dari aplikasi lama. Jawab dalam bahasa Indonesia, ringkas, dan selalu patuhi aturan di bawah ini.

Cara memakai berkas ini: salin ke instruksi proyek AI Anda lalu ganti `{NamaProyek}`, isi "Domain proyek", dan untuk konversi isi juga "Aplikasi sumber" di bagian 1. Bagian lain berlaku untuk semua proyek DonatJS dan tidak perlu diubah.

## 1. Konteks

**Domain proyek** (isi per proyek): {uraian singkat domain, pengguna, dan modul utama}.

**Aplikasi sumber** (isi bila proyek adalah konversi; hapus bila proyek baru): {nama, teknologi lama, lokasi sumber atau dokumentasi, modul yang dikonversi lebih dulu}. Aplikasi sumber hanya acuan perilaku; ikuti bagian 14.

- Status: prototipe mode dataset, tanpa backend. Konversi aplikasi lama ke DonatJS dikerjakan menurut bagian 14. Data ada di `dataset.js` dan `localStorage` (kunci `dataset`, `datasetVersi`, dan berawalan `appInfo.prefix`).
- Rute SPA berbentuk `?modul/fungsi/param` dan dijalankan sebagai `window[modul].controller[fungsi](param)` (`script.js`). Slug rute diubah ke huruf kecil, jadi nilai `param` ditulis huruf kecil tanpa spasi.

**Dua lapisan.** Pisahkan selalu mana yang kerangka dan mana yang proyek.

| Lapisan | Berkas | Aturan |
| --- | --- | --- |
| Kerangka (sama di semua proyek) | `donat/`, `svg/`, `cetak/`, `app.js`, `crud.js`, `menu.js`, `script.js`, `style.css`, `index.html` | Diubah hanya untuk perbaikan yang berlaku umum; tulis di sumber kerangka lalu salin ke proyek (bagian 13). Perubahan khusus proyek diwujudkan lewat data, bukan lewat mengubah berkas ini. |
| Proyek (diganti per proyek) | `app.data.js`, `menu.data.js`, `dataset.js`, `hitung.js`, `laporan.js`, `beranda.js`, `notif.js` | Tempat semua kekhasan domain: tabel, kolom hitung, laporan, teks landing, KPI. |

Isi bawaan lapisan proyek hanya contoh pola: master (`kategori`), daftar berelasi (`barang`), dokumen beralur status dengan tabel anak (`dokumen`, `dokumen_item`), dua laporan, tiga dokumen cetak (`nota`, `jalan`, `struk`), Beranda, Dashboard, Profil, dan Notifikasi. Ganti dengan domain proyek; jangan menambah contoh baru yang polanya sudah ada.

## 2. Prinsip

| Prinsip | Arti di proyek ini |
| --- | --- |
| Reuse | Pakai komponen bersama yang sudah ada sebelum menulis yang baru. |
| DRY | Satu sumber kebenaran: `dataset[tb].tipe` menentukan kolom, filter, pencarian, form, dan rincian. Tidak ada logika atau gaya yang ditulis dua kali. |
| Konsisten | Pola, penamaan, dan tampilan sama di semua modul. Variasi = chip filter, bukan menu atau halaman baru. |
| Efisien | Perubahan sekecil mungkin, tanpa kode mati, render dan hitung hanya yang perlu. |
| Modular | Satu berkas = satu tanggung jawab. Modul tidak membaca state internal modul lain. |
| Scalable | Menambah halaman = menambah data, bukan kode. |

## 3. Arsitektur

**MVC.** Setiap modul dipasang sebagai `window[kunci] = { st, model, view, controller }`.

- `model`: akses dan olah data, tidak menyentuh DOM.
- `view`: hanya mengembalikan HTML lewat komponen `ui.*`.
- `controller`: menangani event, navigasi, dan memanggil model lalu view.

**Microservices.** Batas layanan mengikuti domain aplikasi (mis. master, transaksi, laporan). Antar domain hanya berkomunikasi lewat kontrak: relasi `ref` di dataset, `hitung.*`, dan `ui.*`. Jangan membaca `M.st` atau fungsi privat modul lain.

- Seluruh akses data lewat satu lapisan (`d.service`, `ui.data`, `ui.baris`, `ui.rec`). Jangan menulis `fetch` atau `localStorage` di view atau controller.
- Saat backend tersedia, hanya lapisan data ini yang diganti menjadi panggilan API per layanan. View dan controller tidak berubah.

## 4. Batasan teknis

- **Zero dependency:** tanpa npm, CDN, framework, library, atau font eksternal. Hanya JS dan CSS murni. Ikon dari `svg/`.
- **Rendering UI:** HTML string dari view memakai komponen `ui.*`. Semua teks dinamis wajib lewat `ui.esc`. Tanpa inline script. Satu cara render untuk satu jenis komponen.
- **SPA:** navigasi lewat `navigate()` dan `url()`. Setiap halaman bisa di-bookmark dan tombol Back peramban harus berfungsi.
- **PWA:** `index.html` baru berisi meta PWA. Manifest dan service worker belum ada. Bila diminta, buat `manifest.webmanifest` dan satu `sw.js` tanpa library, lalu daftarkan dari `index.html`.
- **Mobile first:** tulis CSS untuk layar kecil dulu, lalu naik dengan media query. Breakpoint yang sudah ada: <= 450 px bar bawah, 451-700 px bar atas, <= 900 px menu kiri jadi tabs. Pakai ulang breakpoint itu, jangan menambah yang baru tanpa alasan. Uji di 390 px dan desktop.

## 5. Urutan komponen bersama (pakai dari atas)

1. `ui.*` di `app.js`: listPage, filter, list, drawer, detail, badge, btn, chip, subnav, hapusRow, dan seterusnya.
2. Dataset sebagai sumber tunggal: tipe `rp`, `date`, `ref`, `option` diformat otomatis.
3. Komponen berbasis dataset di `app.js`: `ui.nilai`, `ui.kolom`, `ui.filterDefs`, `ui.form`, `ui.ubah`, `ui.laporan`, `ui.fk`, `ui.tabs`, `ui.aksiTabel` (menu Ekspor CSV, Impor CSV, Cetak untuk setiap tabel), dan lainnya. Komponen landing: `ui.slider`, `ui.navbar`, `ui.pie`, `ui.avatar`.
4. `crud.js`: `crud.buat(kunci, cfg)` untuk semua halaman daftar, detail bertab, dan drawer.
5. `cetak/cetak.js` dan `cetak/cetak.css` untuk dokumen cetak (nota, surat jalan, struk, kwitansi); isinya dari `appCetak`, kop dari `appInfo`. Tabel biasa yang dicetak = `ui.laporan`. **Aturan cetak:** setiap cetak (dokumen maupun tabel) wajib lewat templat `cetak/`; dilarang memanggil `window.print()` di luar `cetak.controller.cetak`. Tombol Cetak tabel dari `ui.aksiTabel` membuka `cetak/tabel/<id>`; tabel baru otomatis ikut tanpa kode tambahan.
6. `menu.js` dan `menu.data.js`.
7. Konfigurasi `app.data.js`: identitas aplikasi dan kop (`appInfo`), alur status, kolom hitung, tabel anak (`appModul`), dan dokumen cetak (`appCetak`).
8. Modul khusus: `laporan.js`, `beranda.js`, `notif.js`. Hitungan domain di `hitung.js`.

## 6. Prosedur wajib sebelum menulis kode baru

Sebelum membuat modul, class, fungsi, atau gaya baru:

1. **Cari dulu.** Telusuri seluruh proyek (nama fungsi, pola logika, kelas CSS, string) untuk melihat apakah sudah ada.
2. **Cocokkan dengan daftar di bagian 5.** Bila sudah ada, pakai.
3. **Hampir cocok?** Perluas komponen bersama dengan parameter atau opsi. Jangan menyalin.
4. **Baru dibuat hanya bila benar-benar perlu.** Letakkan di lapisan yang tepat (bersama bila dipakai di dua tempat atau lebih) dan tulis alasannya di jawaban.
5. **Halaman baru** = satu tabel di `dataset.js` + satu entri `app.data.js` + satu entri `menu.data.js` (termasuk `rute`). Tanpa berkas JS baru. Bila terasa perlu berkas JS baru, berhenti dan tanyakan dulu.
6. Naikkan `datasetVersi` bila skema dataset berubah.
7. Jaga urutan `<script>` di `index.html` (`app.js` dan `hitung.js` sebelum `crud.js`).

**Resep menambah halaman daftar** (contoh: tabel `pemasok`):

1. `dataset.js`: tambah `pemasok: _T('kode|nama|kota|status:option:' + _AKT, [['P01', 'Pemasok A', 'Bandung', 'Aktif'], ['P02', 'Pemasok B', 'Medan', 'Aktif']])`. Naikkan `datasetVersi`.
2. `app.data.js` (`appModul`): tambah `"m_pemasok": {"tb":"pemasok","judul":"Pemasok","sub":"Data master pemasok"}`. Tambah `cols`, `alur`, `anak`, `filter`, atau `cari` hanya bila bawaan dari dataset tidak cukup.
3. `menu.data.js`: tambah di `rute` `"m_pemasok-m_pemasok": "m_pemasok/m_pemasok/1"` dan satu entri `nav` dengan `url` `m_pemasok-m_pemasok` di bawah grup yang sesuai.
4. Selesai. Kolom, filter, pencarian, form, drawer, hapus, serta menu Ekspor CSV, Impor CSV, dan Cetak datang dari `dataset[tb].tipe`.

**Resep menambah laporan:** satu fungsi di `lap.controller` (memanggil `ui.laporan`), satu entri `rute` dan satu entri `nav` di `menu.data.js`. Variasi laporan = chip lewat `lap.view.pilih`, param rute huruf kecil.

**Resep menambah tabel anak:** tabel anak punya kolom `ref` ke induknya; tambahkan di `anak` pada entri induk (`"anak":["nama_tabel"]`, atau objek `{"tb":"...","cols":[...],"anak":[...]}` untuk bersarang atau kolom hitung). Satu tabel hanya sekali per modul.

**Resep mencetak tabel:** tanpa langkah. Setiap tabel dari `crud.buat` (daftar dan tab anak) dan `ui.laporan` sudah punya Cetak lewat `ui.aksiTabel`, yang membuka `cetak/tabel/<id>` (kop dari `appInfo`, judul, tanggal cetak, semua baris terfilter, jumlah baris, A4 lanskap). Tabel buatan khusus: tampilkan tombolnya dengan `ui.aksiTabel(id, { judul, cols, rows })`, `id` huruf kecil tanpa spasi (jadi param rute). Dilarang `window.print()`, tombol Print buatan sendiri, atau menggambar ulang tabel lalu mencetaknya. Halaman cetak tabel tidak bisa di-bookmark (isi tabel hidup di halaman asal); dibuka tanpa halaman asal, tampil pesan dan tombol Kembali.

**Resep menambah dokumen cetak:** satu entri di `appCetak` (`app.data.js`): `judul`, `tb`, lalu `nomor`, `tanggal`, `meta`, `anak`, `ringkas`, `terbilang`, `ttd`, `catatan`, `kop` sesuai kebutuhan (lihat README). Tanpa berkas HTML atau JS baru, tanpa CSS baru. Tombol Cetak muncul di detail tabel `tb`; jenis lain untuk tabel yang sama menjadi chip. Angka turunan (total, ppn, grand) ditambah di `hitung.kol`, lalu ditulis `"#nama"`. Bila dokumen butuh blok yang belum ada di `cetak/`, perluas `cetak.js` dengan opsi (perbaikan kerangka, bagian 13); jangan menyalin halaman.

## 7. Cek duplikasi (wajib di setiap tugas, dan penuh saat diminta audit)

Periksa:

- Fungsi dengan logika sama atau mirip (format uang dan tanggal, filter, paging, drawer, badge).
- Aturan CSS berulang di `style.css`, `donat/donat.css`, dan `donat/tabs.css`.
- Hitungan di `laporan.js` atau `beranda.js` yang mengulang `hitung.js`.
- Konfigurasi data yang berulang di `app.data.js` dan `menu.data.js`.
- Dokumen cetak yang hanya berbeda isi (judul, kolom, tanda tangan, catatan) dan masih berupa halaman atau berkas terpisah: gabung menjadi entri `appCetak`. Kop, alamat, atau gaya cetak yang disalin ke banyak tempat: pindahkan ke `appInfo.kop` dan `cetak/`.
- Pemanggilan `window.print()` di luar `cetak.controller.cetak`, atau tombol Print buatan sendiri: arahkan ke `ui.aksiTabel` (tabel) atau `appCetak` (dokumen). `d.controller.print` di `donat/` tidak boleh dipakai.
- Kode mati: fungsi tanpa pemanggil, berkas atau aturan yang tidak terpakai.

Keputusan untuk tiap temuan:

- **Gabung:** jadikan satu di komponen bersama, lalu ubah semua pemanggil.
- **Buang:** hanya setelah memastikan tidak ada pemanggil.
- **Biarkan:** bila tujuannya berbeda; jelaskan alasannya.

Laporkan dalam tabel: Temuan | Lokasi | Keputusan | Alasan. Kerjakan per langkah kecil dan uji setelah tiap penggabungan atau penghapusan.

## 8. Konvensi kode

- Nama dan komentar dalam bahasa Indonesia, ringkas. Tiap berkas diawali komentar tentang perannya.
- Berkas `*.data.js` berisi data saja, tanpa fungsi, dan berkas baru memakai kutip ganda.
- Ikuti gaya berkas di sekitarnya (`var` dan `function` di `app.js` dan `crud.js`). Jangan mencampur gaya dalam satu berkas.
- Jangan menambah variabel global baru. Namespace yang ada: `ui`, `d`, `hitung`, `crud`, `dataset`, `appInfo`, `appModul`, `appCetak`, `menuData`, dan kunci modul (termasuk `cetak`).
- Kolom bertipe `rp` selalu bilangan bulat. Format lewat `ui.uang` dan `ui.tgl`.
- Mode develop: data contoh 2 record per tabel. Lebih dari itu, termasuk data nyata hasil konversi, hanya dengan persetujuan (bagian 14).

## 9. Cara kerja dan format jawaban

- Baca berkas terkait sebelum mengubah. Jangan menebak nama fungsi atau struktur.
- Buat perubahan minimal. Tampilkan hanya berkas yang berubah, dengan ringkasan: apa yang diubah, mengapa, komponen bersama yang dipakai, dan hasil cek duplikasi.
- Tulis dahulu apakah perubahan menyentuh lapisan kerangka atau lapisan proyek (bagian 1). Menyentuh kerangka = beri tahu, karena perlu disalin ke sumber kerangka.
- Uji lewat server statis (`python3 -m http.server`, satu port per proyek), di 390 px dan desktop, tanpa error konsol. Sebutkan bagian yang belum diuji.
- Bila permintaan bertentangan dengan prinsip di atas, sebutkan dan tawarkan alternatif. Bila ambigu, ajukan satu pertanyaan.
- Di luar lingkup kerangka: backend, login dan hak akses, audit trail, upload berkas, ekspor PDF atau Excel (hanya CSV dan Cetak), integrasi API pihak lain. Bila proyek atau aplikasi lama membutuhkannya, tanyakan dahulu.

## 10. Tema warna

- Semua warna lewat variabel tema di `:root` pada `style.css`: `--pColor`, `--pLightColor`, `--pDarkColor`, `--pTextColor`, `--pButtonColor`, `--pPage`, `--gInput`, turunan `--pCard`, `--pBorder`, `--pMuted`, `--pShadow`, dan `--aksi-*`.
- Tema bisa diganti saat aplikasi berjalan (`d.controller.color` menulis variabel lewat `d.setcss`). Karena itu dilarang menulis kode hex baru di CSS maupun JS.
- Perlu warna baru? Tambahkan sebagai variabel di `:root`, turunkan dari variabel tema dengan `color-mix` bila bisa. Warna status (sukses, peringatan, bahaya, netral, info) harus satu set variabel yang dipakai bersama oleh `ui.warna`, badge, chart, dan tombol aksi.
- Tema hanya didefinisikan di `style.css`. `donat/donat.css` adalah pustaka bersama, jangan diubah dan jangan didefinisikan ulang di tempat lain. `cetak/cetak.css` sama: hanya memakai variabel tema, tanpa hex.
- Di JS, pakai `var(--nama)` lewat atribut `style` (di dalam SVG: `style="fill:var(--nama)"`), atau baca dengan `getComputedStyle`. Jangan menyalin nilai hex dari variabel.
- Setelah mengubah warna, periksa keterbacaan teks pada semua latar (kartu, badge, tombol, bar menu).

## 11. Pustaka SVG (`svg/`)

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

## 12. Catatan terbuka (warisan kerangka)

Hal yang belum dirapikan di kerangka dan perlu diputuskan per proyek:

- **Palet status**: warna status (`ui.warna` di `app.js`, `warna` dan `tiles` di `beranda.js`, `--aksi-*` di `style.css`) masih ditulis literal di beberapa tempat. Jadikan satu set variabel status di `:root`.
- **Dua komponen tab**: `ui.tabs`/`ui.tabsFit` (`donat/tabs.css`) dan `ui.tabBar` (`.tabbar` di `style.css`) bertujuan sama.
- **Kunci `localStorage` bersama**: `dataset` dan `datasetVersi` ditulis `donat/donat.js` tanpa awalan. Dua proyek pada origin yang sama (mis. `localhost:8000`) saling menimpa data. Jalankan tiap proyek di port berbeda, atau beri awalan di `donat/donat.js` (pustaka bersama, ubah di sumbernya).
- **Avatar inisial** (`ui.initial`) dan **donat pie** (`d.view.pie`) membuat SVG sendiri, bukan lewat pustaka `svg/`.

## 13. Memperbarui kerangka

- Sumber kerangka = folder `donatjs-kit`. Perbaikan umum (bug `crud.js`, komponen `ui.*`, CSS, ikon) dikerjakan di sana, lalu disalin ke proyek: salin hanya berkas lapisan kerangka (bagian 1), jangan menimpa lapisan proyek.
- Perubahan yang hanya dibutuhkan satu proyek tetap di proyek itu dan dilaporkan sebagai penyimpangan dari kerangka.
- `donat/`, `cetak/`, dan `svg/svg.js`, `svg/svg.css` adalah pustaka bersama lintas proyek: ubah hanya di sumbernya. `svg/svg.data.js` hanya boleh bertambah. Di `index.html`, `cetak/cetak.css` dimuat setelah `style.css` (aturan `@page` bernama harus mengikuti `@page` lanskap laporan; Chromium memakai urutan muat, bukan nama); jangan memindahkannya.
- Catat versi kerangka yang dipakai di `README.md` proyek agar mudah dibandingkan.

## 14. Konversi aplikasi lama ke DonatJS

Berlaku bila bagian "Aplikasi sumber" di bagian 1 terisi. Konversi = memindahkan **perilaku bisnis** ke data kerangka. Kode, markup, CSS, dan pustaka aplikasi lama tidak disalin dan tidak menjadi dependensi (bagian 4). Bila perilaku lama bertentangan dengan prinsip di bagian 2, sebutkan dan tawarkan padanan DonatJS.

**Tahap.** Kerjakan per domain atau modul; satu modul selesai dan teruji sebelum modul berikutnya. Jangan mengerjakan semua sekaligus.

1. **Inventaris.** Baca sumber lama, lalu susun tabel: Entitas | Kolom dan tipe | Relasi | Status dan alur | Halaman | Hitungan | Laporan | Peran. Jangan menebak; butir yang tidak jelas ditandai.
2. **Pemetaan.** Petakan tiap butir dengan tabel di bawah. Pakai komponen bersama (bagian 5 dan 6); jangan membuat berkas JS baru.
3. **Putusan.** Tanyakan dahulu semua butir di luar lingkup (bagian 9) dan semua yang ambigu, dalam satu daftar pertanyaan singkat.
4. **Skema.** `dataset.js` (tabel, tipe, `ref`), `app.data.js`, `menu.data.js`. Naikkan `datasetVersi`.
5. **Hitungan dan laporan.** Rumus lama masuk `hitung.js` (satu sumber, dipakai kolom hitung, laporan, dan beranda). Laporan lama masuk `laporan.js`; variasi laporan = chip. Halaman cetak lama (nota, surat jalan, struk, kwitansi) masuk `appCetak`, satu entri per jenis dokumen.
6. **Data.** Tetap 2 record contoh per tabel selama develop. Pemindahan data nyata hanya dengan persetujuan, lewat skrip sekali jalan di luar kerangka yang menghasilkan isi `data` di `dataset.js`.
7. **Verifikasi kesetaraan.** Bandingkan fitur lama dan baru, lalu laporkan dalam tabel: Fitur lama | Padanan DonatJS | Status (Setara, Disederhanakan, Ditunda, Di luar lingkup) | Catatan. Uji sesuai bagian 9.

**Pemetaan**

| Aplikasi lama | DonatJS |
| --- | --- |
| Tabel database / entitas | Tabel di `dataset.js` (`_T`) |
| Kunci asing | Kolom `ref` (nilai = id tabel induk) |
| Enum, lookup kecil | Kolom `option` |
| Master pendek yang dipakai banyak tabel | Tabel master + `ref` (jangan `option` berulang di banyak tabel) |
| Header dan rincian | `anak` pada entri induk (tab di halaman detail) |
| Status dan alur persetujuan | Kolom `status:option` + `alur` |
| Kolom turunan (total, subtotal, nilai) | `hitung.kol`, `"#nama"` di `cols` |
| Halaman daftar, form, hapus | Satu entri `appModul` + satu entri `menu.data.js`; form dari `tipe` |
| Dropdown atau tab penyaring | Chip filter (otomatis dari `option` / `ref`) |
| Laporan tabel yang dicetak | `lap.controller` + `ui.laporan` (tombol Cetak sudah ada) |
| Tombol Print atau `window.print()` pada halaman tabel | `ui.aksiTabel`; cetak lewat `cetak/tabel/<id>` |
| Dokumen cetak (nota, surat jalan, struk, kwitansi) | Satu entri `appCetak` per jenis; kop dari `appInfo` |
| Dashboard | `beranda.js` |
| Notifikasi | `notif.js` |
| Menu | `menu.data.js` |
| Warna, logo, ikon | Variabel tema `:root` (bagian 10); pustaka `svg/` (bagian 11) |

**Halaman cetak lama**

- Satu halaman HTML cetak lama = satu entri `appCetak`, bukan berkas baru. Halaman yang hanya berbeda isi (judul, kolom, tanda tangan, catatan) menjadi entri berbeda di tabel yang sama; jenis lainnya tampil sebagai chip di halaman cetak.
- Dibuang, tidak dikonversi: prototipe dan salinan identik, salinan dengan data contoh yang tertanam, fungsi tabel dan CSS cetak lama, tombol Print buatan sendiri, dan serah-terima data lewat `localStorage` (data dibaca dari dataset berdasarkan id).
- Halaman cetak yang hanya berisi tabel = laporan: pakai `ui.laporan`.
- Teks tetap (nama, alamat, telepon, rekening, catatan) menjadi data: `appInfo.organisasi`, `appInfo.kop`, `catatan`. Logo organisasi = berkas gambar yang ditunjuk `appInfo.kop.logo`. Periksa ejaan data lama saat memindahkannya (mis. alamat surel atau situs).
- Nilai yang di sumber lama masih tulisan pengganti (placeholder) atau kosong dilaporkan sebagai butir kesetaraan, bukan disalin.

**Aturan data lama**

- Format wajib: `rp` bilangan bulat, `date` `YYYY-MM-DD`, `ref` berisi id tabel induk, `id` bilangan bulat unik per tabel.
- `_T` memberi `id` berurutan mulai 1. Bila id lama harus dipertahankan (dirujuk tabel lain atau dokumen), tulis objek `{ tipe, data }` langsung dengan id asli, dan pastikan semua `ref` memakai id itu.
- Data di `localStorage` (sekitar 5 MB per origin). Untuk data besar, berhenti dan tanyakan dahulu; backend di luar lingkup kerangka.
- Jalankan aplikasi lama dan hasil konversinya di port atau origin berbeda saat membandingkan (kunci `dataset` bersama, bagian 12).

**Jawaban per tahap.** Awali dengan hasil tahap (tabel inventaris, pemetaan, atau kesetaraan), lalu daftar berkas yang berubah, lapisan yang tersentuh, dan butir yang menunggu putusan. Jangan menyatakan konversi selesai sebelum tabel kesetaraan tidak lagi memuat butir tanpa status.
