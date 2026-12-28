let audio: AudioContext | undefined;
export function unlockAudio() {
  try {
    audio ??= new AudioContext();
    if (audio.state === "suspended") void audio.resume();
  } catch {
    /* Audio unavailable */
  }
}
export function sound(kind: string, volume: number) {
  if (!audio || !volume || audio.state !== "running") return;
  const pitches: Record<string, number> = {
    cast: 380,
    hit: 150,
    capture: 720,
    objective: 580,
    warning: 220,
    dodge: 300,
    throw: 520,
    escape: 190,
    alert: 430,
    sample: 840,
    cache: 660,
    mend: 760,
    revive: 900,
    harvest: 800,
    bite: 940,
    line: 340,
    use: 700,
    use_reject: 170,
    lit: 640,
    sign: 600,
    mislit: 150,
    gate: 260,
    boss: 120,
    blast: 110,
    evade: 880,
    rustle: 280,
  };
  const pitch = pitches[kind];
  if (!pitch) return;
  const t = audio.currentTime,
    osc = audio.createOscillator(),
    gain = audio.createGain();
  osc.type = kind === "hit" ? "triangle" : "sine";
  osc.frequency.setValueAtTime(pitch, t);
  osc.frequency.exponentialRampToValueAtTime(
    pitch * (kind === "hit" ? 0.65 : 1.3),
    t + 0.09,
  );
  gain.gain.setValueAtTime(Math.max(0.001, volume * 0.09), t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
  osc.connect(gain);
  gain.connect(audio.destination);
  osc.start(t);
  osc.stop(t + 0.13);
  osc.onended = () => {
    osc.disconnect();
    gain.disconnect();
  };
}
