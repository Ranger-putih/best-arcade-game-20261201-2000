# Panen Kilat — Tangkap Buahnya, Hindari Bomnya

[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/Ranger-putih/best-arcade-game-20261201-2000/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/Ranger-putih/best-arcade-game-20261201-2000/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

Game arcade orisinal untuk bounty make.fun
[best-arcade-game-20261201-2000](https://make.fun/bounty/best-arcade-game-20261201-2000):
petani berkranjang menangkap buah yang jatuh di sawah senja — mangga,
pisang, dan buah emas yang jatuh dekat bom. Tiga nyawa, wave yang makin
cepat, angin yang mendorong buah, dan kombo beruntun yang menaikkan
pengali skor sampai x5.

## Cara main

Buka `game/index.html` di desktop Chrome (atau `node serve.ts` lalu buka
http://localhost:8080). Tanpa network: semua aset prosedural di canvas,
suara disintesis WebAudio.

| Aksi | Kontrol |
| --- | --- |
| Gerak | ← / → atau A / D, atau mouse |
| Mulai | Spasi / Enter / klik |
| Jeda | P |
| Restart instan | R |
| Bisu | M |

## Aturan

- **Mangga** 10 poin, **pisang** 15 poin, **buah emas** 50 poin — tapi
  buah emas selalu jatuh berdekatan dengan bom.
- **Bom**: menangkapnya = 1 nyawa hilang + kombo putus. Tiga bom dan
  permainan berakhir.
- **Kombo**: tangkapan beruntun tanpa gagal. Tiap 5 kombo menaikkan
  pengali (x1 → x5). Melewatkan buah juga memutus kombo.
- **Wave**: naik tiap 15 tangkapan — buah jatuh lebih cepat dan lebih
  sering. Mulai wave 3, **angin** mendorong buah ke samping (lihat
  panah ANGIN di layar).
- Alasan tiap kematian ditampilkan di layar game over
  ("Kena bom di wave 2").

## Struktur kode

| File | Tugas |
| --- | --- |
| `game/src/config.js` | Semua angka penyeimbang permainan |
| `game/src/random.js` | RNG seeded (mulberry32) |
| `game/src/audio.js` | Suara synth WebAudio |
| `game/src/input.js` | Keyboard + mouse/touch |
| `game/src/world.js` | Aturan: spawn, tangkap, skor, wave, angin |
| `game/src/render.js` | Semua gambar + HUD + layar judul/game over |
| `game/src/shots.js` | Adegan screenshot + autopilot |
| `game/src/main.js` | Boot + loop permainan |

Screenshot di `screenshots/` adalah render asli dari kode game ini
(`shots.json` mencatat adegan + seed tiap gambar).
