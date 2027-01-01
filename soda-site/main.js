import { createScene } from "./scene.js";

const gsap = window.gsap;
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (s) => document.querySelector(s);

const FLAVOURS = [
  { key: "cucumber", name: "Cucumber", sub: "& elderflower", word: "Cucumber", short: "Cucumber", kcal: 7, sugar: "0 g", batch: "No. 404", fizz: "Crisp", vol: 3.2,
    bot: "Cucumber · Elderflower · Sea salt", desc: "Cucumber pressed cold, elderflower steeped overnight and a pinch of sea salt. Crisp, green, barely sweet.",
    bg: "#E2ECE6", bg2: "#F2F6F3", ink: "#16382A", accent: "#3F7C5C", water: "#2F6B50", deep: "#1C4433", light: "#9CCBB0", word_: "rgba(63,124,92,.2)", tilt: 0.2, props: 12 },
  { key: "rhubarb", name: "Rhubarb", sub: "& pink peppercorn", word: "Rhubarb", short: "Rhubarb", kcal: 21, sugar: "4 g", batch: "No. 112", fizz: "Lively", vol: 3.4,
    bot: "Rhubarb · Pink grapefruit · Pink peppercorn", desc: "Forced rhubarb, pink grapefruit and a crack of pink peppercorn. Tart first, warm after.",
    bg: "#F2DDE3", bg2: "#F9EEF1", ink: "#3C0E20", accent: "#C23F5E", water: "#8C3052", deep: "#561A31", light: "#EBA3B8", word_: "rgba(194,63,94,.18)", tilt: 0.0, props: 11 },
  { key: "passion", name: "Passionfruit", sub: "& lime leaf", word: "Passion", short: "Passion", kcal: 26, sugar: "5 g", batch: "No. 207", fizz: "Round", vol: 3.0,
    bot: "Passionfruit · Kaffir lime leaf · Lime", desc: "Whole passionfruit, seeds and all, with a bruised kaffir lime leaf. Round, tropical, sunny.",
    bg: "#F3EBD3", bg2: "#FAF6EA", ink: "#2C1B0B", accent: "#C8862A", water: "#C49A3C", deep: "#8A6420", light: "#F1D38A", word_: "rgba(200,160,60,.32)", tilt: -0.14, props: 10 },
  { key: "indigo", name: "Butterfly pea", sub: "& lemon", word: "Indigo", short: "Indigo", kcal: 9, sugar: "1 g", batch: "No. 318", fizz: "Electric", vol: 3.8,
    bot: "Butterfly pea · Lemon · Lemon verbena", desc: "Butterfly pea flowers steeped deep blue. Squeeze in the lemon and it blushes violet.",
    bg: "#E3E3F2", bg2: "#F1F1F9", ink: "#13134A", accent: "#4343D2", water: "#3838C4", deep: "#1F1F80", light: "#A9A9F0", word_: "rgba(67,67,210,.2)", tilt: 0.15, props: 13 },
];
const byKey = Object.fromEntries(FLAVOURS.map((f) => [f.key, f]));
const canImg = (k) => `assets/cans/${k}.webp`;
const PRICE_SINGLE = 24, PRICE_MIX = 26, DEPOSIT = 0.15;
const eur = (n) => "€" + n.toFixed(2);
const co2Norm = (v) => (v - 2.2) / 2.0; // 3.2 vol ≈ 0.5

let cur = 0;
let busy = false;

// ---------- scene ----------
const canvas = $("#gl");
const scene = createScene(canvas, {
  initial: "cucumber",
  labels: Object.fromEntries(FLAVOURS.map((f) => [f.key, `assets/labels/${f.key}.webp`])),
  props: Object.fromEntries(FLAVOURS.map((f) => [f.key, Array.from({ length: f.props }, (_, i) => `assets/props/${f.key}-${i}.webp`)])),
  onHover: (b) => canvas.classList.toggle("grab", b),
  onGrab: (b) => { canvas.classList.toggle("grabbing", b); if (b) sfx.tap(); },
  onSplash: (s) => sfx.splash(s),
  onBurst: (p) => { sfx.fizz(p); toast(p > 0.9 ? "Psssht. That one went off." : "Psssht."); },
  onFizz: (v, raw) => gaugeTo(v, raw),
});

