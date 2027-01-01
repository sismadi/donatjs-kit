/* Konfigurasi aplikasi Sekolah (data saja; tanpa kode). Modul bersama di kit.donat.id membaca berkas ini:
   appInfo = identitas, awalan localStorage, warna status, kop cetak, profil bawaan.
   appAkses = login demo dan peran. appLms = kursus, ujian, sertifikat.
   appModul = halaman daftar. appHitung = kolom hitung. appCetak = rapor dan kwitansi. appLaporan = rekap.
   appBeranda = landing, dashboard, notifikasi. menuData = menu dan rute. Skema tabel ada di sekolah.data.js. */
var appInfo = {
  "nama": "Aplikasi Sekolah",
  "organisasi": "SMA Contoh",
  "deskripsi": "Data siswa, guru, kelas, jadwal, absensi, nilai, SPP, kursus, ujian, dan sertifikat dalam satu aplikasi.",
  "prefix": "sekolahkit",
  "login": true,
  "warna": {
    "Hadir": "#2e9e5b",
    "Izin": "#2b9fc9",
    "Sakit": "#e0a100",
    "Alpa": "#d64545",
    "Belum": "#e0a100",
    "Lunas": "#2e9e5b",
    "Draf": "#8a8f98",
    "Terbit": "#2e9e5b",
    "Belajar": "#2b9fc9",
    "Lulus": "#2e9e5b",
    "Berlaku": "#2e9e5b",
    "Dicabut": "#d64545",
    "Menunggu": "#f2a93b",
    "Dipanggil": "#2d9cdb",
    "Diverifikasi": "#2b9fc9",
    "Diterima": "#2e9e5b",
    "Cadangan": "#e0a100",
    "Ditolak": "#d64545",
    "Draft": "#8a8f98",
    "Final": "#2e9e5b"
  },
  "kop": {
    "logo": "",
    "kota": "Bandung",
    "alamat": [
      "Jl. Pendidikan No. 1, Bandung",
      "Telp 022-0000-0000 | tu@example.com"
    ]
  },
  "profil": {
    "nama": "Tamu",
    "jabatan": "",
    "peran": "Tamu",
    "unit": "SMA Contoh",
    "email": "",
    "telepon": "",
    "bio": ""
  }
};

// HANYA DEMO: login dan hak akses berjalan di peramban, bukan keamanan. Hapus akunDemo sebelum dipakai sungguhan.
// milik = baca dan tulis baris sendiri; lihat = baca baris sendiri saja.
var appAkses = {
  "tb": "pengguna",
  "email": "email",
  "peran": "peran",
  "admin": "admin",
  "bawaan": "siswa",
  "bebas": [
    "beranda/beranda",
    "lms/katalog",
    "lms/kursus",
    "lms/verifikasi",
    "m_antrian/m_antrian",
    "m_unduhan/m_unduhan",
    "m_ppdb/m_ppdb"
  ],
  "aturan": {
    "admin": {
      "menu": "*"
    },
    "guru": {
      "menu": [
        "beranda",
        "profil",
        "m_antrian-m_antrian",
        "m_unduhan-m_unduhan",
        "m_jadwal-m_jadwal",
        "m_absensi-m_absensi",
        "m_nilai-m_nilai",
        "lms-katalog",
        "m_kursus-m_kursus",
        "m_materi-m_materi",
        "m_soal-m_soal",
        "m_peserta-m_peserta",
        "lms-verifikasi",
        "m_mapel-m_mapel",
        "m_rapor-m_rapor"
      ],
      "milik": {
        "absensi": "jadwal_id.guru_id.pengguna_id",
        "nilai": "jadwal_id.guru_id.pengguna_id",
        "kursus": "pengguna_id",
        "materi": "kursus_id.pengguna_id",
        "soal": "kursus_id.pengguna_id",
        "rapor": "guru_id.pengguna_id"
      },
      "lihat": {
        "peserta": "kursus_id.pengguna_id",
        "sertifikat": "kursus_id.pengguna_id",
        "spp": "siswa_id.pengguna_id"
      }
    },
    "siswa": {
      "menu": [
        "beranda",
        "profil",
        "m_antrian-m_antrian",
        "m_unduhan-m_unduhan",
        "m_jadwal-m_jadwal",
        "m_absensi-m_absensi",
        "m_nilai-m_nilai",
        "m_spp-m_spp",
        "lms-katalog",
        "lms-belajar",
        "lms-sertifikat",
        "lms-verifikasi",
        "m_ppdb-m_ppdb",
        "m_seleksi-m_seleksi",
        "m_mapel-m_mapel",
        "m_rapor-m_rapor"
      ],
      "lihat": {
        "siswa": "pengguna_id",
        "absensi": "siswa_id.pengguna_id",
        "nilai": "siswa_id.pengguna_id",
        "spp": "siswa_id.pengguna_id",
        "peserta": "pengguna_id",
        "sertifikat": "pengguna_id",
        "seleksi": "ppdb_id.pengguna_id",
        "rapor": "siswa_id.pengguna_id"
      },
      "milik": {
        "ppdb": "pengguna_id"
      }
    }
  },
  "akunDemo": [
    {
      "peran": "admin",
      "email": "admin@example.com",
      "nama": "Admin Sekolah",
      "password": "admin12345"
    },
    {
      "peran": "guru",
      "email": "guru@example.com",
      "nama": "Rina Wulandari",
      "password": "guru12345"
    },
    {
      "peran": "siswa",
      "email": "siswa@example.com",
      "nama": "Ahmad Fauzi",
      "password": "siswa12345"
    }
  ]
};

