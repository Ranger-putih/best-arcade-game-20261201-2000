// Panen Kilat — config.js
// Satu tempat untuk semua angka yang mengatur permainan: ukuran lapangan,
// kecepatan, skor, wave, dan angin. Mengubah angka di sini mengubah rasa
// permainan tanpa menyentuh logika di world.js.

export const FIELD = { width: 960, height: 540 };

// Laju logika tetap: dunia maju dalam langkah 1/60 detik.
export const STEP = 1 / 60;

// Petani dan keranjangnya.
export const FARMER = {
  y: 478, // garis tanah tempat petani berdiri
  width: 96, // lebar keranjang (zona tangkap)
  height: 74,
  speed: 460, // piksel per detik
};

// Buah yang jatuh: tiap jenis punya poin, kecepatan jatuh, dan ukuran.
export const FRUIT = {
  mango: { points: 10, fall: 150, radius: 17, weight: 55 },
  banana: { points: 15, fall: 195, radius: 14, weight: 30 },
  golden: { points: 50, fall: 265, radius: 15, weight: 8 },
};
// Bom: bukan buah. Menangkapnya memakan 1 nyawa.
export const BOMB = { fall: 175, radius: 17, weight: 7 };

export const LIVES = 3;

// Kombo: tangkapan beruntun tanpa gagal. Tiap 5 kombo menaikkan pengali,
// maksimal x5. Melewatkan buah atau menangkap bom mereset kombo ke 0.
export const COMBO_STEP = 5;
export const COMBO_MAX = 5;

// Wave naik tiap N tangkapan. Tiap wave: buah jatuh lebih cepat dan
// lebih sering muncul; mulai wave 3 angin mendorong buah ke samping.
export const CATCHES_PER_WAVE = 15;
export const WAVE_SPEED_GAIN = 16; // piksel/detik tambahan per wave
export const WAVE_SPAWN_GAIN = 0.045; // detik jeda spawn berkurang per wave
export const WIND_FROM_WAVE = 3;
export const WIND_MAX = 90; // piksel/detik dorongan angin

// Spawn: jeda dasar antar buah, menyusut tiap wave sampai batas bawah.
export const SPAWN_START = 0.85;
export const SPAWN_MIN = 0.34;

// Warna khas Panen Kilat: langit senja, tanah sawah, buah kontras tinggi.
export const COLORS = {
  skyTop: '#1d2f5e',
  skyMid: '#e2603f',
  skyLow: '#f7b733',
  hillFar: '#3f6b4f',
  hillNear: '#2c5238',
  ground: '#6b4423',
  groundTop: '#8a5a2b',
  farmerShirt: '#2e86de',
  farmerHat: '#f7c948',
  basket: '#a0662c',
  mango: '#ff8c1a',
  banana: '#ffe135',
  golden: '#ffd700',
  bomb: '#22242e',
  hudPanel: 'rgba(10, 16, 32, 0.72)',
  text: '#ffffff',
  accent: '#ffd700',
};

export const BEST_KEY = 'panen-kilat-best';