canvas.addEventListener("pointerdown", (e) => { if (scene.onDown(e)) canvas.setPointerCapture(e.pointerId); });
addEventListener("pointermove", (e) => scene.onMove(e), { passive: true });
addEventListener("pointerup", () => scene.onUp());
addEventListener("pointercancel", () => scene.onUp());

// ---------- gauge ----------
const needle = $("#needle"), fill = $("#gaugeFill"), hint = $("#hint");
{
  const g = $("#ticks"); let s = "";
  for (let i = 0; i <= 20; i++) {
    const a = Math.PI * (1 - i / 20), r1 = 70, r2 = i % 5 ? 66 : 61;
    s += `<line x1="${100 + Math.cos(a) * r1}" y1="${100 - Math.sin(a) * r1}" x2="${100 + Math.cos(a) * r2}" y2="${100 - Math.sin(a) * r2}"/>`;
  }
  g.innerHTML = s;
}
let gaugeV = 0.5, hintState = "";
function gaugeTo(v, raw) {
  const t = Math.min(1, co2Norm(FLAVOURS[cur].vol) + raw * (1 - co2Norm(FLAVOURS[cur].vol)));
  gaugeV += (t - gaugeV) * 0.15;
  needle.style.transform = `rotate(${-90 + gaugeV * 180}deg)`;
  fill.style.strokeDashoffset = 252 * (1 - gaugeV);
  const hs = raw > 0.5 ? "go" : raw > 0.12 ? "more" : "idle";
  if (hs !== hintState) {
    hintState = hs;
    hint.textContent = hs === "go" ? "Let it go!" : hs === "more" ? "Keep shaking…" : "Shake the can in the air, then let it go.";
  }
}

// ---------- page copy ----------
const wordEl = $(".bigword__in");
function fitWord() {
  wordEl.style.fontSize = "";
  const max = innerWidth * 0.94, w = wordEl.scrollWidth;
  if (w > max) wordEl.style.fontSize = parseFloat(getComputedStyle(wordEl).fontSize) * (max / w) + "px";
}
addEventListener("resize", fitWord);
function applyFlavour(f, i) {
  const r = document.documentElement.style;
  r.setProperty("--bg", f.bg); r.setProperty("--bg2", f.bg2); r.setProperty("--ink", f.ink);
  r.setProperty("--accent", f.accent); r.setProperty("--water", f.water); r.setProperty("--word", f.word_);
  document.querySelector('meta[name="theme-color"]').content = f.bg;
  document.body.dataset.flavour = f.key;
  $("#idx").textContent = `N° 0${i + 1} / 04`;
  $("#title").textContent = f.name;
  $("#subtitle").textContent = f.sub;
  $("#botanicals").textContent = f.bot;
  $("#sugar").textContent = f.sugar;
  $("#batch").textContent = f.batch;
  $("#fizz").textContent = f.fizz;
  $("#kcal").textContent = f.kcal;
  $("#fizzWord").textContent = f.fizz;
  $("#vol").textContent = `${f.vol.toFixed(1)} vol`;
  $("#desc").textContent = f.desc;
  $("#addBtn").innerHTML = `Add a ${f.short} 12-pack <span>€${PRICE_SINGLE}</span>`;
  wordEl.innerHTML = [...f.word].map((c) => `<span>${c}</span>`).join("");
  fitWord();
  document.querySelectorAll("#switcher button, #flavourMenu button").forEach((b) => b.setAttribute("aria-current", String(b.dataset.k === f.key)));
  scene.setFlavour(f);
}

// switcher + menu
$("#switcher").innerHTML = FLAVOURS.map((f, i) => `<button data-k="${f.key}" data-i="${i}" aria-label="${f.name} ${f.sub}"><img src="${canImg(f.key)}" alt=""></button>`).join("");
$("#flavourMenu").innerHTML = FLAVOURS.map((f, i) => `<li><button data-k="${f.key}" data-i="${i}"><img src="${canImg(f.key)}" alt="">${f.name} <em>${f.sub}</em></button></li>`).join("");
$("#switcher").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) goTo(+b.dataset.i); });
$("#flavourMenu").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { toggleMenu(false); goTo(+b.dataset.i); } });
$("#prevBtn").onclick = () => goTo((cur + 3) % 4);
$("#nextBtn").onclick = () => goTo((cur + 1) % 4);
function toggleMenu(open) {
  const m = $("#flavourMenu"); m.hidden = !open; $("#flavoursBtn").setAttribute("aria-expanded", String(open));
  if (open) gsap.fromTo(m, { y: -6, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.25, ease: "expo.out" });
}
$("#flavoursBtn").onclick = (e) => { e.stopPropagation(); toggleMenu($("#flavourMenu").hidden); };
document.addEventListener("click", (e) => { if (!e.target.closest(".menu")) toggleMenu(false); });

