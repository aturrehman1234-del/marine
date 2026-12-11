/* The song Marine chose: a file she supplied, served from public/audio/.
   If it cannot play (missing file, unsupported codec), the original ambient
   piece below takes over, so the music button is never a dead end. */

// BASE_URL makes this work on GitHub Pages (/<repo>/audio/...) as well as at
// the root of a custom domain.
export const TRACK_URL = `${import.meta.env.BASE_URL}audio/the-rose.mp3`;

const SCALE = [440.0, 523.25, 587.33, 659.25, 783.99, 880.0];
const CHORDS = [
  [110.0, 164.81, 220.0, 261.63], // A minor
  [87.31, 130.81, 174.61, 220.0], // F major
  [98.0, 146.83, 196.0, 246.94], // G major
  [130.81, 196.0, 261.63, 329.63], // C major
];
const PATTERN = [0, 2, 4, 3, 5, 4, 1, 2, 0, 3, 4, 2];

export function createAmbient() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;

  let ctx;
  let master;
  let padBus;
  let bellBus;
  let running = false;
  let timer = 0;
  let step = 0;
  let nextBell = 0;
  let nextPad = 0;
  let chordIndex = 0;
  let audioEl = null;

  const ensure = () => {
    if (ctx) return;
    ctx = new AC();

    master = ctx.createGain();
    master.gain.value = 0;
    const softener = ctx.createBiquadFilter();
    softener.type = 'lowpass';
    softener.frequency.value = 2600;
    softener.Q.value = 0.5;
    master.connect(softener).connect(ctx.destination);

    // gentle feedback delay instead of a convolver: same warmth, far less CPU
    const delay = ctx.createDelay(1.2);
    delay.delayTime.value = 0.36;
    const feedback = ctx.createGain();
    feedback.gain.value = 0.28;
    const damp = ctx.createBiquadFilter();
    damp.type = 'lowpass';
    damp.frequency.value = 2100;
    delay.connect(damp).connect(feedback).connect(delay);

    padBus = ctx.createGain();
    padBus.gain.value = 0.55;
    padBus.connect(master);
    padBus.connect(delay);

    bellBus = ctx.createGain();
    bellBus.gain.value = 0.5;
    bellBus.connect(master);
    bellBus.connect(delay);

    delay.connect(master);
  };

  const note = (bus, freq, when, dur, peak, type) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    const attack = Math.min(0.5, dur * 0.25);
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.exponentialRampToValueAtTime(peak, when + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    osc.connect(gain).connect(bus);
    osc.start(when);
    osc.stop(when + dur + 0.05);
  };

  const schedulePad = (when) => {
    const chord = CHORDS[chordIndex % CHORDS.length];
    chordIndex += 1;
    chord.forEach((freq, i) => {
      note(padBus, freq, when, 9.5, 0.05, 'sine');
      if (i < 2) note(padBus, freq * 2.002, when + 0.4, 8.5, 0.018, 'triangle');
    });
  };

  const scheduleBell = (when) => {
    const freq = SCALE[PATTERN[step % PATTERN.length]];
    step += 1;
    note(bellBus, freq, when, 2.4, 0.055, 'triangle');
    if (step % 4 === 0) note(bellBus, freq * 2, when + 0.18, 1.8, 0.02, 'sine');
  };

  const pump = () => {
    if (!running || !ctx) return;
    const now = ctx.currentTime;
    const horizon = now + 1.2;
    while (nextBell < horizon) {
      scheduleBell(Math.max(nextBell, now + 0.05));
      nextBell += 1.6;
    }
    if (nextPad < horizon) {
      schedulePad(Math.max(nextPad, now + 0.05));
      nextPad += 7.5;
    }
  };

  const startSynth = () => {
    ctx.resume();
    running = true;
    if (!nextPad || nextPad < ctx.currentTime) {
      nextPad = ctx.currentTime + 0.1;
      nextBell = ctx.currentTime + 1.1;
    }
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), ctx.currentTime);
    master.gain.linearRampToValueAtTime(0.16, ctx.currentTime + 2.4);
    pump();
    clearInterval(timer);
    timer = window.setInterval(pump, 500);
  };

  const start = () => {
    ensure();
    running = true;
    // Keep this inside the tap: if the file cannot play, the synth takes over
    // and Safari only lets an AudioContext start from a user gesture.
    ctx.resume();
    if (audioEl) {
      const played = audioEl.play();
      if (played && typeof played.catch === 'function') {
        played.catch(() => {
          // Missing file, unsupported codec, or playback blocked: keep the
          // button useful by switching to the generated piece.
          if (!running) return;
          audioEl = null;
          startSynth();
        });
      }
      return;
    }
    startSynth();
  };

  const stop = () => {
    running = false;
    if (audioEl) {
      audioEl.pause();
      return;
    }
    if (!ctx) return;
    clearInterval(timer);
    timer = 0;
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
    master.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 0.9);
    window.setTimeout(() => {
      if (!running && ctx && ctx.state === 'running') ctx.suspend().catch(() => {});
    }, 1100);
  };

  const onVisibility = () => {
    if (!ctx || audioEl) return;
    if (document.hidden) {
      clearInterval(timer);
      timer = 0;
    } else if (running) {
      ctx.resume();
      pump();
      clearInterval(timer);
      timer = window.setInterval(pump, 500);
    }
  };
  document.addEventListener('visibilitychange', onVisibility);

  if (TRACK_URL) {
    audioEl = new Audio(TRACK_URL);
    audioEl.loop = true;
    audioEl.preload = 'auto';
    audioEl.volume = 0.5;
    audioEl.addEventListener('error', () => {
      if (!running) return;
      audioEl = null;
      startSynth();
    });
  }

  return {
    start,
    stop,
    dispose() {
      document.removeEventListener('visibilitychange', onVisibility);
      clearInterval(timer);
      if (audioEl) audioEl.pause();
      if (ctx) ctx.close().catch(() => {});
    },
  };
}
