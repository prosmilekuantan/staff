# Bobby Dental Works: templat carousel (1080 x 1350)

Untuk IG @bobbydentalworks. Audience: dentist. Jangan lukis design baru, guna `bina.py`.

## Cara guna

1. Letak gambar kes dan `kes.json` dalam satu folder kerja (bukan dalam repo ni, sebab repo ni awam).
2. `python3 bina.py kes.json hasil`
3. Kalau keluar `TEKS TERLALU PANJANG`, pendekkan teks. Jangan kecilkan font.
4. Tengok setiap slide sebelum hantar.

## Susunan slide

| # | jenis | Isi |
|---|---|---|
| 1 | `kulit` | Before dan after senyuman, mata ditutup. Tajuk pendek + sub (cth: Single day 4 units printed veneers) |
| 2 | `sejarah` | Case history + **gambar side view**. Maksimum 3 perenggan pendek |
| 3 | `analisis` | Pre-op analysis: 2 hingga 5 point |
| 4 | `analisis` | Proposed tx plan atau Clinical strategy |
| 5-7 | `dua` | Dua gambar setiap slide: The prep, The design, Try-in, Cemented, Staining, Finished. Sebut bahan dan shade |
| 8 | `dua` | Pre-op dan post-op sudut sama |
| 9 | `kajian` | Evidence: satu kajian, satu graf, kemudian In this case |
| 10 | `tip` | 2 hingga 4 chairside tips + satu soalan untuk dentist |

IG terima 20 slide, tapi 10 dah cukup. Buang slide yang tiada gambar. Jangan reka langkah, bahan atau shade: tanya Dr Asyraf.

## Gambar

- Crop, pusing dan cahaya sahaja. Jangan guna AI untuk ubah gigi, gusi atau muka.
- Side view: default crop bawah mata (hidung, bibir, gigi). Tunjuk mata hanya kalau Dr Asyraf sahkan pesakit izinkan muka.
- Jangan letak nama pesakit, nama fail pun.

## Kajian

- Cari satu kajian yang jawab soalan klinikal kes ni. Utamakan systematic review atau clinical trial, kemudian baru in vitro.
- Buka sumber asal atau abstract dan semak setiap nombor. Jangan tulis dari ingatan.
- Rujukan mesti ada: pengarang, jurnal, tahun, muka surat, jenis kajian dan saiz sampel.
- Beza yang tak signifikan mesti ditulis tak signifikan. Kalau teknik atau bahan kes ni tak diuji dalam kajian tu, tulis terus terang.
- Beri link kajian dalam chat supaya Dr Asyraf boleh semak.

## Caption

English santai macam dentist cerita kepada dentist. Baris pertama = hook. Kemudian: masalah, satu keputusan klinikal dan sebabnya, bahan, satu soalan. Rujukan di bawah. 5 hingga 8 hashtag. Tag jenama hanya kalau bahan tu betul-betul digunakan. Tiada harga, tiada janji hasil.

## Contoh kes.json

```json
{"slide": [
 {"jenis": "kulit", "tajuk": "Smile makeover", "sub": "Single day 4 units printed veneers", "before": "a.jpg", "after": {"fail": "b.jpg", "fokus": "50% 30%", "zum": 1.1}},
 {"jenis": "sejarah", "teks": ["Previous ortho", "Has a function in a month"], "sisi": "sisi.jpg", "bawah": true},
 {"jenis": "analisis", "gambar": ["pre.jpg"], "blok": [{"tajuk": "Pre-op analysis", "teks": ["1. Canted midline", "2. Uneven gumline"]}]},
 {"jenis": "dua", "langkah": [{"tajuk": "The prep", "gambar": "p.jpg", "teks": "Scanned under retraction cord"}, {"tajuk": "The design", "gambar": "d.jpg", "teks": "Midline corrected in exocad"}]},
 {"jenis": "kajian", "soalan": "How tilted can a midline be?", "unit": "°", "bar": [{"nama": "Orthodontist", "nilai": 6.4, "utama": true}, {"nama": "Layperson", "nilai": 10, "label": "10.0"}], "rumusan": "Mean acceptable tilt, female smile", "kes": ["Pre-op: about 8° on photo"], "rujukan": "50 orthodontists, 50 laypeople\nThomas JL et al. Angle Orthod 2003;73:359-364"},
 {"jenis": "tip", "tip": ["Mark the midline on a photo first"], "soalan": "Ortho first, or veneers?"}
]}
```

`sejarah` dengan `"bawah": true`: side view yang dah dicrop bawah mata duduk di kanan bawah. Tanpa `bawah`: gambar penuh di kanan.