// ---------- flood transition ----------
const flood = $("#flood"), fctx = flood.getContext("2d");
const fl = { level: -100, alpha: 1, color: "#2F6B50", deep: "#1C4433", light: "#9CCBB0", seeds: "dot", t: 0, on: false };
const fparts = Array.from({ length: 90 }, () => ({ x: Math.random(), y: Math.random(), r: 1 + Math.random() * 4, v: 0.04 + Math.random() * 0.12, kind: Math.random() < 0.55 ? 0 : 1 }));
function sizeFlood() { const d = Math.min(devicePixelRatio, 2); flood.width = innerWidth * d; flood.height = innerHeight * d; fctx.setTransform(d, 0, 0, d, 0, 0); }
sizeFlood(); addEventListener("resize", sizeFlood);
function surfY(x, t) { return fl.level + Math.sin(x * 0.011 + t * 2.6) * 9 + Math.sin(x * 0.027 - t * 1.7) * 4; }
function drawFlood(now) {
  const W = innerWidth, H = innerHeight;
  fctx.clearRect(0, 0, W, H);
  if (!fl.on) return;
  const t = now / 1000;
  fctx.globalAlpha = fl.alpha;
  // spray band above the surface
  fctx.beginPath(); fctx.moveTo(0, H);
  for (let x = 0; x <= W; x += 16) fctx.lineTo(x, surfY(x, t + 0.6) - 26);
  fctx.lineTo(W, H); fctx.closePath();
  fctx.fillStyle = "rgba(255,255,255,.38)"; fctx.fill();
  // body
  fctx.beginPath(); fctx.moveTo(0, H);
  for (let x = 0; x <= W; x += 12) fctx.lineTo(x, surfY(x, t));
  fctx.lineTo(W, H); fctx.closePath();
  const top = Math.max(-60, fl.level);
  const g = fctx.createLinearGradient(0, top, 0, H + 40);
  g.addColorStop(0, fl.light); g.addColorStop(0.04, fl.color); g.addColorStop(1, fl.deep);
  fctx.fillStyle = g; fctx.fill();
  fctx.save(); fctx.clip();
  // caustic sheen
  fctx.globalAlpha = fl.alpha * 0.08; fctx.fillStyle = "#fff";
  for (let i = 0; i < 5; i++) {
    fctx.beginPath(); fctx.ellipse(W * (0.15 + i * 0.18) + Math.sin(t + i) * 40, top + 120 + i * 60, 160, 26, 0.2, 0, Math.PI * 2); fctx.fill();
  }
  fctx.globalAlpha = fl.alpha;
  for (const p of fparts) {
    p.y -= p.v * 0.016 * (p.kind ? 0.4 : 1); if (p.y < -0.05) p.y = 1.05;
    const px = p.x * W + Math.sin(t * 1.3 + p.r * 9) * 8, py = p.y * H;
    if (py < surfY(px, t) + 6) continue;
    if (p.kind === 0) { fctx.beginPath(); fctx.arc(px, py, p.r + 1, 0, Math.PI * 2); fctx.strokeStyle = "rgba(255,255,255,.55)"; fctx.lineWidth = 1.2; fctx.stroke(); }
    else { fctx.beginPath(); fctx.ellipse(px, py, p.r * (fl.seeds === "seed" ? 1.3 : 0.8), p.r * (fl.seeds === "seed" ? 0.9 : 0.8), p.r, 0, Math.PI * 2); fctx.fillStyle = fl.seeds === "seed" ? "rgba(20,12,4,.85)" : "rgba(0,0,0,.25)"; fctx.fill(); }
  }
  fctx.restore();
  // meniscus
  fctx.beginPath();
  for (let x = 0; x <= W; x += 12) fctx[x ? "lineTo" : "moveTo"](x, surfY(x, t));
  fctx.strokeStyle = "rgba(255,255,255,.7)"; fctx.lineWidth = 2; fctx.stroke();
  fctx.globalAlpha = 1;
}
gsap.ticker.add(() => drawFlood(performance.now()));

