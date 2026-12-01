// Panen Kilat — random.js
// Satu-satunya sumber keacakan permainan: generator mulberry32 yang bisa
// diberi seed, jadi pola jatuh buah bisa diulang persis (untuk screenshot
// dan untuk menguji keseimbangan). Tanpa seed, seed diambil dari waktu.

/** Generator angka acak deterministik dari sebuah seed 32-bit. */
export function createRandom(seed) {
  let state = seed >>> 0;
  return {
    /** Bilangan acak berikutnya dalam [0, 1). */
    next() {
      state = (state + 0x6d2b79f5) | 0;
      let t = Math.imul(state ^ (state >>> 15), 1 | state);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
    /** Bilangan bulat acak dalam [min, max). */
    int(min, max) {
      return min + Math.floor(this.next() * (max - min));
    },
    /** Satu dari beberapa pilihan, berbobot sama. */
    pick(list) {
      return list[Math.floor(this.next() * list.length)];
    },
  };
}
