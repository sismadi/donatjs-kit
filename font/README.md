# DonatFont

Font grotesk tebal untuk judul landing. Bentuk huruf digambar lewat kode di `build.py`; gayanya terinspirasi Bricolage Grotesque,
dan lebar serta spasi huruf dan angka diukur dari font itu. Dipasang lewat `@font-face` di `landing.css`.

## Build (hanya saat mengubah huruf; aplikasi tidak butuh apa pun)
    pip install fonttools skia-pathops brotli
    python font/build.py

Ubah bentuk huruf hanya di `build.py`, lalu lihat hasil rendernya (cacat sambungan tidak memunculkan error). Jangan menyalin outline font lain.
Setelah build, naikkan `?v=` pada `landing.css` di `index.html`.

## Cakupan (v0.500)
Huruf, angka, seluruh tanda baca ASCII, tanda kutip lengkung, pisah, elipsis, × ÷ ° · •, huruf beraksen Latin yang umum, dan kerning.

Lengkung b d p q n h m u r meruncing di batang: tebal titik temu = `RUNCING` (5% lebar badan b) di `build.py`.

## Belum
- Hanya satu tebal (dipakai untuk 600-800). Aksara di luar daftar di atas (misalnya Å Ø ß €) memakai font cadangan.
- Lisensi DonatFont belum ditentukan.