// profil mengikuti akun yang masuk; profil publik bawaannya Privat
var profilPublik = {"slug": "slug", "status": "profil", "terbuka": "Publik", "tertutup": "Privat", "bio": "bio"};

var appLms = {"kursus": "kursus", "materi": "materi", "soal": "soal", "peserta": "peserta", "sertifikat": "sertifikat", "terbit": "Terbit", "pelajar": "siswa", "awalan": "CRT-"};

var appModul = {
  "m_antrian": {
    "tb": "antrian",
    "judul": "Antrian",
    "sub": "Antrian layanan; petugas memanggil dan menyelesaikan",
    "cols": [
      "nomor",
      "nama",
      "layanan",
      "tgl",
      "status"
    ],
    "alur": [
      "Menunggu",
      "Dipanggil",
      "Selesai"
    ]
  },
  "m_unduhan": {
    "tb": "unduhan",
    "judul": "Unduhan",
    "sub": "Berkas yang bisa diunduh",
    "kartu": {
      "berkas": "berkas",
      "teks": "uraian",
      "kelompok": "kelompok",
      "kelola": [
        "admin"
      ]
    }
  },
  "m_pengguna": {
    "tb": "pengguna",
    "judul": "Pengguna",
    "sub": "Akun dan peran",
    "cols": [
      "nama",
      "email",
      "peran",
      "status"
    ]
  },
  "m_kursus": {
    "tb": "kursus",
    "judul": "Kelola Kursus",
    "sub": "Status Terbit membuat kursus tampil di katalog",
    "cols": [
      "kode",
      "nama",
      "pengguna_id",
      "lulus",
      "durasi",
      "status"
    ]
  },
  "m_materi": {
    "tb": "materi",
    "judul": "Materi",
    "sub": "Materi per kursus",
    "cols": [
      "kursus_id",
      "urut",
      "nama"
    ]
  },
  "m_soal": {
    "tb": "soal",
    "judul": "Soal Ujian",
    "sub": "Pilihan ganda; kunci A sampai D",
    "cols": [
      "kursus_id",
      "nama",
      "kunci"
    ]
  },
  "m_peserta": {
    "tb": "peserta",
    "judul": "Peserta",
    "sub": "Pendaftaran dan hasil ujian",
    "cols": [
      "pengguna_id",
      "kursus_id",
      "tgl",
      "nilai",
      "status"
    ]
  },
  "m_sertifikat": {
    "tb": "sertifikat",
    "judul": "Data Sertifikat",
    "sub": "Ubah status menjadi Dicabut untuk membatalkan",
    "cols": [
      "nomor",
      "pengguna_id",
      "kursus_id",
      "tgl",
      "nilai",
      "status"
    ]
  },
  "m_siswa": {
    "tb": "siswa",
    "judul": "Siswa",
    "sub": "Data siswa; absensi, nilai, dan SPP ada di tab",
    "cols": [
      "nomor",
      "nama",
      "kelas_id",
      "jk",
      "wali_murid",
      "status"
    ],
    "anak": [
      {
        "tb": "absensi",
        "cols": [
          "tgl",
          "jadwal_id",
          "nama",
          "status"
        ]
      },
      {
        "tb": "nilai",
        "cols": [
          "tgl",
          "jadwal_id",
          "jenis",
          "skor",
          "status"
        ]
      },
      {
        "tb": "spp",
        "cols": [
          "nomor",
          "nama",
          "#tagihan",
          "status"
        ]
      },
      {
        "tb": "rapor",
        "cols": [
          "mapel_id",
          "semester",
          "tahun",
          "skor",
          "status"
        ]
      }
    ]
  },
  "m_guru": {
    "tb": "guru",
    "judul": "Guru",
    "sub": "Data guru dan mata pelajaran"
  },
  "m_kelas": {
    "tb": "kelas",
    "judul": "Kelas",
    "sub": "Rombongan belajar; siswa dan jadwal ada di tab",
    "anak": [
      {
        "tb": "siswa",
        "cols": [
          "nomor",
          "nama",
          "jk",
          "status"
        ]
      },
      {
        "tb": "jadwal",
        "cols": [
          "hari",
          "jam",
          "nama",
          "guru_id",
          "ruang"
        ]
      }
    ]
  },
  "m_jadwal": {
    "tb": "jadwal",
    "judul": "Jadwal",
    "sub": "Jadwal pelajaran per hari",
    "cols": [
      "hari",
      "jam",
      "nama",
      "kelas_id",
      "guru_id",
      "ruang"
    ],
    "filter": [
      "hari",
      "kelas_id",
      "guru_id",
      "status"
    ]
  },
  "m_absensi": {
    "tb": "absensi",
    "judul": "Absensi",
    "sub": "Kehadiran siswa per pertemuan",
    "cols": [
      "tgl",
      "siswa_id",
      "jadwal_id",
      "nama",
      "status"
    ],
    "filter": [
      "status",
      "siswa_id",
      "jadwal_id"
    ]
  },
  "m_nilai": {
    "tb": "nilai",
    "judul": "Nilai",
    "sub": "Nilai tugas, UTS, dan UAS",
    "cols": [
      "tgl",
      "siswa_id",
      "jadwal_id",
      "jenis",
      "skor",
      "status"
    ]
  },
  "m_spp": {
    "tb": "spp",
    "judul": "SPP",
    "sub": "Tagihan dan pembayaran; tombol Lanjut menandai lunas",
    "cols": [
      "nomor",
      "nama",
      "siswa_id",
      "#tagihan",
      "metode",
      "status"
    ],
    "filter": [
      "status",
      "siswa_id",
      "metode"
    ],
    "alur": [
      "Belum",
      "Lunas"
    ]
  },
  "m_ppdb": {
    "tb": "ppdb",
    "judul": "Pendaftaran PPDB",
    "sub": "Formulir calon siswa baru",
    "cols": [
      "nomor",
      "nama",
      "asal_sekolah",
      "jalur",
      "tgl"
    ],
    "filter": [
      "jalur"
    ]
  },
  "m_seleksi": {
    "tb": "seleksi",
    "judul": "Hasil Seleksi PPDB",
    "sub": "Keputusan diisi admin",
    "cols": [
      "tgl",
      "ppdb_id",
      "status",
      "catatan"
    ],
    "filter": [
      "status"
    ]
  },
  "m_mapel": {
    "tb": "mapel",
    "judul": "Mata Pelajaran",
    "sub": "Daftar mata pelajaran dan KKM",
    "cols": [
      "kode",
      "nama",
      "kelompok",
      "kkm",
      "status"
    ]
  },
  "m_rapor": {
    "tb": "rapor",
    "judul": "Rapor",
    "sub": "Nilai akhir per mata pelajaran dan semester",
    "cols": [
      "siswa_id",
      "mapel_id",
      "semester",
      "tahun",
      "skor",
      "status"
    ],
    "filter": [
      "siswa_id",
      "mapel_id",
      "semester",
      "status"
    ]
  }
};

