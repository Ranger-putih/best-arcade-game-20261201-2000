# Mock-judge — Panen Kilat (dinilai sendiri terhadap 5 kriteria juri, berurutan)

## 1. Game arcade lengkap, terlihat di screenshot — LOLOS
- 1-play.jpg (cover): SKOR 140 besar di kiri atas, TERBAIK 140, WAVE 1 di
  tengah, NYAWA 3 hati di pojok kanan, petani + keranjang + buah jatuh.
- 3-over.jpg: GAME OVER besar, SKOR AKHIR 490, wave tercapai, kombo
  terbaik, buah ditangkap, penyebab kalah, "Tekan R untuk panen lagi".
- 4-title.jpg: judul, cara main, aturan emas, tombol mulai.
- Semua elemen kriteria #1 ada dan terbaca di ukuran contact sheet.

## 2. Fun & depth — LOLOS DENGAN CATATAN
- Satu aturan 10 detik: tangkap buah, hindari bom. Eskalasi terbaca:
  wave naik tiap 15 tangkapan (lebih cepat + lebih sering), angin mulai
  wave 3 dengan panah penunjuk. Skor membayar risiko: buah emas 50 poin
  jatuh berdekatan dengan bom; kombo beruntun menaikkan pengali s/d x5.
- Catatan: angin baru terasa di wave 3+; pemain kasual mungkin kalah
  sebelum melihatnya. Buah emas muncul ~8% — cukup sering untuk terasa.

## 3. Feel & polish — LOLOS
- Restart instan (R) terverifikasi di playtest: game over → "Main.
  3 nyawa." dalam <1 detik. Kontrol keyboard menjawab di frame yang
  sama (langkah tetap 1/60 dtk). Setiap kematian beralasan jelas:
  layar game over menulis "Kena bom di wave N" + flash "BOOM!".
- Suara synth untuk tangkap/emas/bom/wave/game over; M untuk bisu.

## 4. Look & originality — LOLOS DENGAN CATATAN
- Orisinal total: petani sawah Indonesia, langit senja, pohon pisang,
  mangga/pisang/emas — bukan salinan game kabinet mana pun. Sprite tebal,
  kontras tinggi, ancaman terdekat (bom hitam + percik api) paling gelap.
- Catatan: palet senja oranye-ungu cantik tapi latar cukup kosong di
  tengah layar; buah kecil saat dikecilkan jadi contact sheet — masih
  terbaca, tapi cover bisa lebih ramai. Pohon pisang agak kartun
  sederhana.

## 5. Structure — LOLOS
- 8 file src satu tugas jelas: config, random, audio, input, world,
  render, shots, main — nama sesuai fungsi, deklarasi pertama tiap file
  terbaca di outline dossier. Tanpa library eksternal sama sekali.

## Verdict mock-judge: SUBMIT-READY (v1)
Kelemahan tersisa: (a) cover tidak seramai ideal (3-4 benda di layar);
(b) angin belum terlihat di screenshot mana pun (baru wave 3+);
(c) autopilot kehilangan 1 nyawa di adegan play seed 7 — bukan cacat
game, tapi bukti bom memang mengancam. Tidak ada yang menggagalkan
kriteria #1. Iterasi v2 yang mungkin: adegan play di wave 3 supaya
panah ANGIN terlihat di cover.
