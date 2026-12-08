#### Gerak (parallax dan interaksi)

Opsional; tanpa `gerak` tampilan landing tidak berubah. Nilai di luar daftar diabaikan. Semua efek mati otomatis bila pengguna memakai `prefers-reduced-motion: reduce`.

```json
"gerak": {"hero": "geser", "latar": "geser", "kartu": "angkat"}
```

| Kunci | Nilai | Efek |
| --- | --- | --- |
| `gerak.hero` | `geser` | foto hero (layout `foto`) dan ikon latar hero (`ikonPos`) bergeser lebih lambat dari gulir |
| `gerak.latar` | `geser` | ikon latar bagian (`latar`) bergeser berbeda dari isi bagian |
| `gerak.kartu` | `angkat` | kartu miring (maks 4 derajat) dan terangkat 4 px mengikuti kursor; hanya mouse, kartu simulasi dikecualikan |

Catatan: `gerak.hero` mengubah foto hero menjadi 130% tinggi slide (dipotong tepi) agar tidak ada celah saat bergeser. Belum diuji di peramban.