var appHitung = {
  "tagihan": {"tb": "spp", "t": "Tagihan", "kurang": ["nominal", "potongan"]}
};

var appCetak = {
  "sertifikat": {
    "judul": "Sertifikat",
    "tb": "sertifikat",
    "nomor": "nomor",
    "tanggal": "tgl",
    "meta": [
      "nama",
      "kursus_id",
      "nilai",
      "status"
    ],
    "ttd": [
      [
        "Pengajar",
        "",
        ""
      ],
      [
        "Kepala Sekolah",
        "",
        ""
      ]
    ],
    "catatan": [
      "Diberikan atas kelulusan ujian kursus. Sah hanya bila berstatus Berlaku."
    ]
  },
  "rapor": {
    "judul": "Rapor",
    "tb": "siswa",
    "nomor": "nomor",
    "meta": [
      "nama",
      "kelas_id"
    ],
    "anak": {
      "tb": "rapor",
      "cols": [
        "mapel_id",
        "semester",
        "tahun",
        "skor",
        "catatan",
        "status"
      ]
    },
    "ttd": [
      [
        "Orang Tua/Wali",
        "",
        ""
      ],
      [
        "Wali Kelas",
        "",
        ""
      ],
      [
        "Kepala Sekolah",
        "",
        ""
      ]
    ]
  },
  "kwitansi": {
    "judul": "Kwitansi SPP",
    "tb": "spp",
    "nomor": "nomor",
    "tanggal": "tgl",
    "meta": [
      "siswa_id",
      "nama",
      "metode",
      "status"
    ],
    "ringkas": [
      "nominal",
      "potongan",
      "#tagihan"
    ],
    "terbilang": "#tagihan",
    "ttd": [
      [
        "Penyetor",
        "",
        ""
      ],
      [
        "Bendahara",
        "",
        ""
      ]
    ],
    "catatan": [
      "Sah sebagai bukti bayar hanya bila berstatus Lunas."
    ]
  }
};

var appLaporan = {
  "kehadiran": {"judul": "Rekap Absensi", "sub": "Banyak catatan per siswa; chip memilih status kehadiran", "tb": "absensi", "per": "siswa_id", "kolom": [["Pertemuan"]], "chip": "status"},
  "penilaian": {"judul": "Rekap Nilai", "sub": "Banyak dan jumlah skor per siswa; chip memilih jenis penilaian", "tb": "nilai", "per": "siswa_id", "kolom": [["Penilaian"], ["Jumlah Skor", "skor"]], "chip": "jenis"},
  "bulanan": {"judul": "SPP per Bulan", "sub": "Tagihan per bulan; chip memilih status bayar", "tb": "spp", "per": "tgl", "pJudul": "Bulan", "kolom": [["Tagihan"], ["Total", "#tagihan"]], "chip": "status"},
  "rombel": {"judul": "Siswa per Kelas", "sub": "Banyak siswa tiap kelas", "tb": "siswa", "per": "kelas_id", "kolom": [["Siswa"]], "chip": "status"}
};

