/* ============================================================
   Gentle Web Audio Synthesizer — Zero External Audio Files
   Produces warm harp/music-box tones, sparkle chimes, & pops
   ============================================================ */

(function () {
  let ctx = null;
  let muted = false;

  function ensureContext() {
    if (muted) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playTone(freq, duration = 0.35, type = "sine", gainPeak = 0.12, delay = 0) {
    const audio = ensureContext();
    if (!audio) return;

    const now = audio.currentTime + delay;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  window.SoundFX = {
    unlock() {
      ensureContext();
    },
    isMuted() {
      return muted;
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    tap() {
      playTone(620, 0.11, "sine", 0.07);
    },
    catchHeart() {
      playTone(587.33, 0.22, "triangle", 0.1);
      playTone(880, 0.28, "sine", 0.08, 0.045);
    },
    oops() {
      playTone(240, 0.18, "triangle", 0.07);
      playTone(195, 0.22, "sine", 0.05, 0.06);
    },
    flip() {
      playTone(520, 0.12, "sine", 0.06);
    },
    match() {
      playTone(523.25, 0.28, "sine", 0.09, 0);
      playTone(659.25, 0.32, "sine", 0.09, 0.07);
      playTone(783.99, 0.42, "triangle", 0.08, 0.14);
    },
    star(step = 0) {
      const notes = [523.25, 587.33, 659.25, 783.99, 880, 987.77, 1046.5];
      playTone(notes[step % notes.length], 0.55, "sine", 0.11);
      playTone(notes[step % notes.length] * 2, 0.35, "sine", 0.035, 0.02);
    },
    chime(idx) {
      const notes = [392.0, 493.88, 587.33, 739.99];
      const f = notes[idx % notes.length];
      playTone(f, 0.55, "triangle", 0.13);
      playTone(f * 2, 0.42, "sine", 0.045, 0.015);
    },
    pop() {
      playTone(460, 0.12, "sine", 0.09);
      playTone(760, 0.22, "sine", 0.08, 0.03);
    },
    winGame() {
      const arp = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      arp.forEach((n, i) => playTone(n, 0.62, "triangle", 0.1, i * 0.08));
    },
    acceptYes() {
      const chord = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.5];
      chord.forEach((n, i) => {
        playTone(n, 1.1, "sine", 0.095, i * 0.075);
      });
    },
    firework() {
      const audio = ensureContext();
      if (!audio) return;
      const now = audio.currentTime;
      const len = audio.sampleRate * 0.28;
      const buf = audio.createBuffer(1, len, audio.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.2);
      }
      const src = audio.createBufferSource();
      src.buffer = buf;
      const filter = audio.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = 950 + Math.random() * 900;
      const gain = audio.createGain();
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(audio.destination);
      src.start(now);
    },
    sealBreak() {
      playTone(340, 0.16, "triangle", 0.09);
      playTone(680, 0.48, "sine", 0.09, 0.07);
      playTone(1020, 0.56, "sine", 0.06, 0.14);
    },
    heartbeat() {
      playTone(72, 0.14, "sine", 0.18, 0);
      playTone(62, 0.18, "sine", 0.14, 0.16);
    },
  };
})();
