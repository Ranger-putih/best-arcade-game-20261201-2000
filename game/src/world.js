// Panen Kilat — world.js
// Aturan permainan, tanpa gambar dan tanpa input: buah jatuh, petani
// menangkap, bom memakan nyawa, kombo menaikkan pengali, wave menaikkan
// kecepatan dan angin. Satu langkah logika = satu step(dt) yang
// deterministik untuk seed yang sama.

import {
  BOMB, CATCHES_PER_WAVE, COMBO_MAX, COMBO_STEP, FARMER, FIELD, FRUIT,
  LIVES, SPAWN_MIN, SPAWN_START, WAVE_SPAWN_GAIN, WAVE_SPEED_GAIN,
  WIND_FROM_WAVE, WIND_MAX,
} from './config.js';

export const EVENT_CATCH = 1;
export const EVENT_GOLDEN = 2;
export const EVENT_HIT = 4;
export const EVENT_MISS = 8;
export const EVENT_WAVE = 16;
export const EVENT_OVER = 32;

// Garis tangkap: keranjang petani. Buah yang melewatinya tanpa tertangkap
// jatuh ke tanah dan dihitung gagal.
const CATCH_Y = 468;
const GROUND_Y = 522;
const KIND_BOMB = 'bomb';

/** Pengali skor dari kombo berjalan: x1, lalu naik tiap 5 tangkapan. */
export function comboMultiplier(combo) {
  return Math.min(1 + Math.floor(combo / COMBO_STEP), COMBO_MAX);
}

/** Pilih jenis benda jatuh berikutnya, berbobot; bom makin sering tiap wave. */
function pickKind(rng, wave) {
  const bombWeight = BOMB.weight + wave * 0.8;
  const total = FRUIT.mango.weight + FRUIT.banana.weight + FRUIT.golden.weight + bombWeight;
  const roll = rng.next() * total;
  if (roll < FRUIT.mango.weight) return 'mango';
  if (roll < FRUIT.mango.weight + FRUIT.banana.weight) return 'banana';
  if (roll < FRUIT.mango.weight + FRUIT.banana.weight + FRUIT.golden.weight) return 'golden';
  return KIND_BOMB;
}

