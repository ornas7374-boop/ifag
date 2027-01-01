/* Wind, ring whooshes and stone clicks, all synthesised. Nothing loads, nothing plays until asked. */
export function makeSound() {
  let ac, out, wind, band, on = false;
  const noise = () => { const b = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate), d = b.getChannelData(0); let p = 0; for (let i = 0; i < d.length; i++) { p = p * .97 + (Math.random() * 2 - 1) * .03; d[i] = p * 6; } const s = ac.createBufferSource(); s.buffer = b; s.loop = true; return s; };
  const start = () => { ac = new AudioContext(); out = ac.createGain(); out.gain.value = 0; out.connect(ac.destination); const n = noise(); band = ac.createBiquadFilter(); band.type = 'bandpass'; band.frequency.value = 420; band.Q.value = .8; wind = ac.createGain(); wind.gain.value = .5; n.connect(band).connect(wind).connect(out); n.start(); };
  return {
    toggle() { if (!ac) start(); on = !on; ac.resume(); out.gain.setTargetAtTime(on ? .5 : 0, ac.currentTime, .25); return on; },
    wind(speed) { if (on) { band.frequency.setTargetAtTime(340 + Math.min(speed, 4) * 420, ac.currentTime, .2); wind.gain.setTargetAtTime(.32 + Math.min(speed, 4) * .2, ac.currentTime, .2); } },
    whoosh() { if (!on) return; const n = noise(), f = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime; f.type = 'bandpass'; f.Q.value = 1.2; f.frequency.setValueAtTime(240, t); f.frequency.exponentialRampToValueAtTime(1900, t + .28); f.frequency.exponentialRampToValueAtTime(200, t + .8); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.8, t + .25); g.gain.linearRampToValueAtTime(0, t + .85); n.connect(f).connect(g).connect(out); n.start(t); n.stop(t + .9); },
    click() { if (!on) return; const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; o.type = 'triangle'; o.frequency.setValueAtTime(150 + Math.random() * 140, t); o.frequency.exponentialRampToValueAtTime(55, t + .09); g.gain.setValueAtTime(.5, t); g.gain.exponentialRampToValueAtTime(.001, t + .16); o.connect(g).connect(out); o.start(t); o.stop(t + .18); },
  };
}