// aksen warna dan latar hiasan (aksen.js); warna kosong = bawaan palet laut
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
  "peran": {
    "tamu": {
      "nav": {
        "tautan": [
          [
            "Layanan",
            "kelompok"
          ],
          [
            "Alur",
            "alur"
          ]
        ],
        "tombol": [
          "Masuk",
          "auth/login/1"
        ]
      },
      "slides": [
        {
          "kelas": "v0",
          "gen": "manajemen-sekolah/1/scene",
          "art": "edu",
          "pill": "PPDB",
          "judul": "Pendaftaran siswa baru",
          "teks": "Daftar tanpa login, lalu masuk untuk melihat hasil.",
          "tombol": [
            [
              "Daftar PPDB",
              "m_ppdb-m_ppdb"
            ],
            [
              "Lihat Hasil",
              "m_seleksi-m_seleksi"
            ]
          ]
        },
        {
          "kelas": "v0",
          "gen": "manajemen-sekolah/1/scene",
          "art": "edu",
          "judul": "Sekolah dalam satu aplikasi",
          "teks": "{siswa} siswa, {guru} guru, dan {kelas} kelas tercatat.",
          "tombol": [
            [
              "Buka Dashboard",
              "dashboard"
            ],
            [
              "Data Siswa",
              "m_siswa-m_siswa"
            ]
          ]
        },
        {
          "kelas": "v1",
          "gen": "manajemen-sekolah/2/scene",
          "art": "calendar",
          "pill": "Akademik",
          "judul": "Jadwal, absensi, dan nilai",
          "teks": "Catat kehadiran dan nilai langsung dari data siswa.",
          "tombol": [
            [
              "Jadwal",
              "m_jadwal-m_jadwal"
            ],
            [
              "Absensi",
              "m_absensi-m_absensi"
            ]
          ]
        },
        {
          "kelas": "v2",
          "gen": "manajemen-sekolah/3/scene",
          "art": "uang",
          "pill": "Keuangan",
          "judul": "SPP dan kwitansi",
          "teks": "Tagihan, pelunasan, dan kwitansi tercatat dalam satu tempat.",
          "tombol": [
            [
              "Tagihan SPP",
              "m_spp-m_spp"
            ],
            [
              "SPP per Bulan",
              "lap-bulanan"
            ]
          ]
        }
      ]
    },
    "admin": {
      "tunggu": "Belum"
    },
    "guru": {
      "slides": [
        {
          "kelas": "v0",
          "gen": "manajemen-sekolah/1/scene",
          "art": "edu",
          "judul": "Ruang guru",
          "teks": "Jadwal, absensi, nilai, dan kursus Anda.",
          "tombol": [
            [
              "Absensi",
              "m_absensi-m_absensi"
            ],
            [
              "Kelola Kursus",
              "m_kursus-m_kursus"
            ]
          ]
        }
      ],
      "nav": {
        "tautan": [
          [
            "Layanan",
            "kelompok"
          ],
          [
            "Alur",
            "alur"
          ]
        ],
        "tombol": [
          "Profil",
          "profil"
        ]
      },
      "bagian": [
        {
          "tipe": "menu",
          "id": "kelompok",
          "eyebrow": "Layanan",
          "judul": "Kelompok menu",
          "teks": "Pilih kelompok untuk membuka halaman pertamanya; halaman lain ada di menu kiri."
        },
        {
          "tipe": "langkah",
          "id": "alur",
          "eyebrow": "Alur",
          "judul": "Dari materi sampai sertifikat",
          "teks": "Ujian terbuka setelah semua materi selesai.",
          "langkah": [
            [
              "Daftar",
              "Pilih kursus di katalog."
            ],
            [
              "Belajar",
              "Tandai setiap materi selesai."
            ],
            [
              "Ujian",
              "Pilihan ganda berwaktu."
            ],
            [
              "Sertifikat",
              "Terbit bila nilai mencapai batas lulus."
            ]
          ]
        }
      ]
    },
    "siswa": {
      "slides": [
        {
          "kelas": "v0",
          "gen": "manajemen-sekolah/1/scene",
          "art": "edu",
          "judul": "Belajar di sekolah",
          "teks": "Ikuti kursus, kerjakan ujian, dan unduh sertifikat.",
          "tombol": [
            [
              "Katalog Kursus",
              "lms-katalog"
            ],
            [
              "Belajar Saya",
              "lms-belajar"
            ]
          ]
        }
      ],
      "nav": {
        "tautan": [
          [
            "Layanan",
            "kelompok"
          ],
          [
            "Alur",
            "alur"
          ]
        ],
        "tombol": [
          "Profil",
          "profil"
        ]
      },
      "bagian": [
        {
          "tipe": "menu",
          "id": "kelompok",
          "eyebrow": "Layanan",
          "judul": "Kelompok menu",
          "teks": "Pilih kelompok untuk membuka halaman pertamanya; halaman lain ada di menu kiri."
        },
        {
          "tipe": "langkah",
          "id": "alur",
          "eyebrow": "Alur",
          "judul": "Dari materi sampai sertifikat",
          "teks": "Ujian terbuka setelah semua materi selesai.",
          "langkah": [
            [
              "Daftar",
              "Pilih kursus di katalog."
            ],
            [
              "Belajar",
              "Tandai setiap materi selesai."
            ],
            [
              "Ujian",
              "Pilihan ganda berwaktu."
            ],
            [
              "Sertifikat",
              "Terbit bila nilai mencapai batas lulus."
            ]
          ]
        }
      ]
    }
  },
  "istilah": "Administrasi",
  "tunggu": "-",
  "tungguTeks": "belum lunas",
  "tema": {
    "palet": "laut",
    "font": "sans",
    "sudut": "bulat",
    "kartu": "bayangan"
  },
  "hero": {
    "layout": "foto",
    "gen": "manajemen-sekolah/0/scene",
    "gelap": 0.6,
    "tinggi": 460,
    "tinggiPonsel": 560
  },
  "gerak": {
    "hero": "geser",
    "kartu": "angkat"
  },
  "ikonOpasitas": 0.12,
  "logo": "donat",
  "detik": 7,
  "slides": [
    {
      "kelas": "v0",
      "gen": "manajemen-sekolah/1/scene",
      "art": "edu",
      "judul": "Sekolah dalam satu aplikasi",
      "teks": "{siswa} siswa, {guru} guru, dan {kelas} kelas tercatat.",
      "tombol": [
        [
          "Buka Dashboard",
          "dashboard"
        ],
        [
          "Data Siswa",
          "m_siswa-m_siswa"
        ]
      ]
    },
    {
      "kelas": "v1",
      "gen": "manajemen-sekolah/2/scene",
      "art": "calendar",
      "pill": "Akademik",
      "judul": "Jadwal, absensi, dan nilai",
      "teks": "Catat kehadiran dan nilai langsung dari data siswa.",
      "tombol": [
        [
          "Jadwal",
          "m_jadwal-m_jadwal"
        ],
        [
          "Absensi",
          "m_absensi-m_absensi"
        ]
      ]
    },
    {
      "kelas": "v2",
      "gen": "manajemen-sekolah/3/scene",
      "art": "uang",
      "pill": "Keuangan",
      "judul": "SPP dan kwitansi",
      "teks": "Tagihan, pelunasan, dan kwitansi tercatat dalam satu tempat.",
      "tombol": [
        [
          "Tagihan SPP",
          "m_spp-m_spp"
        ],
        [
          "SPP per Bulan",
          "lap-bulanan"
        ]
      ]
    }
  ],
  "kpi": [
    {
      "nama": "Siswa",
      "icon": "edu",
      "tb": "siswa",
      "saring": {
        "status": "Aktif"
      }
    },
    {
      "nama": "Guru",
      "icon": "person",
      "tb": "guru",
      "saring": {
        "status": "Aktif"
      }
    },
    {
      "nama": "Kelas",
      "icon": "database",
      "tb": "kelas",
      "saring": {
        "status": "Aktif"
      }
    },
    {
      "nama": "Jadwal",
      "icon": "calendar",
      "tb": "jadwal",
      "saring": {
        "status": "Aktif"
      }
    }
  ],
  "kpi2": [
    {
      "nama": "SPP Belum Lunas",
      "icon": "bel",
      "tunggu": 1
    },
    {
      "nama": "Tunggakan SPP",
      "icon": "dompet",
      "tb": "spp",
      "jumlah": "#tagihan",
      "saring": {
        "status": "Belum"
      }
    },
    {
      "nama": "SPP Diterima",
      "icon": "uang",
      "tb": "spp",
      "jumlah": "#tagihan",
      "saring": {
        "status": "Lunas"
      }
    },
    {
      "nama": "Catatan Alpa",
      "icon": "check",
      "tb": "absensi",
      "saring": {
        "status": "Alpa"
      }
    }
  ],
  "bar": {
    "judul": "Tagihan SPP per Bulan (Rp ribu)",
    "tb": "spp",
    "per": "tgl",
    "jumlah": "#tagihan",
    "bagi": 1000,
    "satuan": "ribu"
  },
  "terbaru": {
    "tb": "spp",
    "tgl": "tgl",
    "kolom": [
      "tgl",
      "nomor",
      "siswa_id",
      "#tagihan"
    ]
  },
  "nav": {
    "tautan": [
      [
        "Layanan",
        "kelompok"
      ],
      [
        "Alur",
        "alur"
      ]
    ],
    "tombol": [
      "Dashboard",
      "dashboard"
    ]
  },
  "bagian": [
    {
      "tipe": "kpi"
    },
    {
      "tipe": "menu",
      "id": "kelompok",
      "eyebrow": "Layanan",
      "judul": "Kelompok menu",
      "teks": "Pilih kelompok untuk membuka halaman pertamanya; halaman lain ada di menu kiri."
    },
    {"tipe": "kartu", "id": "fitur", "eyebrow": "Fitur", "judul": "Yang bisa dikerjakan", "kolom": 3, "item": [{"ikon": "edu", "judul": "Data akademik", "teks": "Siswa, guru, kelas, dan jadwal dalam satu tempat."}, {"ikon": "check", "judul": "Absensi dan nilai", "teks": "Dicatat langsung dari data siswa."}, {"ikon": "struk", "judul": "SPP dan kwitansi", "teks": "Tagihan, pelunasan, dan cetak kwitansi."}]},
    {
      "tipe": "langkah",
      "id": "alur",
      "eyebrow": "Alur",
      "judul": "Dari data siswa sampai laporan",
      "teks": "Data dicatat sekali lalu dipakai rapor, kwitansi, laporan, dan dashboard.",
      "langkah": [
        [
          "Master",
          "Guru, kelas, dan siswa."
        ],
        [
          "Akademik",
          "Jadwal, absensi, dan nilai."
        ],
        [
          "SPP",
          "Tagihan, pelunasan, dan kwitansi."
        ],
        [
          "Laporan",
          "Rekap absensi, nilai, dan SPP."
        ]
      ]
    },
    {"tipe": "faq", "id": "tanya", "eyebrow": "FAQ", "judul": "Pertanyaan umum", "item": [["Data disimpan di mana?", "Di peramban perangkat ini (localStorage). Data tidak disinkronkan ke perangkat lain."], ["Apa yang bisa dilihat tamu?", "Halaman yang terbuka tanpa login; halaman lain perlu masuk."], ["Apakah login ini aman?", "Login hanya untuk demo dan prototipe, bukan pengaman data sungguhan."]]},
    {
      "tipe": "cta",
      "id": "mulai",
      "ikon": "donat",
      "judul": "Mulai dari ringkasan hari ini",
      "teks": "Lihat tagihan SPP yang belum lunas dan angka terbaru.",
      "tombol": [
        [
          "Buka Dashboard",
          "dashboard"
        ],
        [
          "Profil",
          "profil"
        ]
      ]
    }
  ]
};

