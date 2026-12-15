// Synthesized sound for Twin Lanterns: every effect is WebAudio oscillators,
// no audio files and no network. The context is created lazily on the first
// user gesture so browser autoplay rules never block the game.

function createAudio() {
  let ctx = null;
  let master = null;
  let muted = false;
  let unlocked = false; // no context (and no console warnings) before a gesture

  function ensure() {
    if (ctx) {
      if (ctx.state === "suspended") ctx.resume().catch(() => {});
      return true;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.5;
      master.connect(ctx.destination);
      return true;
    } catch {
      return false;
    }
  }

  // One enveloped oscillator note. slideTo bends the pitch over the note.
  function tone(freq, delay, dur, type = "sine", gain = 0.2, slideTo = null) {
    if (muted || !unlocked || !ensure()) return;
    try {
      const t0 = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t0);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
      env.gain.setValueAtTime(0.0001, t0);
      env.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
      env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(env).connect(master);
      osc.start(t0);
      osc.stop(t0 + dur + 0.05);
    } catch {
      // Sound is decoration; never let it break play.
    }
  }

  return {
    unlock() {
      unlocked = true;
      ensure();
    },
    get muted() {
      return muted;
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    click() {
      tone(660, 0, 0.07, "triangle", 0.08);
    },
    // Bright chime that climbs with the combo, capped so it stays musical.
    found(combo = 1) {
      const step = Math.min(Math.max(combo, 1), 8);
      const base = 523.25 * Math.pow(2, (step - 1) / 12);
      tone(base, 0, 0.22, "sine", 0.22);
      tone(base * 1.5, 0.07, 0.26, "triangle", 0.16);
      tone(base * 2, 0.14, 0.3, "sine", 0.1);
    },
    wrong() {
      tone(196, 0, 0.22, "sine", 0.2, 130);
      tone(98, 0, 0.26, "triangle", 0.14, 82);
    },
    hint() {
      tone(587.33, 0, 0.18, "sine", 0.14);
      tone(739.99, 0.1, 0.18, "sine", 0.14);
      tone(880, 0.2, 0.28, "triangle", 0.14);
    },
    tick() {
      tone(1046.5, 0, 0.06, "square", 0.045);
    },
    clear() {
      const notes = [523.25, 587.33, 659.25, 783.99, 1046.5];
      notes.forEach((freq, i) => {
        tone(freq, i * 0.11, 0.42, "triangle", 0.18);
        tone(freq / 2, i * 0.11, 0.42, "sine", 0.08);
      });
      tone(1318.5, 0.58, 0.6, "sine", 0.12);
    },
    timeUp() {
      tone(392, 0, 0.3, "triangle", 0.16, 370);
      tone(329.63, 0.24, 0.34, "triangle", 0.16, 311);
      tone(261.63, 0.5, 0.55, "sine", 0.16, 247);
    },
  };
}
