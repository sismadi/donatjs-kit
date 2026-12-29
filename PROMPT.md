# Prompt membuat aplikasi baru

Salin, isi bagian dalam kurung, lalu kirim ke AI. Bila AI tidak bisa membuka tautan, lampirkan kelima berkas itu.

```
Bangun aplikasi [sekolah] dengan DonatJS Kit.

BACA DULU, seluruhnya, sebelum menulis kode:
1. https://raw.githubusercontent.com/sismadi/donatjs-kit/main/INSTRUKSI.md
2. https://raw.githubusercontent.com/sismadi/donatjs-kit/main/README.md
3. https://raw.githubusercontent.com/sismadi/donatjs-kit/main/kasir/index.html
4. https://raw.githubusercontent.com/sismadi/donatjs-kit/main/kasir/config.js
5. https://raw.githubusercontent.com/sismadi/donatjs-kit/main/kasir/kasir.data.js
Bila salah satu tidak bisa dibuka, BERHENTI dan minta saya melampirkannya. Jangan menebak.

DOMAIN
- Pengguna: [admin sekolah, guru]
- Modul: [siswa, guru, kelas, mapel, jadwal, absensi, nilai, SPP]
- Alur status: [SPP: Belum Bayar > Lunas]
- Dokumen cetak: [rapor, kwitansi SPP]
- Laporan: [SPP per bulan, siswa per kelas]
- Nama organisasi dan kota: [SMP Contoh, Tangerang]

HASIL: tepat 3 berkas lengkap dan siap pakai: index.html, config.js, [sekolah].data.js.
- index.html ditulis utuh dari kasir/index.html. Ubah hanya title, meta, teks sidebar, dan nama berkas data. Jangan menyuruh saya menyalin atau mengedit sendiri.
- Pakai hanya kunci config, tipe kolom, dan nama ikon yang ada di contoh, README, atau svg/svg.data.js.
- 2 record contoh per tabel, semua ref menunjuk id yang ada. appInfo.prefix unik. Ganti semua sisa teks dan data kasir.

SEBELUM MENYERAHKAN, periksa dan laporkan hasilnya:
- node --check untuk config.js dan [sekolah].data.js
- setiap ref, cols, "#hitungan", dan url menu punya pasangan
- bila bisa menjalankan peramban: buka setiap rute di desktop dan 390 px tanpa error konsol; bila tidak, tulis "belum diuji di peramban"

Kebutuhan yang tidak didukung kit (mis. rata-rata nilai, login sungguhan) sebutkan di awal beserta alternatifnya, jangan diam-diam dilewati.
```
