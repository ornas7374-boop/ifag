/* First Law of Thermodynamics: one paused GSAP timeline, rendered frame by frame by render.js.
   window.__seek(t) draws the frame at t seconds; window.__cues lists every sound with its time. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const cues = [];
  const cue = (t, type, db = 0) => cues.push({ t: +t.toFixed(3), type, db });

  // Simulation state, tweened by the timeline and drawn by render().
  const S = { energy: 0.25, top: 300, heat: 0, heatDir: 1, wArrow: 0, wDir: 1, meter: 0.28, gas: 0, flame: 0 };

  // ---------- gas particles ----------
  const N = 54;
  const parts = [];
  const pg = $('#particles');
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < N; i++) {
    const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    c.setAttribute('r', (5 + rnd() * 4).toFixed(1));
    pg.appendChild(c);
    parts.push({ c, px: rnd(), py: rnd(), vx: 0.35 + rnd() * 0.7, vy: 0.3 + rnd() * 0.7 });
  }
  const tri = (x) => { const f = x - Math.floor(x); return f < 0.5 ? f * 2 : 2 - f * 2; };
  let lastT = 0;

  function render(t) {
    const dt = t - lastT >= 0 && t - lastT < 0.2 ? t - lastT : 0;
    lastT = t;
    const top = S.top;
    const dy = top - 300;
    $('#pist').setAttribute('transform', `translate(0 ${dy})`);
    $('#gasrect').setAttribute('y', top + 30);
    $('#gasrect').setAttribute('height', Math.max(0, 680 - top - 30));
    const speed = 0.12 + S.energy * 0.95;
    const w = 304 - 20;
    const h = 680 - (top + 30) - 20;
    const hue = 210 - S.energy * 190; // blue → orange as the gas heats
    for (const p of parts) {
      p.px += dt * speed * p.vx * 0.9;
      p.py += dt * speed * p.vy * 0.9;
      p.c.setAttribute('cx', (398 + tri(p.px) * w).toFixed(1));
      p.c.setAttribute('cy', (top + 40 + tri(p.py) * h).toFixed(1));
      p.c.setAttribute('fill', `hsla(${hue},85%,${62 + S.energy * 6}%,${(0.55 + S.energy * 0.4) * S.gas})`);
    }
    // work arrow follows the piston and points the way it moves
    const wl = $('#wline');
    if (S.wDir > 0) { wl.setAttribute('y1', 70 + dy); wl.setAttribute('y2', -40 + dy); }
    else { wl.setAttribute('y1', -60 + dy); wl.setAttribute('y2', 50 + dy); }
    $('#wlabel').setAttribute('y', 20 + dy);
    $('#warrow').setAttribute('opacity', S.wArrow);
    // heat: flicker, and flip to point out of the system when heat is lost
    const heat = $('#heat');
    heat.setAttribute('opacity', S.heat);
    $('#qlabel').setAttribute('opacity', S.heat);
    heat.setAttribute('transform', S.heatDir > 0 ? '' : 'translate(0 1580) scale(1 -1)');
    $$('.hw').forEach((p, i) => {
      p.setAttribute('stroke-dasharray', '26 14');
      p.setAttribute('stroke-dashoffset', (-t * 90 * S.heatDir + i * 13).toFixed(1));
    });
    const mh = 30 + S.meter * 410;
    $('#meterbar').setAttribute('y', 674 - mh);
    $('#meterbar').setAttribute('height', mh);
    $('#orb-ring').setAttribute('transform', `rotate(${t * 24})`);
    $('#orb-halo').setAttribute('r', (160 + Math.sin(t * 2.2) * 10).toFixed(1));
  }

  // ---------- captions ----------
  const cap = $('#cap');
  cap.innerHTML = '';
  const clsFor = (word) => (/^Q|^\+?Q/.test(word) ? 'q' : /^−?W/.test(word) ? 'w' : /Δ/.test(word) ? 'e' : '');
  function makeCaption(ar, mx) {
    const box = document.createElement('div');
    box.style.cssText = 'position:absolute;left:0;right:0;bottom:0;opacity:0';
    const a = document.createElement('div');
    a.className = 'ar';
    ar.split(' ').forEach((word, i, all) => {
      const s = document.createElement('span');
      s.className = 'wd';
      let text = word;
      let cls = '';
      if (word.startsWith('*')) { text = word.slice(1); cls = 'e'; }
      if (/[A-Za-zΔ]/.test(text)) {
        const b = document.createElement('bdi');
        b.className = 'math ' + (cls || clsFor(text));
        b.textContent = text;
        s.appendChild(b);
      } else {
        s.textContent = text;
        if (cls) s.classList.add(cls);
      }
      a.appendChild(s);
      if (i < all.length - 1) a.appendChild(document.createTextNode(' '));
    });
    box.appendChild(a);
    if (mx) {
      const m = document.createElement('div');
      m.className = 'mx math';
      mx.split(' ').forEach((tok) => {
        const [txt, c] = tok.split('|');
        const s = document.createElement('span');
        s.className = 'tok ' + (c || (txt === '=' || txt === '→' ? 'up' : ''));
        if (txt === '→') s.style.color = '#8f96a3';
        s.textContent = txt;
        m.appendChild(s);
      });
      box.appendChild(m);
    }
    cap.appendChild(box);
    return box;
  }

  let current = null;
  function say(tl, t, ar, mx, hold) {
    const box = makeCaption(ar, mx);
    if (current) {
      tl.to(current, { opacity: 0, y: -24, filter: 'blur(8px)', duration: 0.3, ease: 'power2.in' }, t - 0.32);
    }
    tl.set(box, { opacity: 1 }, t);
    const words = $$('.wd', box);
    tl.fromTo(words, { opacity: 0, y: 26, filter: 'blur(10px)' },
      { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.42, ease: 'power3.out', stagger: 0.11 }, t);
    words.forEach((_, i) => cue(t + i * 0.11, 'key', -21));
    let end = t + words.length * 0.11 + 0.3;
    const toks = $$('.tok', box);
    if (toks.length) {
      tl.fromTo(toks, { opacity: 0, scale: 0.6, y: 12 },
        { opacity: 1, scale: 1, y: 0, duration: 0.34, ease: 'back.out(2.2)', stagger: 0.16 }, end);
      toks.forEach((_, i) => cue(end + i * 0.16, 'click', -13));
      end += toks.length * 0.16 + 0.3;
    }
    current = box;
    if (hold) {
      tl.to(box, { opacity: 0, y: -24, filter: 'blur(8px)', duration: 0.3, ease: 'power2.in' }, hold);
      current = null;
    }
    return end;
  }
  function clearCaption(tl, t) {
    if (!current) return;
    tl.to(current, { opacity: 0, y: -24, filter: 'blur(8px)', duration: 0.3, ease: 'power2.in' }, t);
    current = null;
  }

  // ---------- sign cards ----------
  function card(m, cls, title, small) {
    const c = document.createElement('div');
    c.className = 'card';
    c.style.opacity = 0;
    c.innerHTML = `<div class="m math"><span class="${cls}">${m.split(' ')[0]}</span> <span class="up">${m.split(' ')[1]}</span> 0</div>
      <div class="t">${title}<small>${small}</small></div>`;
    $('#signs').appendChild(c);
    return c;
  }

  const steps = $$('#steps i');
  function step(tl, t, n) {
    steps.forEach((s, i) => tl.set(s, { className: i <= n ? 'on' : '' }, t));
  }

  function build() {
    const tl = gsap.timeline({ paused: true });
    gsap.set(['#idea', '#formula', '#diagram', '#signs', '#cases-title', '#table', '#done'], { opacity: 0 });
    gsap.set('#formula-sub', { opacity: 0 });
    gsap.set('#head', { opacity: 0 });

    // ---- 1. hook (0 – 4.2)
    step(tl, 0, 0);
    tl.to('#head', { opacity: 1, duration: 0.8 }, 0.1);
    tl.fromTo('#hook .kicker', { opacity: 0, letterSpacing: '30px' }, { opacity: 1, letterSpacing: '10px', duration: 1.1, ease: 'power3.out' }, 0.15);
    cue(0.15, 'swipe', -12);
    tl.fromTo('#hook h1 span', { opacity: 0, y: 90, filter: 'blur(18px)' },
      { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.9, ease: 'expo.out', stagger: 0.22 }, 0.45);
    cue(0.5, 'impact', -6); cue(0.72, 'click', -10);
    tl.to('#hook .rule', { width: 300, duration: 0.8, ease: 'expo.inOut' }, 1.3);
    cue(1.3, 'whoosh', -14);
    tl.fromTo('#hook .sub', { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' }, 1.9);
    cue(1.9, 'pop', -10);
    tl.to('#hook', { opacity: 0, y: -60, filter: 'blur(10px)', duration: 0.5, ease: 'power2.in' }, 3.8);
    cue(3.8, 'whoosh', -12);

    // ---- 2. energy is conserved (4.3 – 10.2)
    tl.to('#idea', { opacity: 1, duration: 0.01 }, 4.3);
    tl.fromTo('#orb', { scale: 0.2, opacity: 0 }, { scale: 1, opacity: 1, duration: 1.1, ease: 'elastic.out(1, 0.6)' }, 4.3);
    cue(4.35, 'sparkle', -12);
    say(tl, 5.0, 'الطاقة ما تنخلق من عدم');
    say(tl, 7.4, 'ولا تختفي… بس *تتحول من شكل لشكل');
    tl.to('#orb', { scale: 0.55, duration: 0.8, ease: 'power2.inOut' }, 9.6);
    tl.to('#idea', { opacity: 0, duration: 0.4 }, 10.0);
    clearCaption(tl, 10.0);
    cue(10.0, 'whoosh', -12);

    // ---- 3. the system (10.4 – 26.2)
    step(tl, 10.4, 1);
    tl.to('#diagram', { opacity: 1, duration: 0.01 }, 10.4);
    tl.fromTo('#cyl', { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: 0.8, ease: 'expo.out' }, 10.4);
    tl.fromTo('#pist', { opacity: 0 }, { opacity: 1, duration: 0.5 }, 10.7);
    cue(10.45, 'impact', -14);
    tl.to(S, { gas: 1, duration: 0.8 }, 10.9);
    tl.to('#syslabel', { opacity: 1, duration: 0.5 }, 11.4);
    say(tl, 11.2, 'عندنا *نظام مقفول: غاز داخل أسطوانة');

    tl.to(S, { heat: 1, duration: 0.5 }, 15.0);
    tl.to(S, { energy: 0.85, duration: 3.2, ease: 'power1.in' }, 15.0);
    cue(15.0, 'fire', -9);
    say(tl, 15.0, 'نعطيه حرارة Q', 'Q|q > 0');

    tl.to(S, { top: 180, duration: 2.6, ease: 'power2.inOut' }, 19.2);
    tl.to(S, { wArrow: 1, duration: 0.4 }, 19.4);
    cue(19.3, 'slide', -12);
    say(tl, 19.2, 'يتمدد ويدفع المكبس… يعني سوّى شغل W', 'W|w > 0');

    tl.to('#meter', { opacity: 1, duration: 0.5 }, 23.0);
    tl.to(S, { meter: 0.66, duration: 2.0, ease: 'power2.out' }, 23.3);
    cue(23.3, 'ticks', -16);
    say(tl, 23.0, 'والباقي يرفع طاقته الداخلية ΔE');
    tl.to(S, { heat: 0, wArrow: 0, energy: 0.55, duration: 0.6 }, 26.0);
    clearCaption(tl, 26.0);

    // ---- 4. the equation (26.4 – 31)
    step(tl, 26.4, 2);
    tl.to('#diagram', { y: 150, scale: 0.84, transformOrigin: '50% 0%', duration: 0.8, ease: 'power3.inOut' }, 26.3);
    tl.to('#formula', { opacity: 1, duration: 0.01 }, 26.5);
    const ftoks = $$('#formula .tok');
    tl.fromTo(ftoks, { opacity: 0, y: 40, scale: 0.7, filter: 'blur(12px)' },
      { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)', duration: 0.5, ease: 'back.out(2)', stagger: 0.38 }, 26.6);
    ftoks.forEach((_, i) => cue(26.6 + i * 0.38, 'click', -8));
    tl.fromTo('#formula-sub', { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.6 }, 28.7);
    cue(28.6, 'sparkle', -14);
    tl.to('#formula-sub', { opacity: 0, duration: 0.4 }, 30.6);

    // ---- 5. signs of Q and W (31 – 46.8)
    step(tl, 31, 3);
    tl.to('#signs', { opacity: 1, duration: 0.01 }, 31);
    const c1 = card('Q >', 'q', 'حرارة دخلت للنظام', 'Heat added · absorbed');
    const c2 = card('Q <', 'q', 'حرارة طلعت منه', 'Heat removed · lost');
    const c3 = card('W >', 'w', 'النظام سوّى الشغل: تمدد', 'Work done by the system');
    const c4 = card('W <', 'w', 'الشغل انعمل عليه: انضغط', 'Work done on the system');
    gsap.set([c3, c4], { position: 'absolute', left: 90, right: 90 });
    gsap.set(c3, { top: 0 });
    gsap.set(c4, { top: 162 });
    const cardIn = (c, t) => {
      tl.fromTo(c, { opacity: 0, x: -60 }, { opacity: 1, x: 0, duration: 0.55, ease: 'expo.out' }, t);
      cue(t, 'pop', -9);
    };
    cardIn(c1, 31.2);
    tl.to(S, { heatDir: 1, duration: 0.01 }, 31.1);
    tl.to(S, { heat: 1, duration: 0.4 }, 31.3);
    tl.to(S, { energy: 0.85, meter: 0.78, duration: 2.2 }, 31.4);
    cue(31.4, 'fire', -12);
    cardIn(c2, 34.9);
    tl.to(S, { heat: 0, duration: 0.25 }, 34.8);
    tl.set(S, { heatDir: -1 }, 35.05);
    tl.to(S, { heat: 1, duration: 0.35 }, 35.1);
    tl.to(S, { energy: 0.3, meter: 0.4, duration: 2.4 }, 35.2);
    cue(35.2, 'fire', -14);
    tl.to(c1, { opacity: 0.35, duration: 0.4 }, 34.9);
    tl.to([c1, c2], { opacity: 0, x: 60, duration: 0.45, ease: 'power2.in', stagger: 0.06 }, 38.6);
    tl.to(S, { heat: 0, duration: 0.4 }, 38.6);
    cue(38.6, 'swipe', -12);

    cardIn(c3, 39.2);
    tl.set(S, { wDir: 1 }, 39.1);
    tl.to(S, { wArrow: 1, duration: 0.4 }, 39.3);
    tl.to(S, { top: 200, duration: 2.2, ease: 'power2.inOut' }, 39.3);
    cue(39.3, 'slide', -11);
    cardIn(c4, 43.0);
    tl.to(c3, { opacity: 0.35, duration: 0.4 }, 43.0);
    tl.to(S, { wArrow: 0, duration: 0.2 }, 42.9);
    tl.set(S, { wDir: -1 }, 43.1);
    tl.to(S, { wArrow: 1, duration: 0.3 }, 43.15);
    tl.to(S, { top: 340, energy: 0.75, duration: 2.0, ease: 'power3.inOut' }, 43.2);
    cue(43.2, 'slide', -11); cue(45.15, 'thud', -10);
    tl.to(['#signs', '#diagram'], { opacity: 0, y: '+=40', duration: 0.5, ease: 'power2.in' }, 46.6);
    tl.to('#formula', { y: -40, scale: 0.8, duration: 0.6, ease: 'power3.inOut' }, 46.8);
    cue(46.6, 'whoosh', -12);

    // ---- 6. three special cases (47.3 – 50.6)
    step(tl, 47.3, 4);
    tl.to('#cases-title', { opacity: 1, duration: 0.01 }, 47.3);
    tl.fromTo('#cases-title h2', { opacity: 0, y: 50, filter: 'blur(14px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.8, ease: 'expo.out' }, 47.3);
    cue(47.35, 'impact', -12);
    $$('#cases-title .nums b').forEach((b, i) => {
      tl.fromTo(b, { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: 0.5, ease: 'back.out(3)' }, 48.2 + i * 0.35);
      cue(48.2 + i * 0.35, 'plink' + i, -10);
    });
    tl.to('#cases-title', { opacity: 0, y: -50, duration: 0.45, ease: 'power2.in' }, 50.2);
    cue(50.2, 'whoosh', -13);

    // ---- 7. table rows (50.7 – 69)
    tl.to('#table', { opacity: 1, duration: 0.01 }, 50.7);
    tl.fromTo('#table .h', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.08 }, 50.7);
    tl.fromTo('#table .grid', { borderTopColor: 'rgba(38,44,54,0)' }, { borderTopColor: 'rgba(38,44,54,1)', duration: 0.5 }, 50.7);
    cue(50.75, 'swipe', -15);
    const rows = $$('#table .row');
    const mark = $('#rowmark');
    const gridTop = $('#table .grid').offsetTop;
    const rowTops = rows.map((r) => r.children[0].offsetTop);
    gsap.set(mark, { opacity: 0, top: rowTops[0] - gridTop + gridTop });
    const rowAt = [51.3, 57.6, 63.9];
    const lines = [
      ['الأولى: ما فيه حرارة تدخل ولا تطلع', 'Q|q =|up 0 → ΔE|e =|up −W|w'],
      ['الثانية: يرجع لنفس حالته… فطاقته ما تتغير', 'ΔE|e =|up 0 → Q|q =|up W|w'],
      ['الثالثة: معزول… لا حرارة ولا شغل', 'Q|q =|up W|w =|up 0 → ΔE|e =|up 0'],
    ];
    rows.forEach((r, i) => {
      const t = rowAt[i];
      const cells = [...r.children];
      tl.to(mark, { opacity: 1, top: rowTops[i], duration: 0.5, ease: 'power3.inOut' }, t - 0.1);
      tl.fromTo(cells[0], { opacity: 0, x: -50 }, { opacity: 1, x: 0, duration: 0.55, ease: 'expo.out' }, t);
      cue(t, 'pop', -9);
      tl.fromTo(cells[1], { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.45, ease: 'back.out(2.4)' }, t + 0.7);
      cue(t + 0.7, 'click', -8);
      tl.fromTo(cells[2], { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.45, ease: 'back.out(2.4)' }, t + 1.4);
      cue(t + 1.4, 'click', -8);
      say(tl, t + 0.4, lines[i][0], lines[i][1]);
    });

    // ---- 8. close (69.6 – 76)
    tl.to(mark, { opacity: 0, duration: 0.4 }, 69.6);
    clearCaption(tl, 69.6);
    tl.to('#done', { opacity: 1, duration: 0.01 }, 70.0);
    const circ = $('#donec');
    const tick = $('#donep');
    const cl = circ.getTotalLength();
    const tk = tick.getTotalLength();
    gsap.set(circ, { strokeDasharray: cl, strokeDashoffset: cl });
    gsap.set(tick, { strokeDasharray: tk, strokeDashoffset: tk });
    tl.to(circ, { strokeDashoffset: 0, duration: 0.6, ease: 'power2.inOut' }, 70.0);
    tl.to(tick, { strokeDashoffset: 0, duration: 0.4, ease: 'power3.out' }, 70.5);
    cue(70.5, 'ding', -8);
    say(tl, 70.9, 'احفظ هالجدول… وأي سؤال عليه بيصير *سهل');
    tl.to('body', { opacity: 0, duration: 1.0, ease: 'power2.in' }, 75.2);
    tl.to({}, { duration: 0.01 }, 76.2);
    return tl;
  }

  document.fonts.ready.then(() => {
    const tl = build();
    window.__duration = tl.duration();
    window.__cues = cues.sort((a, b) => a.t - b.t);
    window.__seek = (t) => { tl.seek(t, false); render(t); };
    window.__seek(0);
    window.__ready = true;
  });
})();