function setFloodColors(f) { fl.color = f.water; fl.deep = f.deep; fl.light = f.light; fl.seeds = f.key === "passion" ? "seed" : "dot"; }

function revealPage(f) {
  const tl = gsap.timeline();
  const edge = scene.frontEdgeScreenY();
  fl.on = true; fl.alpha = 1;
  tl.to(fl, { level: edge, duration: reduce ? 0.01 : 1.0, ease: "power3.inOut" })
    .fromTo(wordEl.children, { yPercent: 70, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 1.1, ease: "expo.out", stagger: 0.035 }, 0.25)
    .fromTo([".intro", ".meter"], { y: 18, autoAlpha: 0, filter: "blur(6px)" }, { y: 0, autoAlpha: 1, filter: "blur(0px)", duration: 0.8, ease: "expo.out", stagger: 0.08 }, 0.35)
    .fromTo([".buy", ".switcher"], { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5 }, 0.8)
    .add(() => scene.dropIn(), 0.55)
    .to(fl, { alpha: 0, duration: 0.45, ease: "power1.out", onComplete: () => { fl.on = false; busy = false; } }, ">-0.1");
  return tl;
}

function goTo(i) {
  if (busy || i === cur || drawerOpen) return;
  busy = true;
  const f = FLAVOURS[i];
  setFloodColors(f);
  sfx.whoosh();
  if (reduce) {
    cur = i; applyFlavour(f, i); scene.hide(); scene.dropIn(); busy = false; return;
  }
  fl.on = true; fl.alpha = 1; fl.level = innerHeight + 60;
  gsap.timeline()
    .to(fl, { level: -90, duration: 0.8, ease: "power2.in" })
    .add(() => { cur = i; scene.hide(); applyFlavour(f, i); })
    .to({}, { duration: 0.22 })
    .add(() => revealPage(f));
}

// ---------- sound ----------
const sfx = (() => {
  let ac = null, on = false, noise = null;
  function ensure() {
    if (ac) return;
    ac = new (window.AudioContext || window.webkitAudioContext)();
    noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
    const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  function burstNoise({ type = "bandpass", f0 = 800, f1 = 400, q = 1, dur = 0.4, gain = 0.3 }) {
    if (!on) return;
    const t = ac.currentTime, s = ac.createBufferSource(); s.buffer = noise;
    const fl = ac.createBiquadFilter(); fl.type = type; fl.Q.value = q;
    fl.frequency.setValueAtTime(f0, t); fl.frequency.exponentialRampToValueAtTime(f1, t + dur);
    const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(fl).connect(g).connect(ac.destination); s.start(t); s.stop(t + dur + 0.05);
  }
  function tone(f0, f1, dur, gain, type = "sine", delay = 0) {
    if (!on) return;
    const t = ac.currentTime + delay, o = ac.createOscillator(), g = ac.createGain(); o.type = type;
    o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur + 0.05);
  }
  return {
    toggle() { ensure(); on = !on; if (on) ac.resume(); return on; },
    splash: (s) => burstNoise({ f0: 1400, f1: 300, q: 0.7, dur: 0.5, gain: Math.min(0.5, 0.08 + s * 0.035) }),
    fizz: (p) => burstNoise({ type: "highpass", f0: 5000, f1: 2500, q: 0.5, dur: 1.1 + p, gain: 0.22 }),
    whoosh: () => burstNoise({ type: "lowpass", f0: 300, f1: 1800, q: 2, dur: 0.9, gain: 0.25 }),
    tap: () => tone(900, 600, 0.08, 0.08),
    clink: () => { tone(2300, 2250, 0.25, 0.07); tone(3100, 3000, 0.2, 0.05, "sine", 0.06); },
    pop: () => tone(520, 260, 0.09, 0.12, "triangle"),
  };
})();
$("#soundBtn").onclick = (e) => {
  const on = sfx.toggle();
  e.currentTarget.setAttribute("aria-pressed", String(on));
  e.currentTarget.querySelector(".pill__txt").textContent = on ? "Sound on" : "Sound off";
};

// ---------- toast ----------
gsap.set("#toast", { xPercent: -50, y: -20 });
let toastTl;
function toast(msg) {
  const t = $("#toast"); t.textContent = msg;
  toastTl?.kill();
  toastTl = gsap.timeline().to(t, { y: 0, autoAlpha: 1, duration: 0.35, ease: "expo.out" }).to(t, { y: -20, autoAlpha: 0, duration: 0.3, delay: 1.6 });
}

