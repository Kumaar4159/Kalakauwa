// src/services/sounds.js
// Web Audio API sound effects — no external files needed

let ctx = null;

function getCtx() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  return ctx;
}

function playTone({ frequency = 440, type = 'sine', duration = 0.15, gain = 0.3, startTime = 0 } = {}) {
  try {
    const ac = getCtx();
    const osc = ac.createOscillator();
    const gainNode = ac.createGain();

    osc.connect(gainNode);
    gainNode.connect(ac.destination);

    osc.type = type;
    osc.frequency.setValueAtTime(frequency, ac.currentTime + startTime);
    osc.frequency.exponentialRampToValueAtTime(frequency * 0.5, ac.currentTime + startTime + duration);

    gainNode.gain.setValueAtTime(gain, ac.currentTime + startTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + startTime + duration);

    osc.start(ac.currentTime + startTime);
    osc.stop(ac.currentTime + startTime + duration + 0.05);
  } catch (_) {
    // Audio not available — silently fail
  }
}

export function playDiceRoll() {
  // Short random-pitch noise burst to simulate dice shaking
  for (let i = 0; i < 4; i++) {
    playTone({
      frequency: 200 + Math.random() * 300,
      type: 'triangle',
      duration: 0.08,
      gain: 0.15,
      startTime: i * 0.07,
    });
  }
  // Final landing thud
  playTone({ frequency: 120, type: 'sine', duration: 0.15, gain: 0.25, startTime: 0.28 });
}

export function playTokenMove() {
  playTone({ frequency: 660, type: 'sine', duration: 0.1, gain: 0.2 });
}

export function playCapture() {
  playTone({ frequency: 880, type: 'square', duration: 0.08, gain: 0.2, startTime: 0 });
  playTone({ frequency: 440, type: 'square', duration: 0.15, gain: 0.25, startTime: 0.1 });
}

export function playTokenHome() {
  [523, 659, 784, 1047].forEach((f, i) => {
    playTone({ frequency: f, type: 'sine', duration: 0.15, gain: 0.2, startTime: i * 0.1 });
  });
}

export function playWin() {
  [523, 659, 784, 1047, 1319].forEach((f, i) => {
    playTone({ frequency: f, type: 'sine', duration: 0.25, gain: 0.25, startTime: i * 0.12 });
  });
}
