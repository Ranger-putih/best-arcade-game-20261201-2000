// Panen Kilat — audio.js
// Semua suara disintesis dengan WebAudio (oscillator + noise), tanpa file
// audio eksternal. AudioContext dibuat malas — baru saat interaksi pertama —
// supaya browser tidak memblokirnya, dan M mematikan semuanya.

/** Nada-nada pendek permainan: tangkap, emas, bom, naik wave, game over. */
export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (ctx) return ctx;
    try {
      const AC = window.AudioContext ?? window.webkitAudioContext;
      ctx = AC ? new AC() : null;
    } catch {
      ctx = null;
    }
    return ctx;
  }

  /** Satu bunyi nada murni yang meluncur dari frekuensi awal ke akhir. */
  function tone(freqFrom, freqTo, seconds, type, volume) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const now = ac.currentTime;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqFrom, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(1, freqTo), now + seconds);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + seconds);
    osc.connect(gain).connect(ac.destination);
    osc.start(now);
    osc.stop(now + seconds + 0.02);
  }

  /** Ledakan: noise yang disaring, tanpa nada. */
  function boom() {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const now = ac.currentTime;
    const length = Math.floor(ac.sampleRate * 0.28);
    const buffer = ac.createBuffer(1, length, ac.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const src = ac.createBufferSource();
    src.buffer = buffer;
    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(900, now);
    filter.frequency.exponentialRampToValueAtTime(120, now + 0.28);
    const gain = ac.createGain();
    gain.gain.setValueAtTime(0.5, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
    src.connect(filter).connect(gain).connect(ac.destination);
    src.start(now);
  }

  return {
    /** Bunyi tangkap buah; nadanya naik bersama kombo. */
    catchFruit(combo) {
      const base = 520 + Math.min(combo, 20) * 22;
      tone(base, base * 1.6, 0.09, 'sine', 0.22);
    },
    catchGolden() {
      tone(880, 1760, 0.16, 'triangle', 0.25);
      tone(1320, 2640, 0.2, 'sine', 0.12);
    },
    bomb() {
      boom();
      tone(220, 55, 0.3, 'sawtooth', 0.2);
    },
    miss() {
      tone(300, 190, 0.12, 'sine', 0.1);
    },
    waveUp() {
      tone(523, 523, 0.09, 'square', 0.1);
      tone(659, 659, 0.09, 'square', 0.1);
      tone(784, 784, 0.14, 'square', 0.12);
    },
    gameOver() {
      tone(392, 392, 0.16, 'triangle', 0.16);
      tone(311, 311, 0.16, 'triangle', 0.16);
      tone(233, 220, 0.34, 'triangle', 0.16);
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    get muted() {
      return muted;
    },
  };
}
