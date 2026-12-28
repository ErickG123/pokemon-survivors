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

/** Ambientação original, gerada na hora: acordes longos e notas soltas, uma escala por tipo de lugar. Nenhum arquivo nem melodia externa. */
const scales: Record<string, number[]> = {
  forest: [0, 2, 4, 7, 9], coast: [0, 2, 5, 7, 10], caldera: [0, 1, 5, 7, 8], observatory: [0, 2, 6, 7, 11], memorial: [0, 3, 5, 7, 10], base: [0, 4, 5, 7, 11],
  veil: [0, 3, 5, 8, 10], echo: [0, 2, 3, 7, 9], tide: [0, 2, 3, 7, 10], ember: [0, 1, 3, 7, 8], wind: [0, 2, 4, 7, 11], horizon: [0, 2, 6, 9, 11],
};
let bed: { gain: GainNode; timer: ReturnType<typeof setInterval>; place: string } | undefined;
export function ambience(place: string | undefined, volume: number) {
  if (!audio || audio.state !== "running") return;
  if (bed && (bed.place !== place || !volume)) {
    clearInterval(bed.timer);
    bed.gain.gain.setTargetAtTime(0, audio.currentTime, 0.6);
    const old = bed.gain;
    setTimeout(() => old.disconnect(), 4000);
    bed = undefined;
  }
  if (!place || !volume) return;
  if (bed) return void bed.gain.gain.setTargetAtTime(volume * 0.12, audio.currentTime, 0.4);
  const ctx = audio,
    gain = ctx.createGain(),
    scale = scales[place] || scales.forest,
    root = 98 * 2 ** (((place.length * 5) % 7) / 12);
  gain.gain.value = 0;
  gain.gain.setTargetAtTime(volume * 0.12, ctx.currentTime, 1.5);
  gain.connect(ctx.destination);
  const note = (hz: number, at: number, seconds: number, level: number, type: OscillatorType) => {
    const o = ctx.createOscillator(),
      g = ctx.createGain();
    o.type = type;
    o.frequency.value = hz;
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(level, at + seconds * 0.4);
    g.gain.linearRampToValueAtTime(0, at + seconds);
    o.connect(g).connect(gain);
    o.start(at);
    o.stop(at + seconds + 0.05);
  };
  let bar = 0;
  const play = () => {
    const at = ctx.currentTime + 0.05,
      hz = (d: number, octave = 0) => root * 2 ** (scale[((d % 5) + 5) % 5] / 12 + octave);
    const base = [0, 3, 1, 4][bar % 4];
    for (const d of [0, 2, 4]) note(hz(base + d), at + d * 0.12, 8.5, 0.32, "sine");
    if (bar % 2) note(hz(base + 1 + (bar % 3), 2), at + 2 + (bar % 3) * 0.7, 2.4, 0.16, "triangle");
    bar++;
  };
  play();
  bed = { gain, timer: setInterval(play, 7000), place };
}
