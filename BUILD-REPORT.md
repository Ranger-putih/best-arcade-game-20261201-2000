# BUILD REPORT — Panen Kilat (best-arcade-game-20261201-2000)

## Game
**Panen Kilat** — petani berkranjang menangkap buah jatuh di sawah senja.
Mangga 10 poin, pisang 15, buah emas 50 (jatuh dekat bom). Bom = 1 nyawa
hilang. 3 nyawa. Kombo beruntun menaikkan pengali s/d x5. Wave naik tiap
15 tangkapan (lebih cepat + lebih sering); mulai wave 3 angin mendorong
buah ke samping. Kontrol: ←/→ atau A/D atau mouse, Spasi mulai, P jeda,
R restart instan, M bisu. Suara synth WebAudio, tanpa file eksternal.

## Cara main / kontrol
Gerakkan petani, tangkap buah di keranjang, hindari bom. Judul → main →
wave naik → game over (skor akhir + penyebab kalah) → R untuk main lagi.

## File (semua ditulis sendiri di sesi ini, di dalam jendela opening)
- `game/index.html`, `game/src/config.js`, `random.js`, `audio.js`,
  `input.js`, `world.js`, `render.js`, `shots.js`, `main.js`
- `main.ts` (root, Node 22 stdlib, via `buildDossier`), `serve.ts`,
  `shots.json`, `README.md` (3 badge live), `LICENSE` (MIT),
  `vendor/makefun-game.ts` (salinan kit, tanpa diubah)
- `screenshots/`: 1-play.jpg (cover, seed 11), 2-golden.jpg (seed 3),
  3-over.jpg (seed 7), 4-title.jpg (seed 7) — 1280×720, render asli
  Chromium headless via CDP (`window.__shotReady`)
- `mock-judge.md` — verdict SUBMIT-READY (v1)

## Verifikasi
- main.ts 2× (MAKEFUN_OUTPUT_DIR berbeda): **identik byte-per-byte**
  (`diff -r` bersih; dossier.json 397.464 byte, < 1,5 MiB).
- Grep network di game/: **bersih** (tanpa http://, https://, //host).
- Playtest interaktif (CDP, tombol keyboard asli): mulai via Spasi,
  gerak kiri-kanan, game over tercapai (skor 80, "Kena bom di wave 1"),
  restart R → "Main. 3 nyawa." — **0 error console**.
- Screenshot: 4 file, masing-masing ≤ 256 KiB (55–80 KiB), 1280×720
  (sisi panjang ≤1280, sisi pendek ≥480). Semua sudah dilihat kembali
  sebagai gambar.
- Ukuran: game/index.html 864 byte (≤1 MiB), game/ total 37.691 byte
  (≤48 MiB). Semua file JS lolos `node --check`.
- `makefun check --repo . --worktree`: 4 passed (competition_open,
  snapshot, license_osi, entrypoint), 1 failed = transcripts_present
  (wajar — bundle dibuat parent), 5 at-submission = repo belum dibuat/
  dipush (tugas parent). Gate sealed (game_files/references/screenshots/
  dossier_matches) berjalan di server saat submit.
- Revisi lintas pesan (thinking_revised): render.js (HUD TERBAIK),
  input.js + main.js (pemetaan mouse ke koordinat lapangan), shots.js
  (autopilot: hindari bom lebih awal + jangan kejar buah di samping bom),
  config.js (spawn 0,95 → 0,85 dtk).

## Yang masih kurang / catatan untuk parent
- **PENTING — repo hanya berisi file entri**: `game/`, `screenshots/`,
  `main.ts`, `vendor/`, `serve.ts`, `shots.json`, `README.md`, `LICENSE`,
  `mock-judge.md`, `BUILD-REPORT.md`. JANGAN push `kit/`,
  `kit.tar.gz`, `riset.md`, `competition.json`, `rules.txt`,
  `description*.txt`, `fields.txt`, `resolution.json` ke repo publik.
- Screenshot angin (wave 3+) belum ada — ide iterasi v2: adegan play
  lebih panjang supaya panah ANGIN terlihat di cover.
- Cover (1-play) menampilkan 3 benda jatuh — ramai secukupnya, tapi
  bukan yang paling padat. Game over + title sudah sangat kuat.
- JANGAN submit dari sesi ini (sesuai tugas). v1 siap diajukan ke
  Gilang untuk submit sebelum ronde 1 (Rab 09:00 WIB).