// ---------- cart ----------
let cart = [];
let mix = Array(12).fill(null);
const mixKey = (cells) => { const c = {}; cells.forEach((k) => (c[k] = (c[k] || 0) + 1)); return c; };
function addLine(line) {
  const ex = cart.find((l) => l.id === line.id);
  if (ex) ex.qty++; else cart.push({ ...line, qty: 1 });
}
function cansList() {
  const out = [];
  for (const l of cart) for (let q = 0; q < l.qty; q++) {
    if (l.type === "single") for (let i = 0; i < 12; i++) out.push(l.flavour);
    else for (const [k, n] of Object.entries(l.counts)) for (let i = 0; i < n; i++) out.push(k);
  }
  return out;
}
let shownCans = 0;
function renderCart() {
  const cans = cansList();
  const n = cans.length;
  $("#bagCount").textContent = n;
  $("#canCount").textContent = `${n} can${n === 1 ? "" : "s"}`;
  $("#fridgeEmpty").hidden = n > 0;
  const s1 = $("#shelf1"), s2 = $("#shelf2");
  s1.innerHTML = cans.slice(0, 12).map((k) => `<img src="${canImg(k)}" alt="">`).join("");
  s2.innerHTML = cans.slice(12, 24).map((k) => `<img src="${canImg(k)}" alt="">`).join("");
  const more = $("#fridgeMore"); more.hidden = n <= 24; more.textContent = `+${n - 24}`;
  const imgs = [...s1.children, ...s2.children];
  const fresh = imgs.slice(Math.min(shownCans, imgs.length));
  if (fresh.length && !reduce) gsap.from(fresh, { y: -46, autoAlpha: 0, duration: 0.6, ease: "back.out(1.4)", stagger: 0.025 });
  shownCans = Math.min(n, 24);

  $("#lines").innerHTML = cart.map((l, i) => {
    const unit = l.type === "single" ? PRICE_SINGLE : PRICE_MIX;
    const title = l.type === "single" ? byKey[l.flavour].name : "Mixed 12-pack";
    const meta = l.type === "single" ? `12 × 330 ml · ${eur(unit)}` : Object.entries(l.counts).map(([k, c]) => `${c} ${byKey[k].short}`).join(" · ");
    const img = l.type === "single" ? `<div class="line__img"><img src="${canImg(l.flavour)}" alt=""></div>`
      : `<div class="line__img line__img--mix">${Object.keys(l.counts).slice(0, 3).map((k, j) => `<img src="${canImg(k)}" alt="" style="transform:translateX(${(j - 1) * 9}px) rotate(${(j - 1) * 8}deg)">`).join("")}</div>`;
    return `<li class="line">${img}<div><h4>${title}</h4><p>${meta}</p></div>
      <div class="qty"><button data-i="${i}" data-d="-1" aria-label="One less">−</button><span>${l.qty}</span><button data-i="${i}" data-d="1" aria-label="One more">+</button></div>
      <span class="line__price">${eur(unit * l.qty)}</span></li>`;
  }).join("");

  const sub = cart.reduce((a, l) => a + l.qty * (l.type === "single" ? PRICE_SINGLE : PRICE_MIX), 0);
  const dep = n * DEPOSIT;
  const del = sub === 0 ? 0 : sub >= 40 ? 0 : 4.9;
  $("#subtotal").textContent = eur(sub);
  $("#depN").textContent = n ? `${n} × €0.15` : "";
  $("#deposit").textContent = eur(dep);
  $("#delivery").textContent = sub === 0 ? "—" : del ? eur(del) : "Free";
  const total = sub + dep + del;
  $("#total").textContent = eur(total);
  const co = $("#checkout"); co.disabled = n === 0; co.textContent = n ? `Checkout · ${eur(total)}` : "Checkout";
  cart.total = total;
}
$("#lines").addEventListener("click", (e) => {
  const b = e.target.closest("button[data-d]"); if (!b) return;
  const l = cart[+b.dataset.i]; l.qty += +b.dataset.d;
  if (l.qty <= 0) cart.splice(+b.dataset.i, 1);
  if (+b.dataset.d < 0) shownCans = 0;
  sfx.tap(); renderCart();
});

