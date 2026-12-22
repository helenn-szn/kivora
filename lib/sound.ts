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
