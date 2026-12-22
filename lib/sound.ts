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

/** The buzzer before Kivo yells. */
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