// mix builder
$("#mixPick").innerHTML = FLAVOURS.map((f) => `<button data-k="${f.key}" aria-label="Add a ${f.short} can to the mix"><img src="${canImg(f.key)}" alt=""><span>${f.short}</span></button>`).join("");
$("#crate").innerHTML = Array.from({ length: 12 }, (_, i) => `<button class="cell" data-i="${i}" aria-label="Empty slot ${i + 1}"></button>`).join("");
function renderMix() {
  const filled = mix.filter(Boolean).length;
  $("#mixCount").textContent = `${filled} / 12 · €${PRICE_MIX}`;
  $("#addMix").disabled = filled < 12;
  $("#fillRandom").disabled = filled === 12;
}
function setCell(i, k) {
  mix[i] = k;
  const c = $("#crate").children[i];
  c.innerHTML = k ? `<img src="${canImg(k)}" alt="">` : "";
  c.setAttribute("aria-label", k ? `${byKey[k].short} can, remove` : `Empty slot ${i + 1}`);
}
function flyTo(fromEl, cellIdx, k) {
  const cell = $("#crate").children[cellIdx];
  setCell(cellIdx, k);
  const img = cell.querySelector("img");
  if (reduce) return;
  const a = fromEl.getBoundingClientRect(), cb = cell.getBoundingClientRect();
  const h = cb.height * 0.92;
  gsap.from(img, { x: a.left + a.width / 2 - (cb.left + cb.width / 2), y: a.top + a.height / 2 - (cb.top + cb.height / 2), scale: Math.min(2, a.height / h), rotation: -12, duration: 0.55, ease: "power3.out" });
}
$("#mixPick").addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return;
  const i = mix.indexOf(null);
  if (i < 0) { toast("The crate is full. Add it to the fridge."); return; }
  flyTo(b.querySelector("img"), i, b.dataset.k); sfx.pop(); renderMix();
});
$("#crate").addEventListener("click", (e) => {
  const c = e.target.closest(".cell"); if (!c || !mix[+c.dataset.i]) return;
  const img = c.querySelector("img");
  gsap.to(img, { y: -20, autoAlpha: 0, duration: 0.2, onComplete: () => { setCell(+c.dataset.i, null); renderMix(); } });
  sfx.tap();
});
$("#fillRandom").onclick = () => {
  const picks = $("#mixPick").children;
  mix.forEach((v, i) => { if (!v) { const j = Math.floor(Math.random() * 4); flyTo(picks[j].querySelector("img"), i, FLAVOURS[j].key); } });
  sfx.pop(); renderMix();
};
$("#addMix").onclick = () => {
  const counts = mixKey(mix);
  const id = "mix:" + Object.entries(counts).sort().map(([k, n]) => k + n).join("-");
  addLine({ id, type: "mix", counts });
  const imgs = [...$("#crate").querySelectorAll("img")];
  const fr = $("#fridge").getBoundingClientRect();
  gsap.to(imgs, { y: (i, el) => fr.bottom - 40 - el.getBoundingClientRect().top, autoAlpha: 0, duration: 0.45, ease: "power2.in", stagger: 0.015,
    onComplete: () => { mix = Array(12).fill(null); [...Array(12)].forEach((_, i) => setCell(i, null)); renderMix(); renderCart(); sfx.clink(); } });
  $("#drawer .drawer__in").scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
};

$("#addBtn").onclick = () => {
  const f = FLAVOURS[cur];
  addLine({ id: "single:" + f.key, type: "single", flavour: f.key });
  sfx.clink();
  gsap.fromTo("#bagCount", { scale: 1.6 }, { scale: 1, duration: 0.5, ease: "back.out(3)" });
  openDrawer();
  renderCart();
};

