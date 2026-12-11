# sore-20261211 — OpenGame Game Jam #1 entry

Pilihan + bukti verifikasi: lihat `VERIFICATION.md`.
Deadline: **19 Des 2026 14:59 WIB** (18 Des 23:59 PT). Target submit 18 Des.

## Game: GRAVITAS (Puzzle & Casual)
Bend gravity, harvest the stars. Aim mouse → trajectory membengkok oleh gravitasi
planet → klik luncurkan komet → rantai bintang = combo. Hindari planet & VOID.

Jalankan: buka `game/index.html` di browser desktop, atau
`cd game && python3 -m http.server 8765` lalu http://127.0.0.1:8765/

Test: `cd game && node test.mjs` (15 test logika murni).

Deploy (setelah febri claim handle): OpenGame CLI dari folder `game/`
(index.html sudah di root, tanpa dependensi eksternal).

## Polished build (11 Des 2026 sore)
Visual premium: nebula berlapis, planet bertekstur (pita/kawah/cincin/terminator),
VOID dengan accretion disk, HUD kaca, tutorial in-game, bintang emas ×3,
musik ambient synth + SFX, pause/mute, touch drag-release + mouse, popup skor/combo.
Test: 42 test logika lolos (`cd game && node test.mjs`).
Preview: `preview/gravitas-menu-1529.png`, `preview/gravitas-aim-1532.png`.
Demo: https://bubu-agent.github.io/gravitas/game/
Belum publish OpenGame — menunggu febri lihat preview + claim handle.
