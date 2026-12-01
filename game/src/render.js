// Panen Kilat — render.js
// Semua yang terlihat di layar: langit senja, sawah, petani dan
// keranjangnya, buah dan bom, HUD (skor di atas, nyawa di pojok, nomor
// wave), serta layar judul, jeda, dan game over dengan skor akhir.
// Gambar digambar prosedural di canvas — tanpa gambar eksternal.

import { COLORS, FIELD, FARMER } from './config.js';
import { comboMultiplier } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

/** Siapkan canvas selebar jendela dan kembalikan pelukisnya. */
export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  /** Skala lapangan logis 960x540 ke ukuran canvas, di tengah. */
  function fit() {
    const scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
    const ox = (canvas.width - FIELD.width * scale) / 2;
    const oy = (canvas.height - FIELD.height * scale) / 2;
    ctx.setTransform(scale, 0, 0, scale, ox, oy);
    return scale;
  }

  function text(str, x, y, size, color, align = 'center', weight = 800) {
    ctx.fillStyle = color;
    ctx.font = `${weight} ${size}px "Arial Black", Arial, sans-serif`;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.fillText(str, x, y);
  }

  function drawSky(time) {
    const grad = ctx.createLinearGradient(0, 0, 0, FIELD.height);
    grad.addColorStop(0, COLORS.skyTop);
    grad.addColorStop(0.55, COLORS.skyMid);
    grad.addColorStop(1, COLORS.skyLow);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    // Matahari senja.
    ctx.fillStyle = '#ffd76a';
    ctx.beginPath();
    ctx.arc(800, 120, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 215, 106, 0.25)';
    ctx.beginPath();
    ctx.arc(800, 120, 66, 0, Math.PI * 2);
    ctx.fill();
    // Awan bergerak pelan.
    ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
    for (let i = 0; i < 3; i += 1) {
      const cx = ((time * 12 + i * 340) % (FIELD.width + 220)) - 110;
      const cy = 70 + i * 42;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 62, 16, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 40, cy + 6, 44, 13, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Bukit jauh dan dekat, lalu tanah.
    ctx.fillStyle = COLORS.hillFar;
    ctx.beginPath();
    ctx.moveTo(0, 430);
    ctx.quadraticCurveTo(240, 350, 480, 420);
    ctx.quadraticCurveTo(720, 480, FIELD.width, 400);
    ctx.lineTo(FIELD.width, FIELD.height);
    ctx.lineTo(0, FIELD.height);
    ctx.fill();
    ctx.fillStyle = COLORS.hillNear;
    ctx.beginPath();
    ctx.moveTo(0, 470);
    ctx.quadraticCurveTo(300, 420, 620, 465);
    ctx.quadraticCurveTo(820, 490, FIELD.width, 455);
    ctx.lineTo(FIELD.width, FIELD.height);
    ctx.lineTo(0, FIELD.height);
    ctx.fill();
    ctx.fillStyle = COLORS.ground;
    ctx.fillRect(0, 505, FIELD.width, FIELD.height - 505);
    ctx.fillStyle = COLORS.groundTop;
    ctx.fillRect(0, 505, FIELD.width, 6);
    // Pohon pisang di kiri dan kanan sebagai penanda tepi lapangan.
    drawBananaTree(52, 505);
    drawBananaTree(912, 505);
  }

  function drawBananaTree(x, groundY) {
    ctx.strokeStyle = '#5d3a1a';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(x, groundY);
    ctx.quadraticCurveTo(x + 8, groundY - 60, x, groundY - 95);
    ctx.stroke();
    ctx.fillStyle = '#2f7d32';
    for (let i = 0; i < 5; i += 1) {
      const angle = -Math.PI / 2 + (i - 2) * 0.5;
      ctx.beginPath();
      ctx.ellipse(x + Math.cos(angle) * 42, groundY - 95 + Math.sin(angle) * 26, 46, 11, angle, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  /** Satu hati nyawa (terisi merah atau kosong gelap). */
  function drawHeart(x, y, size, filled) {
    ctx.fillStyle = filled ? '#ff4757' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.moveTo(x, y + size * 0.35);
    ctx.bezierCurveTo(x - size, y - size * 0.45, x - size * 0.35, y - size, x, y - size * 0.35);
    ctx.bezierCurveTo(x + size * 0.35, y - size, x + size, y - size * 0.45, x, y + size * 0.35);
    ctx.fill();
  }

  /** HUD: skor besar di atas, wave di tengah, nyawa di pojok kanan. */
  function drawHud(state, best) {
    ctx.fillStyle = COLORS.hudPanel;
    ctx.fillRect(0, 0, FIELD.width, 58);
    ctx.fillStyle = COLORS.accent;
    ctx.fillRect(0, 58, FIELD.width, 3);
    text('SKOR', 16, 14, 13, '#ffd76a', 'left', 700);
    text(String(state.score), 16, 38, 30, COLORS.text, 'left');
    text(`TERBAIK ${Math.max(best, state.score)}`, 150, 38, 14, '#ffd76a', 'left', 700);
    const mult = comboMultiplier(state.combo);
    text(`WAVE ${state.wave}`, FIELD.width / 2, 20, 24, COLORS.text);
    text(
      state.combo >= 2 ? `KOMBO ${state.combo}x  •  PENGALI x${mult}` : 'Tangkap beruntun = pengali naik!',
      FIELD.width / 2, 44, 13, mult > 1 ? COLORS.accent : 'rgba(255,255,255,0.75)', 'center', 700,
    );
    text('NYAWA', FIELD.width - 118, 14, 13, '#ffd76a', 'left', 700);
    for (let i = 0; i < 3; i += 1) drawHeart(FIELD.width - 100 + i * 34, 40, 13, i < state.lives);
    // Angin: panah dan kekuatannya, supaya dorongan buah terbaca.
    if (Math.abs(state.wind) > 12) {
      const dir = state.wind > 0 ? '▶' : '◀';
      const strength = Math.min(3, Math.ceil(Math.abs(state.wind) / 30));
      text(`ANGIN ${dir.repeat(strength)}`, FIELD.width / 2, 76, 15, '#9fd8ff', 'center', 800);
    }
    // Pesan kilat di tengah (naik wave, kena bom, kombo putus).
    if (state.flashTimer > 0) {
      ctx.globalAlpha = Math.min(1, state.flashTimer);
      text(state.flash, FIELD.width / 2, 104, 22, '#ffffff');
      ctx.globalAlpha = 1;
    }
  }

  function drawFruit(item) {
    ctx.save();
    ctx.translate(item.x, item.y);
    ctx.rotate(item.rot * 0.15);
    if (item.kind === 'mango') {
      ctx.fillStyle = COLORS.mango;
      ctx.beginPath();
      ctx.ellipse(0, 0, 15, 18, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ff5e1a';
      ctx.beginPath();
      ctx.ellipse(-4, 6, 7, 9, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2f9e44';
      ctx.beginPath();
      ctx.ellipse(6, -16, 9, 4, -0.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (item.kind === 'banana') {
      ctx.strokeStyle = COLORS.banana;
      ctx.lineWidth = 11;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, -4, 13, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
      ctx.fillStyle = '#8a6d00';
      ctx.beginPath();
      ctx.arc(-11, 6, 3, 0, Math.PI * 2);
      ctx.fill();
    } else if (item.kind === 'golden') {
      ctx.fillStyle = COLORS.golden;
      ctx.beginPath();
      ctx.ellipse(0, 0, 15, 18, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fff7ae';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 0, 18, 21, 0.3, 0, Math.PI * 2);
      ctx.stroke();
      // Kilau bintang di sekeliling buah emas.
      ctx.fillStyle = '#ffffff';
      for (const [sx, sy] of [[-20, -14], [18, -18], [20, 12]]) {
        ctx.beginPath();
        ctx.moveTo(sx, sy - 6);
        ctx.lineTo(sx + 2, sy - 2);
        ctx.lineTo(sx + 6, sy);
        ctx.lineTo(sx + 2, sy + 2);
        ctx.lineTo(sx, sy + 6);
        ctx.lineTo(sx - 2, sy + 2);
        ctx.lineTo(sx - 6, sy);
        ctx.lineTo(sx - 2, sy - 2);
        ctx.fill();
      }
    } else {
      // Bom: bola gelap, sumbu, dan percik api yang berkedip.
      ctx.fillStyle = COLORS.bomb;
      ctx.beginPath();
      ctx.arc(0, 0, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.beginPath();
      ctx.arc(-5, -5, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#8a5a2b';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(8, -12);
      ctx.quadraticCurveTo(16, -22, 12, -26);
      ctx.stroke();
      ctx.fillStyle = Math.sin(item.rot * 6) > 0 ? '#ffdd33' : '#ff7722';
      ctx.beginPath();
      ctx.arc(12, -28, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  /** Petani dengan topi jerami dan keranjang di depan dada. */
  function drawFarmer(state) {
    const x = state.farmerX;
    ctx.save();
    ctx.translate(x, 0);
    if (state.shake > 0) ctx.translate((Math.random() - 0.5) * 8, (Math.random() - 0.5) * 6);
    // Kaki dan badan.
    ctx.fillStyle = '#3b2d20';
    ctx.fillRect(-16, 482, 13, 23);
    ctx.fillRect(3, 482, 13, 23);
    ctx.fillStyle = COLORS.farmerShirt;
    ctx.beginPath();
    ctx.roundRect(-24, 428, 48, 58, 10);
    ctx.fill();
    // Lengan ke arah keranjang.
    ctx.strokeStyle = COLORS.farmerShirt;
    ctx.lineWidth = 11;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-20, 442);
    ctx.lineTo(-30, 462);
    ctx.moveTo(20, 442);
    ctx.lineTo(30, 462);
    ctx.stroke();
    // Kepala + topi jerami.
    ctx.fillStyle = '#f2c184';
    ctx.beginPath();
    ctx.arc(0, 412, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = COLORS.farmerHat;
    ctx.beginPath();
    ctx.ellipse(0, 398, 34, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-16, 398);
    ctx.quadraticCurveTo(0, 372, 16, 398);
    ctx.closePath();
    ctx.fill();
    // Keranjang: zona tangkap yang terlihat jelas.
    ctx.fillStyle = COLORS.basket;
    ctx.beginPath();
    ctx.moveTo(-34, 452);
    ctx.lineTo(34, 452);
    ctx.lineTo(26, 486);
    ctx.lineTo(-26, 486);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#7a4a1a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-30, 464);
    ctx.lineTo(30, 464);
    ctx.moveTo(-28, 475);
    ctx.lineTo(28, 475);
    ctx.stroke();
    ctx.restore();
  }

  function drawPopups(state) {
    for (const popup of state.popups) {
      ctx.globalAlpha = Math.min(1, popup.ttl / 0.4);
      text(popup.text, popup.x, popup.y, 20, popup.color);
      ctx.globalAlpha = 1;
    }
  }

  function drawTitle(state, best) {
    ctx.fillStyle = 'rgba(10, 16, 32, 0.55)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    text('PANEN KILAT', FIELD.width / 2, 150, 64, COLORS.accent);
    text('Tangkap buahnya. Hindari bomnya.', FIELD.width / 2, 205, 24, COLORS.text);
    text('← → / A D bergerak  •  mouse juga bisa', FIELD.width / 2, 258, 18, '#ffffff');
    text('Buah emas = 50 poin, tapi jatuh dekat bom!', FIELD.width / 2, 288, 18, '#ffd700');
    text('Kombo beruntun menaikkan pengali sampai x5  •  R = restart instan', FIELD.width / 2, 318, 18, '#ffffff');
    text('Tekan SPASI atau klik untuk mulai', FIELD.width / 2, 372, 22, '#9fd8ff');
    if (best > 0) text(`SKOR TERBAIK: ${best}`, FIELD.width / 2, 414, 18, COLORS.accent);
  }

  function drawGameOver(state, best) {
    ctx.fillStyle = 'rgba(10, 8, 24, 0.72)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    text('GAME OVER', FIELD.width / 2, 140, 58, '#ff5252');
    text(`SKOR AKHIR: ${state.score}`, FIELD.width / 2, 205, 34, COLORS.text);
    text(`Wave tercapai: ${state.wave}   •   Kombo terbaik: ${state.bestCombo}x   •   Buah ditangkap: ${state.catches}`, FIELD.width / 2, 252, 18, '#ffffff');
    if (state.score >= best && state.score > 0) text('★ SKOR TERBAIK BARU! ★', FIELD.width / 2, 288, 22, COLORS.accent);
    else text(`Skor terbaik: ${best}`, FIELD.width / 2, 288, 18, '#ffd76a');
    if (state.lastDeathReason) text(`Penyebab kalah: ${state.lastDeathReason}`, FIELD.width / 2, 326, 18, '#ffb3b3');
    text('Tekan R atau klik untuk panen lagi!', FIELD.width / 2, 380, 22, '#9fd8ff');
  }

  function draw(state, screen, best) {
    const scale = fit();
    ctx.fillStyle = '#0a1020';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    drawSky(state.time);
    for (const item of state.items) drawFruit(item);
    drawFarmer(state);
    drawPopups(state);
    if (screen === SCREEN_TITLE) {
      drawTitle(state, best);
    } else if (screen === SCREEN_OVER) {
      drawHud(state, best);
      drawGameOver(state, best);
    } else {
      drawHud(state, best);
      if (screen === SCREEN_PAUSED) {
        ctx.fillStyle = 'rgba(10, 16, 32, 0.55)';
        ctx.fillRect(0, 0, FIELD.width, FIELD.height);
        text('JEDA', FIELD.width / 2, 240, 48, COLORS.text);
        text('Tekan P untuk lanjut  •  R untuk mulai ulang', FIELD.width / 2, 292, 18, '#ffffff');
      }
    }
    return scale;
  }

  return { draw, fit };
}