/** Dunia baru dari sebuah generator acak (seeded). */
export function createWorld(rng) {
  const state = freshState();

  function freshState() {
    return {
      score: 0,
      lives: LIVES,
      wave: 1,
      catches: 0,
      combo: 0,
      bestCombo: 0,
      farmerX: FIELD.width / 2,
      items: [],
      popups: [],
      spawnTimer: 0.6,
      wind: 0,
      windTimer: 3,
      windTarget: 0,
      shake: 0,
      flash: '',
      flashTimer: 0,
      lastDeathReason: '',
      over: false,
      time: 0,
    };
  }

  function spawnItem() {
    const kind = pickKind(rng, state.wave);
    const spec = kind === KIND_BOMB ? BOMB : FRUIT[kind];
    const speed = spec.fall + (state.wave - 1) * WAVE_SPEED_GAIN + rng.next() * 40;
    state.items.push({
      kind,
      x: 30 + rng.next() * (FIELD.width - 60),
      y: -30,
      vy: speed,
      vx: 0,
      radius: spec.radius,
      rot: rng.next() * Math.PI * 2,
      spin: (rng.next() - 0.5) * 3,
    });
  }

  /** Buah emas jatuh dekat bom: risiko yang dibayar mahal (50 poin). */
  function spawnGoldenPair() {
    spawnItem();
    const bomb = {
      kind: KIND_BOMB, x: 0, y: -30, vy: BOMB.fall + 40, vx: 0,
      radius: BOMB.radius, rot: 0, spin: 1,
    };
    const last = state.items[state.items.length - 1];
    bomb.x = Math.max(30, Math.min(FIELD.width - 30, last.x + (rng.next() < 0.5 ? -70 : 70)));
    state.items.push(bomb);
  }

  function addPopup(x, y, text, color) {
    state.popups.push({ x, y, text, color, ttl: 0.9 });
  }

  function catchItem(item) {
    if (item.kind === KIND_BOMB) {
      state.lives -= 1;
      state.combo = 0;
      state.shake = 0.4;
      state.lastDeathReason = `Kena bom di wave ${state.wave}`;
      state.flash = 'BOOM! Kena bom — 1 nyawa hilang';
      state.flashTimer = 1.4;
      addPopup(state.farmerX, CATCH_Y - 40, '-1 NYAWA', '#ff5252');
      if (state.lives <= 0) {
        state.over = true;
        return EVENT_HIT | EVENT_OVER;
      }
      return EVENT_HIT;
    }
    state.combo += 1;
    state.bestCombo = Math.max(state.bestCombo, state.combo);
    state.catches += 1;
    const mult = comboMultiplier(state.combo);
    const gained = FRUIT[item.kind].points * mult;
    state.score += gained;
    const label = item.kind === 'golden'
      ? `+${gained} EMAS!`
      : `+${gained}${mult > 1 ? `  x${mult}` : ''}`;
    addPopup(item.x, CATCH_Y - 30, label, item.kind === 'golden' ? '#ffd700' : '#ffffff');
    let events = EVENT_CATCH;
    if (item.kind === 'golden') events |= EVENT_GOLDEN;
    if (state.catches % CATCHES_PER_WAVE === 0) {
      state.wave += 1;
      state.flash = `WAVE ${state.wave}! Lebih cepat — awas angin!`;
      state.flashTimer = 1.8;
      events |= EVENT_WAVE;
    }
    return events;
  }

  function reset() {
    const kept = freshState();
    Object.assign(state, kept);
  }

  /**
   * Majukan dunia satu langkah. `direction` -1/0/1 menggerakkan petani.
   * `attract` true = layar judul: buah jatuh sebagai latar, tanpa skor.
   * Mengembalikan bitmask EVENT_*.
   */
  function step(dt, direction, attract) {
    state.time += dt;
    if (state.shake > 0) state.shake -= dt;
    if (state.flashTimer > 0) state.flashTimer -= dt;
    for (const popup of state.popups) {
      popup.y -= 42 * dt;
      popup.ttl -= dt;
    }
    state.popups = state.popups.filter((p) => p.ttl > 0);

    // Angin: mulai wave 3, target baru tiap beberapa detik, buah ikut tertiup.
    if (state.wave >= WIND_FROM_WAVE) {
      state.windTimer -= dt;
      if (state.windTimer <= 0) {
        state.windTimer = 3 + rng.next() * 2;
        state.windTarget = (rng.next() * 2 - 1) * WIND_MAX * Math.min(1, state.wave / 6);
      }
      state.wind += (state.windTarget - state.wind) * dt * 0.8;
    } else {
      state.wind = 0;
    }

    // Petani: jawab di frame yang sama, tidak bisa keluar lapangan.
    const half = FARMER.width / 2;
    state.farmerX = Math.max(half, Math.min(FIELD.width - half, state.farmerX + direction * FARMER.speed * dt));

    // Spawn: makin cepat tiap wave; kadang buah emas datang bersama bom.
    state.spawnTimer -= dt;
    if (state.spawnTimer <= 0) {
      const gap = Math.max(SPAWN_MIN, SPAWN_START - (state.wave - 1) * WAVE_SPAWN_GAIN);
      state.spawnTimer = gap * (0.75 + rng.next() * 0.5);
      if (!attract && rng.next() < 0.12) spawnGoldenPair();
      else spawnItem();
    }

    let events = 0;
    for (const item of state.items) {
      item.y += item.vy * dt;
      item.vx += (state.wind * 0.55 - item.vx) * dt * 1.5;
      item.x += item.vx * dt;
      item.x = Math.max(item.radius, Math.min(FIELD.width - item.radius, item.x));
      item.rot += item.spin * dt;
      if (item.y < CATCH_Y) continue;
      // Sudah di garis keranjang: tertangkap atau jatuh ke tanah.
      if (item.y <= GROUND_Y && Math.abs(item.x - state.farmerX) <= half + item.radius * 0.4) {
        item.caught = true;
        if (!attract) events |= catchItem(item);
      } else if (item.y > GROUND_Y) {
        item.landed = true;
        if (!attract && item.kind !== KIND_BOMB) {
          if (state.combo >= 5) {
            state.flash = `Kombo x${comboMultiplier(state.combo)} putus!`;
            state.flashTimer = 1.0;
          }
          state.combo = 0;
          events |= EVENT_MISS;
        }
      }
    }
    state.items = state.items.filter((item) => !item.caught && !item.landed);
    return events;
  }

  return { state, reset, step };
}
