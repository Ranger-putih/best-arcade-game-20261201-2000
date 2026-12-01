// Panen Kilat — input.js
// Keyboard + mouse/touch dalam satu tempat. Tiap frame main.js bertanya:
// ke arah mana petani bergerak (-1/0/1), dan aksi apa yang baru ditekan
// (mulai, jeda, restart, mute). Aksi dikonsumsi sekali (takeActions),
// jadi satu ketukan tidak terpicu dua kali.

export const ACTION_CONFIRM = 1; // mulai / restart (Spasi, Enter, klik)
export const ACTION_PAUSE = 2; // jeda (P)
export const ACTION_RESTART = 4; // restart instan (R)
export const ACTION_MUTE = 8; // bisu (M)

const KEY_LEFT = new Set(['ArrowLeft', 'a', 'A']);
const KEY_RIGHT = new Set(['ArrowRight', 'd', 'D']);

/** Pasang listener pada canvas dan kembalikan pembaca input tiap frame. */
export function createInput(canvas) {
  let held = 0; // aksi yang ditekan sejak terakhir dibaca
  let mouseX = null; // posisi mouse terakhir (koordinat lapangan), atau null
  const keys = new Set();

  function press(action) {
    held |= action;
  }

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    if (KEY_LEFT.has(event.key) || KEY_RIGHT.has(event.key)) {
      keys.add(event.key);
      event.preventDefault();
    } else if (event.key === ' ' || event.key === 'Enter') {
      press(ACTION_CONFIRM);
      event.preventDefault();
    } else if (event.key === 'p' || event.key === 'P') press(ACTION_PAUSE);
    else if (event.key === 'r' || event.key === 'R') press(ACTION_RESTART);
    else if (event.key === 'm' || event.key === 'M') press(ACTION_MUTE);
  });
  window.addEventListener('keyup', (event) => {
    keys.delete(event.key);
  });
  canvas.addEventListener('pointerdown', (event) => {
    press(ACTION_CONFIRM);
    mouseX = event.clientX;
  });
  canvas.addEventListener('pointermove', (event) => {
    mouseX = event.clientX;
  });
  canvas.addEventListener('pointerup', () => {
    mouseX = null;
  });

  return {
    /**
     * Arah gerak -1/0/1. Keyboard menang atas mouse; mouse menggerakkan
     * petani menuju posisi kursor. `toFieldX` mengubah piksel klien
     * (jendela) menjadi koordinat lapangan 960 lebar, supaya klik tepat
     * walau canvas di-letterbox.
     */
    direction(farmerCentreX, toFieldX) {
      let dir = 0;
      for (const key of keys) {
        if (KEY_LEFT.has(key)) dir -= 1;
        if (KEY_RIGHT.has(key)) dir += 1;
      }
      if (dir !== 0) return Math.max(-1, Math.min(1, dir));
      if (mouseX !== null && typeof toFieldX === 'function') {
        const target = toFieldX(mouseX);
        if (target < farmerCentreX - 6) return -1;
        if (target > farmerCentreX + 6) return 1;
      }
      return 0;
    },
    /** Aksi yang ditekan sejak panggilan terakhir; mengosongkan antrean. */
    takeActions() {
      const actions = held;
      held = 0;
      return actions;
    },
  };
}
