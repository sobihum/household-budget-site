# Tally & Thyme v2 — Build Report

**Verdict: v2 DIBANGUN.** Lever konkret vs papan atas, selesai dan terverifikasi
penuh jauh sebelum tutup (29 Nov 21:57 WIB). Belum di-push / belum di-submit —
itu urusan parent (push) dan submitter (submit). v1 (submission
`01a2223e-7d19-76a7-b723-40c2983e3bb0`, repo @ `d7d6517`) tetap bisa dipulihkan
lewat `makefun final` bila v2 nanti skornya lebih rendah (aturan Force_Last).

## 1. Bukti papan atas (ronde 3, dinilai 28 Nov 21:09 WIB)

- Kami: **rank 460 dari 7.111, skor 567.826** (56,7826%). Tetangga 455–465
  berjarak 0,1–0,17 poin saja — klaster sangat rapat.
- Board hanya menampilkan ±5 entri, jadi top-10 tidak terlihat. Yang terlihat:
  sampel acak 8 entri rank 51–100 (endpoint `rounds/sample`, artefak publik
  berupa screenshot — hanya dilihat sebagai referensi strategi, tidak ada kode
  yang disalin; semua kode v2 tulisan sendiri):
  - Porchlight (@risky) — safe-to-spend, spending pace, payday runway,
    bill radar, leak finder, cashflow 12 bulan.
  - Pennywell (@nabil-naufal) — 9 halaman, safe-to-spend harian, net worth +
    sparkline, "move money", kalender tagihan.
  - Hearthbook (@jackng288, @rtl-001), Kinfolk Ledger (@2day2morrow4ever),
    Tallymark (@hazel-orca-41-1268), HearthLedger v3 (@swift-badger-57),
    Hearthbook (@hazel-harbor-63).
- Pola yang dimiliki SEMUA entri 51–100 tapi tidak dimiliki v1 kami:
  1. Hero **"safe to spend"** (bukan sekadar sisa uang).
  2. **Pace / runway**: % bulan berlalu vs % terpakai, $/hari aman.
  3. **Zero-based framing**: "$0 left to assign / give it a job".
  4. **Utang + net worth** — halaman sendiri (debt payoff, debt-free date).
  5. **Pindah dana antar amplop** ("Move money" / "Cover") untuk amplop jebol.
  6. **Radar tagihan + forecast bulan depan** (December low point / plan ahead).
  7. Dashboard jauh lebih padat (8–10 panel vs 4–5 panel kami).

## 2. Lever yang dibangun (semua terukur dari data Hartono yang sama)

| # | Lever | Angka |
|---|-------|-------|
| 1 | Hero **Safe to spend** + **Ahead of pace** di dashboard | Aman Rp 5.433.250 (sisa Rp 5.758.250 − tagihan belum dibayar Rp 325.000), Rp 2.716.625/hari × 2 hari; di depan pace Rp 4,5 jt (93,3% bulan berlalu, baru 68,7% penghasilan terpakai) |
| 2 | Halaman baru **Debts & Net Worth** (`#/debts`, nav ke-8) | Kekayaan bersih Rp 32.308.250 (aset Rp 34.158.250 − utang kartu Rp 1.850.000); slider cicilan → lunas 7 bln @Rp 300 rb (bunga Rp 164.610), 4 bln @Rp 500 rb (Rp 103.686), 2 bln @Rp 1 jt |
| 3 | **Pace tick + Cover** di Budgets | Garis hitam hari ke-28/30 di tiap meter + catatan di atas/di bawah pace; Utilities jebol Rp 25.000 → tombol "Cover Rp 25.000 from Transport" (pindah limit antar amplop, tersimpan di localStorage) |
| 4 | **Bill radar 14 hari** di dashboard | Iuran RT/RW 30 Nov Rp 75.000 + Gym 1 Des Rp 250.000, total Rp 325.000 |
| 5 | **Pratinjau Desember** di Planner | Gaji Rp 18.400.000 − tagihan rutin Rp 7.254.000 (9) − variabel sepace November Rp 5.712.750 = sisa proyeksi Rp 5.433.250; semua diturunkan dari ledger, bukan angka mati |
| 6 | Grafik 6 bulan di dashboard + perbaikan layout HP | Tabel dibungkus scroll horizontal; 8/8 rute muat 390 px (v1: dashboard HP meluber ke 485 px) |