var menuData = {
  "rute": {
    "m_antrian-m_antrian": "m_antrian/m_antrian/1",
    "m_unduhan-m_unduhan": "m_unduhan/m_unduhan/1",
    "lms-katalog": "lms/katalog/1",
    "lms-belajar": "lms/belajar/saya",
    "lms-sertifikat": "lms/sertifikat/1",
    "lms-verifikasi": "lms/verifikasi/1",
    "lms-akun": "lms/akun/1",
    "m_pengguna-m_pengguna": "m_pengguna/m_pengguna/1",
    "m_kursus-m_kursus": "m_kursus/m_kursus/1",
    "m_materi-m_materi": "m_materi/m_materi/1",
    "m_soal-m_soal": "m_soal/m_soal/1",
    "m_peserta-m_peserta": "m_peserta/m_peserta/1",
    "m_sertifikat-m_sertifikat": "m_sertifikat/m_sertifikat/1",
    "beranda": "beranda/beranda/1",
    "dashboard": "beranda/dashboard/1",
    "profil": "beranda/profil/1",
    "m_siswa-m_siswa": "m_siswa/m_siswa/1",
    "m_guru-m_guru": "m_guru/m_guru/1",
    "m_kelas-m_kelas": "m_kelas/m_kelas/1",
    "m_jadwal-m_jadwal": "m_jadwal/m_jadwal/1",
    "m_absensi-m_absensi": "m_absensi/m_absensi/1",
    "m_nilai-m_nilai": "m_nilai/m_nilai/1",
    "m_spp-m_spp": "m_spp/m_spp/1",
    "lap-kehadiran": "lap/kehadiran/semua",
    "lap-penilaian": "lap/penilaian/semua",
    "lap-bulanan": "lap/bulanan/semua",
    "lap-rombel": "lap/rombel/semua",
    "m_ppdb-m_ppdb": "m_ppdb/m_ppdb/1",
    "m_seleksi-m_seleksi": "m_seleksi/m_seleksi/1",
    "m_mapel-m_mapel": "m_mapel/m_mapel/1",
    "m_rapor-m_rapor": "m_rapor/m_rapor/1"
  },
  "nav": [
    {
      "id": 1,
      "parent_id": 0,
      "slot": 1,
      "nama": "Beranda",
      "singkat": "Beranda",
      "deskripsi": "",
      "url": "beranda",
      "ikon": "house"
    },
    {
      "id": 2,
      "parent_id": 0,
      "slot": 4,
      "nama": "Dashboard",
      "singkat": "Dashboard",
      "deskripsi": "Ringkasan data",
      "url": "dashboard",
      "ikon": "menu"
    },
    {
      "id": 40,
      "parent_id": 0,
      "slot": 2,
      "nama": "Layanan",
      "singkat": "Layanan",
      "deskripsi": "",
      "url": "",
      "ikon": "download"
    },
    {
      "id": 41,
      "parent_id": 40,
      "nama": "Antrian",
      "singkat": "Antrian",
      "deskripsi": "Antrian layanan",
      "url": "m_antrian-m_antrian",
      "ikon": ""
    },
    {
      "id": 42,
      "parent_id": 40,
      "nama": "Unduhan",
      "singkat": "Unduhan",
      "deskripsi": "Berkas yang bisa diunduh",
      "url": "m_unduhan-m_unduhan",
      "ikon": ""
    },
    {
      "id": 3,
      "parent_id": 0,
      "slot": 2,
      "nama": "Data Master",
      "singkat": "Master",
      "deskripsi": "",
      "url": "",
      "ikon": "database"
    },
    {
      "id": 4,
      "parent_id": 3,
      "nama": "Siswa",
      "singkat": "Siswa",
      "deskripsi": "Data siswa",
      "url": "m_siswa-m_siswa",
      "ikon": ""
    },
    {
      "id": 5,
      "parent_id": 3,
      "nama": "Guru",
      "singkat": "Guru",
      "deskripsi": "Data guru",
      "url": "m_guru-m_guru",
      "ikon": ""
    },
    {
      "id": 6,
      "parent_id": 3,
      "nama": "Kelas",
      "singkat": "Kelas",
      "deskripsi": "Rombongan belajar",
      "url": "m_kelas-m_kelas",
      "ikon": ""
    },
    {
      "id": 7,
      "parent_id": 0,
      "slot": 3,
      "nama": "Akademik",
      "singkat": "Akademik",
      "deskripsi": "",
      "url": "",
      "ikon": "edu"
    },
    {
      "id": 8,
      "parent_id": 7,
      "nama": "Jadwal",
      "singkat": "Jadwal",
      "deskripsi": "Jadwal pelajaran",
      "url": "m_jadwal-m_jadwal",
      "ikon": ""
    },
    {
      "id": 9,
      "parent_id": 7,
      "nama": "Absensi",
      "singkat": "Absensi",
      "deskripsi": "Kehadiran siswa",
      "url": "m_absensi-m_absensi",
      "ikon": ""
    },
    {
      "id": 10,
      "parent_id": 7,
      "nama": "Nilai",
      "singkat": "Nilai",
      "deskripsi": "Tugas, UTS, dan UAS",
      "url": "m_nilai-m_nilai",
      "ikon": ""
    },
    {
      "id": 11,
      "parent_id": 0,
      "slot": 4,
      "nama": "SPP",
      "singkat": "SPP",
      "deskripsi": "Tagihan dan pembayaran",
      "url": "m_spp-m_spp",
      "ikon": "uang"
    },
    {
      "id": 12,
      "parent_id": 0,
      "slot": 4,
      "nama": "Laporan",
      "singkat": "Laporan",
      "deskripsi": "",
      "url": "",
      "ikon": "chart"
    },
    {
      "id": 13,
      "parent_id": 12,
      "nama": "Rekap Absensi",
      "singkat": "Absensi",
      "deskripsi": "Kehadiran per siswa",
      "url": "lap-kehadiran",
      "ikon": ""
    },
    {
      "id": 14,
      "parent_id": 12,
      "nama": "Rekap Nilai",
      "singkat": "Nilai",
      "deskripsi": "Skor per siswa",
      "url": "lap-penilaian",
      "ikon": ""
    },
    {
      "id": 15,
      "parent_id": 12,
      "nama": "SPP per Bulan",
      "singkat": "SPP",
      "deskripsi": "Tagihan per bulan",
      "url": "lap-bulanan",
      "ikon": ""
    },
    {
      "id": 16,
      "parent_id": 12,
      "nama": "Siswa per Kelas",
      "singkat": "Kelas",
      "deskripsi": "Banyak siswa",
      "url": "lap-rombel",
      "ikon": ""
    },
    {
      "id": 20,
      "parent_id": 0,
      "slot": 4,
      "nama": "Kursus",
      "singkat": "Kursus",
      "deskripsi": "",
      "url": "",
      "ikon": "buku"
    },
    {
      "id": 21,
      "parent_id": 20,
      "nama": "Katalog Kursus",
      "singkat": "Katalog",
      "deskripsi": "Kursus yang sudah terbit",
      "url": "lms-katalog",
      "ikon": ""
    },
    {
      "id": 22,
      "parent_id": 20,
      "nama": "Belajar Saya",
      "singkat": "Belajar",
      "deskripsi": "Kursus yang diikuti",
      "url": "lms-belajar",
      "ikon": ""
    },
    {
      "id": 23,
      "parent_id": 20,
      "nama": "Sertifikat Saya",
      "singkat": "Sertifikat",
      "deskripsi": "Cetak sertifikat",
      "url": "lms-sertifikat",
      "ikon": ""
    },
    {
      "id": 24,
      "parent_id": 20,
      "nama": "Kelola Kursus",
      "singkat": "Kelola",
      "deskripsi": "Data kursus",
      "url": "m_kursus-m_kursus",
      "ikon": ""
    },
    {
      "id": 25,
      "parent_id": 20,
      "nama": "Materi",
      "singkat": "Materi",
      "deskripsi": "Materi kursus",
      "url": "m_materi-m_materi",
      "ikon": ""
    },
    {
      "id": 26,
      "parent_id": 20,
      "nama": "Soal Ujian",
      "singkat": "Soal",
      "deskripsi": "Bank soal",
      "url": "m_soal-m_soal",
      "ikon": ""
    },
    {
      "id": 27,
      "parent_id": 20,
      "nama": "Peserta",
      "singkat": "Peserta",
      "deskripsi": "Hasil ujian",
      "url": "m_peserta-m_peserta",
      "ikon": ""
    },
    {
      "id": 28,
      "parent_id": 20,
      "nama": "Data Sertifikat",
      "singkat": "Terbitan",
      "deskripsi": "Semua sertifikat",
      "url": "m_sertifikat-m_sertifikat",
      "ikon": ""
    },
    {
      "id": 29,
      "parent_id": 20,
      "nama": "Verifikasi",
      "singkat": "Verifikasi",
      "deskripsi": "Periksa nomor sertifikat",
      "url": "lms-verifikasi",
      "ikon": ""
    },
    {
      "id": 30,
      "parent_id": 3,
      "nama": "Pengguna",
      "singkat": "Pengguna",
      "deskripsi": "Akun dan peran",
      "url": "m_pengguna-m_pengguna",
      "ikon": ""
    },
    {
      "id": 31,
      "parent_id": 3,
      "nama": "Sandi Akun",
      "singkat": "Sandi",
      "deskripsi": "Setel kata sandi",
      "url": "lms-akun",
      "ikon": ""
    },
    {
      "id": 17,
      "parent_id": 0,
      "slot": 5,
      "nama": "Profil",
      "singkat": "Profil",
      "deskripsi": "Akun dan hak akses",
      "url": "profil",
      "ikon": "person"
    },
    {
      "id": 50,
      "parent_id": 0,
      "nama": "PPDB",
      "singkat": "PPDB",
      "deskripsi": "",
      "url": "",
      "ikon": "edu",
      "slot": 2
    },
    {
      "id": 51,
      "parent_id": 50,
      "nama": "Daftar PPDB",
      "singkat": "Daftar",
      "deskripsi": "Pendaftaran",
      "url": "m_ppdb-m_ppdb",
      "ikon": ""
    },
    {
      "id": 52,
      "parent_id": 50,
      "nama": "Hasil Seleksi",
      "singkat": "Seleksi",
      "deskripsi": "Hasil Seleksi",
      "url": "m_seleksi-m_seleksi",
      "ikon": ""
    },
    {
      "id": 53,
      "parent_id": 3,
      "nama": "Mata Pelajaran",
      "singkat": "Pelajaran",
      "deskripsi": "Mata Pelajaran",
      "url": "m_mapel-m_mapel",
      "ikon": ""
    },
    {
      "id": 54,
      "parent_id": 7,
      "nama": "Rapor",
      "singkat": "Rapor",
      "deskripsi": "Rapor",
      "url": "m_rapor-m_rapor",
      "ikon": ""
    }
  ]
};

