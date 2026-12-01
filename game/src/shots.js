// Panen Kilat — shots.js
// Adegan untuk screenshot (?shot=title|play|over): tiap adegan memainkan
// aturan asli maju dari dunia baru dengan seed tetap, digerakkan autopilot
// sederhana (kejar buah terendah yang aman, jauhi bom), jadi tiap frame
// adalah momen permainan sungguhan — bukan gambar yang disusun manual.

import { FIELD, FARMER, STEP } from './config.js';
import { EVENT_OVER } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const TITLE_SECONDS = 4;
const PLAY_SECONDS = 42;
const END_LIMIT_SECONDS = 600;
const SAMPLE = 1 / 30;

/** Perkiraan posisi x buah saat mencapai garis keranjang. */
function landingX(item) {
  const fallTime = Math.max(0, (468 - item.y) / Math.max(1, item.vy));
  return item.x + item.vx * fallTime;
}

/**
 * Autopilot: incar buah non-bom yang paling cepat mendarat dan masih
 * terjangkau; kalau bom akan mendarat di atas petani, selalu menjauh
 * darinya (skill 1) atau abaikan bom sama sekali (skill 0, adegan kalah).
 */
function autopilot(state, skill) {
  const farmerX = state.farmerX;
  // Kumpulkan dulu semua bom dan posisi mendaratnya.
  const bombs = [];
  for (const item of state.items) {
    if (item.kind === 'bomb' && item.y >= -30 && item.y <= 470) bombs.push(landingX(item));
  }
  // Bahaya: bom yang akan mendarat dekat petani — jauhi lebih awal,
  // dengan radius aman yang lebar supaya petani tidak tersergap di
  // jendela buta antara y=430 dan garis keranjang.
  for (const lx of bombs) {
    if (Math.abs(lx - farmerX) < 120) {
      return skill > 0 ? (lx > farmerX ? -1 : 1) : 0;
    }
  }
  // Incar buah non-bom yang paling cepat mendarat dan masih terjangkau,
  // tapi jangan kejar buah yang mendarat di samping bom.
  let target = null;
  let targetTime = Infinity;
  for (const item of state.items) {
    if (item.kind === 'bomb' || item.y < 0 || item.y > 430) continue;
    const lx = landingX(item);
    if (bombs.some((bx) => Math.abs(bx - lx) < 90)) continue;
    const fallTime = Math.max(0, (468 - item.y) / Math.max(1, item.vy));
    if (fallTime < targetTime && Math.abs(lx - farmerX) < 320) {
      target = item;
      targetTime = fallTime;
    }
  }
  if (target === null) return 0;
  const lx = landingX(target);
  if (lx < farmerX - 10) return -1;
  if (lx > farmerX + 10) return 1;
  return 0;
}

/**
 * Atur `world` ke adegan yang diminta dan kembalikan layar yang digambar
 * di atasnya beserta skor terbaik untuk HUD.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'over') {
    for (let i = 0; i < TITLE_SECONDS / STEP; i += 1) world.step(STEP, 0, true);
    return { screen: SCREEN_TITLE, best: 0 };
  }
  const limit = name === 'over' ? END_LIMIT_SECONDS : PLAY_SECONDS;
  const skill = name === 'over' ? 0 : 1;
  for (let i = 0; i < limit / STEP; i += 1) {
    if (world.step(STEP, autopilot(world.state, skill), false) & EVENT_OVER) break;
  }
  const over = world.state.lives === 0;
  return { screen: over ? SCREEN_OVER : SCREEN_PLAY, best: world.state.score };
}