Data baru yang ditambahkan (seed fiktif keluarga yang sama, konsisten dengan
v1): satu utang kartu kredit BCA Rp 1.850.000 (sisa Oktober, bunga 2,25%/bln,
cicilan Rp 300.000/bln). Semua angka lain tidak berubah: gaji Rp 18,4 jt,
belanja Rp 12.641.750, tabungan 31,3%, 48 transaksi, 8 amplop, 9 tagihan,
4 tujuan.

## 3. File yang berubah

- `app/data.js` — `DEBTS`, `BILL_TX_IDS`, `DAYS_ELAPSED`/`DAYS_IN_MONTH`.
- `app/store.js` — state `debts`, key storage `tally-thyme-v2`, `getDebts()`,
  `netWorth()`, `debtPayoff()`, `decemberPreview()`, `moveBudget()`,
  `setDebtPayment()`.
- `app/views.js` — dashboard v2, `budgetsView` + `bindBudgets`, `debtsView` +
  `bindDebts`, pratinjau Desember di planner, grafik dashboard.
- `app/index.html` — nav +1 "Debts" (8 halaman), meta description.
- `app/main.js`, `app/style.css` — komentar rute; `.stat.hero`, `.pace-tick`,
  `.table-wrap`, perbaikan grid HP.
- `screenshots/` — 4 baru: `1-dashboard.jpg` (cover), `2-budgets.jpg`,
  `3-debts.jpg`, `4-dashboard-phone.jpg`. `3-reports.jpg` v1 dihapus
  (masih ada di history git).

## 4. Verifikasi (29 Nov 2026, ~09:40 WIB)

- **Headless Chromium (Playwright, `/tmp/shot/test.mjs`): 38/38 PASS** —
  8/8 rute render; angka hero/pace/net-worth/payoff; tambah + hapus transaksi
  (48 → 49 → 48); cover Utilities (limit jadi Rp 1.125.000) dan bertahan
  setelah reload; slider utang 300 rb/500 rb/1 jt → 7/4/2 bulan; toggle
  tagihan; kontribusi goal; preset planner; **0 console/page/request error**;
  **8/8 rute muat 390 px** (docW = 390).
- **Screenshot dilihat**: keempatnya bersih dan terbaca (cover kini menonjolkan
  hero hijau "Safe to spend" + pace; halaman Utang padat dan rapi; HP 2 kolom
  rapi).
- **`main.ts` 2 run byte-identik** (`diff -r /tmp/out1 /tmp/out2` kosong).
- **Dossier**: 575.425 B; teks 79.780 B dari batas 163.840 B. First load
  **8 file, 22.901 byte gzip-9** (78.602 raw); 0 file lewat `import()`;
  **0 URL absolut** di `app/` (hanya namespace `xmlns` SVG bawaan v1).
- **Screenshot**: 101.250 / 99.432 / 115.453 / 53.111 B — semua di bawah
  batas 256 KiB, 1280×800 dan 390×844.
- Tidak ada skill baru yang diinstal (53 skill yang ada sudah menutupi).

## 5. Catatan jujur

- Jarak ke final masih jauh: final heat mengambil **top-40 dev board** dan
  hadiah hanya untuk **top-10 final ($5)** — kami di rank 460. v2 menutup
  kesenjangan fitur yang paling terlihat vs rank 51–100, tapi bukan jaminan
  lompatan 400+ peringkat; skor dev vs house (56,78%) hanya bergerak bila
  juri menilai v2 jelas lebih baik dari v1.
- Bila v2 ternyata skornya di bawah v1, pulihkan v1 lewat
  `makefun final best-household-budget-site-20261126-1457 01a2223e-7d19-76a7-b723-40c2983e3bb0`.
