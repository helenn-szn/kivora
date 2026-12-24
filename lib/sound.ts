let audio: AudioContext | undefined;

/** Plays a few short notes, one after another. */
export function beep(...notes: number[]) {
  try {
    const ac = (audio ??= new AudioContext());
    notes.forEach((hz, i) => {
      const o = ac.createOscillator();
      const g = ac.createGain();
      const t = ac.currentTime + i * 0.09;
      o.type = "triangle";
      o.frequency.value = hz;
      g.gain.setValueAtTime(0.13, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
      o.connect(g).connect(ac.destination);
      o.start(t);
      o.stop(t + 0.17);
    });
  } catch {
    // No sound is fine.
  }
}

/** An avalanche: low noise that swells, then fades. */
export function rumble() {
  try {
    const ac = (audio ??= new AudioContext());
    const n = ac.sampleRate * 2.4;
    const noise = ac.createBuffer(1, n, ac.sampleRate);
    const d = noise.getChannelData(0);
    // Each sample leans on the last one, which takes the hiss out and leaves the rumble.
    for (let i = 0, last = 0; i < n; i++) d[i] = (last = (last + 0.03 * (Math.random() * 2 - 1)) / 1.03) * 9;
    const s = ac.createBufferSource();
    const g = ac.createGain();
    s.buffer = noise;
    g.gain.setValueAtTime(0.001, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.5, ac.currentTime + 0.5);
    g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 2.3);
    s.connect(g).connect(ac.destination);
    s.start();
  } catch {
    // No sound is fine.
  }
}

/** The buzzer before Lofi yells. */
export function buzz() {
  try {
    const ac = (audio ??= new AudioContext());
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = "sawtooth";
    o.frequency.setValueAtTime(190, ac.currentTime);
    o.frequency.linearRampToValueAtTime(90, ac.currentTime + 0.4);
    g.gain.setValueAtTime(0.16, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.45);
    o.connect(g).connect(ac.destination);
    o.start();
    o.stop(ac.currentTime + 0.46);
  } catch {
    // No sound is fine.
  }
}
