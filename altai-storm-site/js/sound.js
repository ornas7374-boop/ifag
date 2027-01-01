// Soft wind and rain, made on the spot from noise. Off until the visitor asks for it.
export function sound() {
  const A = new (window.AudioContext || window.webkitAudioContext)(), n = A.sampleRate * 4, b = A.createBuffer(1, n, A.sampleRate), d = b.getChannelData(0); let l = 0;
  for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; l = (l + .02 * w) / 1.02; d[i] = l * 2.2 + w * .12; } for (let i = 0; i < 4000; i++) { const k = i / 4000; d[i] = d[i] * k + d[n - 4000 + i] * (1 - k); }
  const voice = (type, f, q) => { const s = A.createBufferSource(), e = A.createBiquadFilter(), g = A.createGain(); s.buffer = b; s.loop = true; s.loopEnd = (n - 4000) / A.sampleRate; e.type = type; e.frequency.value = f; e.Q.value = q; g.gain.value = 0; s.connect(e).connect(g).connect(out); s.start(0, Math.random() * 2); return { e, g }; };
  const out = A.createGain(); out.gain.value = 0; out.connect(A.destination); const wind = voice('lowpass', 420, .7), rain = voice('highpass', 1500, .3); let on = false;
  return { play(v) { on = v; if (v) A.resume(); out.gain.setTargetAtTime(v ? .5 : 0, A.currentTime, .4); }, mix(w, r, inside, seen) { const t = A.currentTime, k = seen && on && !document.hidden ? 1 : 0; out.gain.setTargetAtTime(k * .5, t, .3); wind.g.gain.setTargetAtTime((.15 + w * .7) * (1 - inside * .6), t, .4); wind.e.frequency.setTargetAtTime(260 + w * 420 + 90 * Math.sin(t * .7), t, .5); rain.g.gain.setTargetAtTime(r * (inside ? .35 : .9), t, .4); rain.e.type = 'highpass'; rain.e.frequency.setTargetAtTime(1500 - inside * 700, t, .4); } };
}