// ---------- drawer ----------
let drawerOpen = false, lastFocus = null;
const drawer = $("#drawer"), scrim = $("#scrim");
function openDrawer() {
  if (drawerOpen) return;
  drawerOpen = true; lastFocus = document.activeElement;
  scrim.hidden = false;
  drawer.setAttribute("aria-hidden", "false");
  gsap.fromTo(scrim, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4 });
  gsap.to(drawer, { xPercent: 0, duration: reduce ? 0.01 : 0.6, ease: "expo.out" });
  setTimeout(() => $("#closeBtn").focus({ preventScroll: true }), 50);
}
function closeDrawer() {
  if (!drawerOpen) return;
  drawerOpen = false;
  drawer.setAttribute("aria-hidden", "true");
  gsap.to(scrim, { autoAlpha: 0, duration: 0.3, onComplete: () => (scrim.hidden = true) });
  gsap.to(drawer, { xPercent: 102, duration: reduce ? 0.01 : 0.45, ease: "power3.in" });
  if (!$("#cheers").hidden) setTimeout(resetCheers, 460);
  lastFocus?.focus?.({ preventScroll: true });
}
gsap.set(drawer, { xPercent: 102 });
$("#bagBtn").onclick = () => { renderCart(); openDrawer(); };
$("#closeBtn").onclick = closeDrawer;
scrim.onclick = closeDrawer;

$("#checkout").onclick = () => {
  const cans = cansList();
  const kinds = [...new Set(cans)];
  while (kinds.length < 3) kinds.push(kinds[kinds.length - 1] || "cucumber");
  const d = new Date();
  $("#orderNo").textContent = `TD-${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, "0")}-${1000 + Math.floor(Math.random() * 9000)}`;
  $("#orderSum").textContent = `${cans.length} cans · ${eur(cart.total)}`;
  $("#cheersCans").innerHTML = kinds.slice(0, 3).map((k) => `<img src="${canImg(k)}" alt="">`).join("");
  $("#bubbles").innerHTML = Array.from({ length: 12 }, (_, i) => { const s = 4 + Math.random() * 9; return `<i style="left:${8 + i * 15 + Math.random() * 6}px;width:${s}px;height:${s}px"></i>`; }).join("");
  $("#drawerBody").hidden = true; $("#cheers").hidden = false;
  const ci = $("#cheersCans").children;
  gsap.timeline()
    .from(ci, { y: 80, autoAlpha: 0, rotation: (i) => (i - 1) * 18, duration: 0.8, ease: "back.out(1.6)", stagger: 0.08 })
    .to(ci, { rotation: (i) => (i - 1) * 9, y: (i) => (i === 1 ? -8 : 0), duration: 0.5, ease: "power2.out" }, "-=0.3")
    .from("#cheers h3, #cheers p, #backBtn", { y: 14, autoAlpha: 0, duration: 0.6, ease: "expo.out", stagger: 0.06 }, 0.3);
  gsap.fromTo("#bubbles i", { y: 0, autoAlpha: 0 }, { y: () => -30 - Math.random() * 60, autoAlpha: 1, duration: 1.6, ease: "sine.out", stagger: { each: 0.06, repeat: -1 } });
  sfx.fizz(0.4);
  cart = []; shownCans = 0; renderCart();
};
function resetCheers() { gsap.killTweensOf("#bubbles i"); $("#cheers").hidden = true; $("#drawerBody").hidden = false; }
$("#backBtn").onclick = closeDrawer;

// ---------- stockists ----------
const st = $("#stockists");
$("#stockistsBtn").onclick = () => { st.hidden = false; gsap.fromTo(".modal__card", { y: 20, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.4, ease: "expo.out" }); st.querySelector(".x").focus(); };
st.addEventListener("click", (e) => { if (e.target === st || e.target.closest("[data-close]")) st.hidden = true; });

// ---------- keys ----------
addEventListener("keydown", (e) => {
  if (e.key === "Escape") { if (!st.hidden) st.hidden = true; else if (drawerOpen) closeDrawer(); toggleMenu(false); }
  if (drawerOpen || !st.hidden || e.target.closest("input,textarea")) return;
  if (e.key === "ArrowRight") goTo((cur + 1) % 4);
  if (e.key === "ArrowLeft") goTo((cur + 3) % 4);
  if (e.key === "s" || e.key === "S") scene.burst();
});

// ---------- boot ----------
applyFlavour(FLAVOURS[0], 0);
setFloodColors(FLAVOURS[0]);
renderCart(); renderMix();
gsap.set([".intro", ".meter", ".buy", ".switcher"], { autoAlpha: 0 });
fl.on = true; fl.level = -90;
busy = true;
const ready = document.fonts.ready.then(() => scene.compile?.()).catch(() => {});
Promise.race([ready, new Promise((r) => setTimeout(r, 1500))]).then(() => setTimeout(() => revealPage(FLAVOURS[0]), 250));
window.__soda = { goTo, scene, openDrawer, closeDrawer };