// PPDB untuk tamu: halaman m_ppdb (komponen bersama) dengan input di drawer. Satu-satunya kode di berkas ini,
// karena crud.js menolak penulisan tanpa login. Pengguna yang sudah masuk memakai m_ppdb bawaan.
document.addEventListener('DOMContentLoaded', function() {
    var M = window.m_ppdb, C = M.controller, asli = { lihat: C.lihat, draw: C.draw, detail: C.detail };
    // tabel publik: tanpa telepon, tanggal lahir, wali; nama disamarkan; baris tidak bisa diklik; tanpa ekspor
    var rows = function() {
        return ui.baris('ppdb').map(function(r) {
            var nama = String(r.nama).split(' ').map(function(w) { return w.charAt(0) + w.slice(1).replace(/./g, '*'); }).join(' ');
            return { id: r.id, nomor: r.nomor, nama: nama, jalur: r.jalur, tgl: r.tgl };
        });
    };
    var bar = function() { return { fn: 'm_ppdb.controller.filter', st: M.st.f, l: M.st.list, defs: [], rows: rows, kolom: ['nomor'], cari: { fn: 'm_ppdb.controller.kset', ph: 'Cari nomor pendaftaran' }, drawer: true, ringkas: true }; };

    C.detail = function(p) { if (auth.session()) { return asli.detail(p); } C.lihat(); };
    C.lihat = function() {
        if (auth.session()) { return asli.lihat(); }
        d.gebi('content').innerHTML = ui.listPage(ui.head('PPDB', 'Daftar tanpa login; hasil seleksi dilihat setelah masuk'),
            '<div class="bar-tabel" style="flex-basis:100%">' + ui.filter(bar()) + ui.btn('Daftar PPDB', 'plus', 'm_ppdb.controller.daftar()', true) + '</div>', menu.subnav());
        ui.tabsFit(); C.draw();
    };
    C.draw = function() {
        if (auth.session()) { return asli.draw(); }
        ui.filter(bar(), true);
        ui.list({ rows: ui.filterRows(rows(), [], M.st.f, M.st.list.q, ['nomor']), l: M.st.list, cols: ui.kolom('ppdb', ['nomor', 'nama', 'jalur', 'tgl']), go: 'm_ppdb.controller.go' });
    };
    C.daftar = function() {
        var pilih = function(k, label) {
            var isi = String(ui.tipe('ppdb', k).arr).split(',').map(function(o) { return { id: o }; });
            return '<div class="au-field"><label for="pp_' + k + '">' + label + '</label><select class="input" id="pp_' + k + '" name="' + k + '">' + ui.opt(isi, '', function(x) { return x.id; }) + '</select></div>';
        };
        var isian = function(k, label, type) { return auth.field(k, label, type || 'text', 'off'); };
        d.sidePanel('Daftar PPDB', '<form id="pp-form" class="au-form" novalidate onsubmit="return m_ppdb.controller.kirim(event)">' +
            '<div id="au-msg" class="au-msg" role="alert" aria-live="polite"></div>' +
            isian('nama', 'Nama calon siswa') + pilih('jk', 'Jenis kelamin (L/P)') + isian('tgl_lahir', 'Tanggal lahir', 'date') + isian('asal_sekolah', 'Asal sekolah') +
            pilih('jalur', 'Jalur') + isian('wali_murid', 'Nama orang tua/wali') + isian('telepon', 'Telepon', 'tel') +
            auth.field('au-email', 'Email untuk akun', 'email', 'username') +
            auth.field('au-pw', 'Password (min. 8, huruf dan angka)', 'password', 'new-password', 'data-pw="1"') +
            auth.field('au-pw2', 'Ulangi password', 'password', 'new-password', 'data-pw="1"') +
            auth.showPw() + auth.capField() +
            ui.barBawah('<button type="submit" class="' + css.button + '" data-action="Add">Daftar</button>' + ui.btn('Batal', 'x', 'd.closePanel()', true, 'Cancel')) + '</form>');
        ui.gambar();
    };
    // isi drawer dibuang sebelum halaman Masuk/Daftar digambar, agar id au-* tidak ganda
    var buang = function() { var f = d.gebi('pp-form'); if (f) { f.remove(); } };
    var shell = auth.shell;
    auth.shell = function() { buang(); return shell.apply(auth, arguments); };

    var sibuk = false;
    var proses = async function(form) {
        await auth.siap;
        var o = {}; new FormData(form).forEach(function(v, k) { o[k] = String(v).trim(); });
        var email = String(o['au-email']).toLowerCase(), pw = d.gebi('au-pw').value;
        var wajib = ['nama', 'tgl_lahir', 'asal_sekolah', 'wali_murid', 'telepon'];
        if (wajib.some(function(k) { return !o[k]; })) { return auth.msg('Lengkapi semua isian.'); }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { return auth.msg('Format email tidak valid.'); }
        if (!auth.cekPw(pw, d.gebi('au-pw2').value) || !auth.checkCap()) { return; }
        var users = auth.users();
        var sama = function(x) { return String(x.email).toLowerCase() === email; };
        if (users.some(sama) || ui.baris(appAkses.tb).some(sama)) { auth.refreshCap(); return auth.msg('Email sudah terdaftar. Masuk, lalu buka menu PPDB.'); }
        var salt = auth.rand(16);
        users.push({ name: o.nama, email: email, salt: salt, hash: await auth.hash(pw, salt), at: Date.now() });
        if (!auth.db.set('auth_users', users)) { return auth.msg('Penyimpanan penuh, akun gagal dibuat.'); }
        auth.buatPengguna(o.nama, email, function() {
            var urut = ui.baris('ppdb').reduce(function(n, r) { return Math.max(n, Number(String(r.nomor).split('-')[1]) || 0); }, 0) + 1;
            var baru = ui.kosong('ppdb'); delete baru.id;
            Object.keys(baru).forEach(function(k) { if (o[k]) { baru[k] = o[k]; } });
            Object.assign(baru, { nomor: 'PPDB-' + ('00' + urut).slice(-3), pengguna_id: ui.baris(appAkses.tb).filter(sama)[0].id, tgl: auth.hariIni() });
            auth.tulis(function() {
                d.service.req({ t: 'ppdb', mod: 'create', data: baru, id: 0 }, function() {
                    buang(); d.closePanel();
                    auth.flash = 'Pendaftaran ' + baru.nomor + ' tersimpan. Masuk untuk melihat hasil di menu PPDB.';
                    navigate('auth/login/1');
                });
            });
        });
    };
    C.kirim = function(ev) {
        ev.preventDefault();
        if (!sibuk) {
            sibuk = true;
            proses(ev.target).catch(function(e) { console.error(e); auth.msg('Pendaftaran gagal. Coba lagi.'); }).then(function() { sibuk = false; });
        }
        return false;
    };
});
