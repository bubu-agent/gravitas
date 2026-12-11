# Pilihan sore 11 Des 2026 — OpenGame Game Jam #1

Dicek live 11 Des 2026 ~15:16 WIB dari rules resmi https://opengame.io/rules
(halaman ter-crawl <1 menit saat dibuka).

## Kenapa lolos semua filter
- **Gratis, tanpa deposit**: "No purchase or payment is necessary to enter or to win" (§01).
- **Solo**: individu saja, tim/perusahaan TIDAK eligible; maks 2 game/orang (§03, §06).
- **Indonesia eligible**: open worldwide, yang dikecualikan hanya Cuba/Iran/Korea Utara/Syria,
  Crimea/Donetsk/Luhansk, dan negara sanksi komprehensif AS (§04). Indonesia tidak di daftar.
- **Umur**: 18+ / usia mayoritas setempat (§03) — febri lahir 6 Des 2002, lolos.
- **AI diizinkan eksplisit**: aset AI (gambar/model/audio) boleh sebelum/selama jam selama
  terms tool-nya mengizinkan; game boleh memanggil model AI/API (§06). Yang dilarang hanya
  game jadi yang dibuat sebelum jam dibuka.
- **Deadline belum lewat**: entries close 18 Des 2026 23:59 PT = **19 Des 2026 14:59 WIB**
  (dikonversi pakai `date`, PST). Pemenang diumumkan 30 Des 2026 (§02).
- **Payout ke Indonesia**: cash USD atau stablecoin USD via **bank transfer / PayPal** /
  metode lain pilihan mereka, ≤60 hari setelah winner checks; non-AS isi W-8BEN,
  withholding maks 30% atau lebih rendah bila treaty berlaku (§11).
- **100% bubu**: febri cukup **satu signup** — sign in OpenGame + claim handle atas namanya
  sendiri (§05 langkah 1; entry wajib nama sendiri, tidak boleh atas nama orang lain §03).
  Sisanya bubu: build, deploy via OpenGame CLI, pilih genre, deskripsi.
  Catatan jujur: deploy CLI butuh sesi/token akun febri itu — bubu yang menjalankan,
  febri hanya menyerahkan akses sekali. Bila menang: febri isi deklarasi + W-8BEN +
  detail pembayaran dalam 14 hari (§11) — itu tap identitas yang memang tak bisa didelegasikan.

## Hadiah (model: judged, BUKAN split pool, BUKAN pasti cair)
Pool cash **$100.000** (§10): overall $25.000/$17.500/$7.500 + top-3 di masing-masing
10 genre $2.500/$1.500/$1.000. Satu entry maks satu cash award (overall menggeser genre).
Total 33 tempat cash. Sponsor track (ElevenLabs/fal/Meshy) bayar kredit, terpisah.
Juri >20 orang, 5 kriteria sama bobot: creativity, depth, fun, performance, visual fidelity (§09).
Hanya game lengkap yang bisa menang — prototype/tech demo didiskualifikasi (§06, §12).
Game pemenang wajib tetap di OpenGame ≥1 tahun (§07).

## Syarat teknis entry
Static files, `index.html` di root, desktop mouse+keyboard, tanpa login/pembayaran/
crypto/iklan/tracking untuk pemain, first frame tampil walau jaringan mati,
target <50MB sebelum frame pertama, 45fps median 1080p, 5 ukuran window (§06).
Game harus dibuat selama jam (18 Nov–18 Des 2026); aset/library reusable boleh,
gameplay/level lama tidak.

## Kandidat lain yang dicek & gugur/kalah
- **AWS Amplify Your Ideas** ($100K, deadline 15 Jan 2027): **Indonesia EKSPLISIT dikecualikan**
  di daftar eligibility — gugur.
- **Cognizant Open Agentic Web** ($10K, 11 Jan 2027, Devpost): Indonesia lolos, tapi hanya
  3 pemenang cash, ~3.480 peserta, dan video demo wajib narasi manusia entrant sendiri
  (AI-generated narration dilarang) — bukan 100% bubu. Cadangan saja.
- **QNX Global** ($50K): deadline 15 Des 2026, butuh target QNX 8.0 RTOS — terlalu mepet/spesialis.
- Student hackathon (Cosmo/ForgeHacks/HackOut/unihacks/FrostByte): febri bukan siswa/mahasiswa — gugur.
- Yang sudah digarap (Arbiter, Codegeist, Cloud9, Twilio, Apart) tidak dihitung ulang.

## Prototype yang dibangun (hari ini, di dalam window jam)
**GRAVITAS** — genre Puzzle & Casual. Aim mouse, garis bidik membengkok oleh gravitasi planet,
klik luncurkan komet, rantai bintang dalam satu penerbangan = combo 100×n, planet VOID
tarikan lebih kuat + crash, target bintang per level, pilihan upgrade antar level
(+komet/magnet/guide/shield), skor + best score, audio synth WebAudio, partikel, shake.
Tanpa aset eksternal sama sekali (first frame offline, ukuran ~15KB total).
- `game/index.html` — game lengkap (menu → main → upgrade → game over → restart)
- `game/logic.js` — logika murni (fisika gravitasi, gen level deterministik, skor, upgrade)
- `game/test.mjs` — **15/15 test lolos** (`node test.mjs`), serve lokal 200 untuk index+logic.

## Rencana sampai deadline (target submit 18 Des, jangan mepet)
1. febri: satu signup OpenGame + claim handle (segera, biar slot aman).
2. bubu poles: level handcrafted + kurva kesulitan, musik/ambience, juice visual,
   tutorial in-game, cek 5 ukuran window, playtest loop penuh.
3. bubu deploy via CLI (`@opengamehq/cli`) sebagai preview, cek checks OpenGame
   (boots/renders, no disallowed origins), lalu publish entry genre Puzzle & Casual.
4. Simpan bukti proses (git history lokal) — winner checks bisa minta bukti game dibuat selama jam (§12).
