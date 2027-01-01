/* Builds the DOM and one paused GSAP timeline from content.js.
   window.__seek(t) draws the frame at t seconds; window.__cues lists every sound. */
(() => {
  const root = document.getElementById('root');
  const ctx = document.getElementById('stage').getContext('2d');
  const tl = gsap.timeline({ paused: true });
  const cues = [], track = [], marks = [], warn = [];
  const cue = (t, type, db) => cues.push({ t: +t.toFixed(3), type, db });
  const el = (cls, html = '', p) => { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; if (p) p.appendChild(d); return d; };
  const math = (s) => s.replace(/_(\w)/g, '<sub>$1</sub>').replace(/\^(\w)/g, '<sup>$1</sup>').replace(/'/g, ' ′');
  const hl = (s) => s.replace(/\*([^*]+)\*/g, '<span class="k">$1</span>');

  function words(p, text) { // one span per word; *..* toggles the key colour, {..} is math
    let on = false; const out = [];
    text.match(/\S*\{[^}]*\}\S*|\S+/g).forEach((raw, i) => {
      if (i) p.appendChild(document.createTextNode(' '));
      const s = document.createElement('span'); s.className = 'w';
      if (raw.includes('{')) s.innerHTML = `<span class="m hot">${math(raw.replace(/[{}]/g, ''))}</span>`;
      else raw.split('*').forEach((part, j) => { if (j) on = !on; if (part) { const b = document.createElement('span'); if (on) b.className = 'k'; b.textContent = part; s.appendChild(b); } });
      p.appendChild(s); out.push(s);
    });
    return out;
  }
  const flow = (els, t, st, db = -25) => { tl.fromTo(els, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.32, ease: 'power3.out', stagger: st }, t); els.forEach((_, i) => cue(t + i * st, 'key', db)); return t + els.length * st; };
  const nw = (s) => s.split(/\s+/).length;
  const state = (t, s) => track.push({ t, s });

  function pair(box, en, ar, t, grow) { // English first, then its Arabic translation
    const n = en.length + ar.length, k = !grow ? 1 : n < 130 ? 1.34 : n < 200 ? 1.22 : n < 270 ? 1.1 : 1;
    const D = el('den', '', box), a = flow(words(D, en), t, 0.075);
    const d = el('dar', '', box); D.style.fontSize = `${47 * k}px`; d.style.fontSize = `${45 * k}px`; tl.fromTo(d, { borderTopColor: 'rgba(38,44,54,0)' }, { borderTopColor: 'rgba(38,44,54,1)', duration: 0.3 }, a + 0.25); cue(a + 0.3, 'pop', -15);
    return flow(words(d, ar), a + 0.4, 0.085);
  }
  const read = (en, ar) => 1.4 + nw(en) * 0.3 + nw(ar) * 0.24;

  function fit(box, max) { // shrink a block that is taller than its space
    const h = box.offsetHeight; if (h > max) { const k = max / h; box.style.transformOrigin = '50% 0'; box.style.width = `${920 / Math.max(k, 0.8)}px`; const k2 = Math.min(max / box.offsetHeight, 0.999); const s = Math.min(k2, 920 / box.offsetWidth); box.style.transformOrigin = '0 0'; box.style.transform = `scale(${s})`; if (s < 0.74) warn.push([box.innerText.slice(0, 40), +s.toFixed(2)]); }
  }

  function item(sc, it, t) {
    const box = el('item' + (sc.viz ? '' : ' tall'), '', root), inner = el('', '', box), t0 = t;
    if (it.top) box.style.top = it.top + 'px';
    tl.set(box, { autoAlpha: 1 }, t);
    if (it.tag) { const g = el('tag', `${it.tag[0]}<bdi>${it.tag[1]}</bdi>`, inner); tl.fromTo(g, { opacity: 0, x: -30 }, { opacity: 1, x: 0, duration: 0.4 }, t); cue(t, 'pop', -13); t += 0.25; }
    let end = t;
    if (it.type === 'def') { state(t0, it.s); pair(inner, it.en, it.ar, t, true); end = t + Math.max(4.6, read(it.en, it.ar)); }
    if (it.lead) { end = pair(inner, it.lead[0], it.lead[1], t); if (it.type === 'solve') state(t0, it.s); t = end + 0.5; inner.lastChild.style.marginBottom = '34px'; }
    if (it.type === 'solve') {
      if (!it.lead) state(t0, it.s);
      it.lines.forEach((h, i) => { const fin = h[0] === '!', d = el('ln m' + (fin ? ' box' : ''), fin ? h.slice(1) : h, inner); tl.fromTo(d, { opacity: 0, scale: 0.82, y: 16 }, { opacity: 1, scale: 1, y: 0, duration: 0.42, ease: 'back.out(1.8)' }, t); cue(t, fin ? 'ding' : 'click', fin ? -12 : -9); t += fin ? 1.9 : 1.55; });
      end = t + (it.lead ? Math.max(1.6, read(...it.lead) - (t - t0) + 1.2) : 1.8);
    }
    if (it.type === 'list') {
      if (sc.quick) inner.style.zoom = 1.12;
      const step = sc.quick || Math.max(2.3, 14 / (it.rows.length + 2.2));
      it.rows.forEach(([en, ar, m, s], i) => {
        const r = el('row', `<div class="e">${hl(en)}</div><div class="a">${ar}</div>${m ? `<div class="m hot">${m}</div>` : ''}`, inner);
        if (it.inline) { r.style.gridTemplateColumns = 'auto 1fr auto'; r.lastChild.style.cssText = 'grid-column:1;grid-row:1;margin:0;width:80px'; }
        if (r.children[0].textContent.length + ar.length > 44) { r.style.gridTemplateColumns = '1fr'; }
        tl.fromTo(r, { opacity: 0, x: -50 }, { opacity: 1, x: 0, duration: 0.5, ease: 'expo.out' }, t); cue(t, 'pop', -10); if (m) cue(t + 0.3, 'click', -12);
        if (it.rows.length > 1 && !sc.quick) { tl.to(r, { backgroundColor: 'rgba(243,239,231,.07)', duration: 0.3 }, t); if (i < it.rows.length - 1) tl.to(r, { backgroundColor: 'rgba(243,239,231,0)', duration: 0.3 }, t + step); }
        if (s != null) state(i ? t : t0, s); t += step;
      });
      end = t + (sc.quick ? 2.2 : 0.8);
    }
    if (it.type === 'table') {
      state(t0, 0); const cell = (x) => { const [e, a] = String(x).split('|'); return a ? (it.stack ? `<span>${e}<div class="a" style="text-align:left;direction:rtl;font-size:.9em;margin-top:3px"><bdi>${a}</bdi></div></span>` : `<span class="a" style="padding-right:26px">${a}</span>`) : `<span>${e}</span>`; };
      const mk = (cls, html, h) => { const d = el('tb ' + cls, html, inner); d.style.cssText += `grid-template-columns:${it.cols};min-height:${h}px;${cls ? '' : `font-size:${it.fs}px;font-weight:600;line-height:1.2`}`; return d; };
      const h = mk('h', it.head.map((x) => `<span class="${/[\u0600-\u06ff]/.test(x) ? 'a' : ''}" style="padding-right:26px">${x}</span>`).join(''), 54); tl.fromTo(h, { opacity: 0 }, { opacity: 1, duration: 0.4 }, t); t += 0.4;
      it.rows.forEach((r) => {
        const g = typeof r === 'string', [ge, ga] = g ? r.slice(1).split('|') : [];
        const d = g ? mk('g', `<span>${ge}</span><span class="a" style="padding-right:26px;font:600 34px 'IBM Plex Sans Arabic'">${ga}</span>`, it.rh) : mk('', it.bars ? `${cell(r[0])}${cell(r[1])}<span><div class="bar" style="width:${(r[2] / it.bars) * 100}%"></div></span><span>${r[2]}</span>` : r.map(cell).join(''), it.rh);
        tl.fromTo(d, { opacity: 0, x: -36 }, { opacity: 1, x: 0, duration: 0.4, ease: 'expo.out' }, t); cue(t, g ? 'pop' : 'click', -11);
        const b = d.querySelector('.bar'); if (b) tl.fromTo(b, { scaleX: 0 }, { scaleX: 1, duration: 0.7, ease: 'power3.out' }, t + 0.1);
        t += g ? 0.6 : it.gap;
      });
      end = t + it.hold;
    }
    fit(inner, (sc.viz ? 1800 : 1810) - (it.top || (sc.viz ? 1010 : 400)));
    tl.to(box, { autoAlpha: 0, y: -26, duration: 0.3, ease: 'power2.in' }, end - 0.3);
    return end;
  }

  let total = 0; const segs = [];
  function build() {
    const steps = document.getElementById('steps'); for (let i = 0; i < 8; i++) steps.appendChild(document.createElement('i')).appendChild(document.createElement('u'));
    // cover
    segs.push({ viz: 'cover', a: 0, b: 5.2, n: 0 }); state(0, 0); tl.set('#head', { opacity: 0 }, 0); tl.set('#cover', { autoAlpha: 1 }, 0);
    tl.fromTo('#cover .c', { opacity: 0, letterSpacing: '34px' }, { opacity: 1, letterSpacing: '12px', duration: 1, ease: 'power3.out' }, 0.2); cue(0.2, 'swipe', -12);
    tl.fromTo('#cover .t', { opacity: 0, y: 90, filter: 'blur(18px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 1, ease: 'expo.out' }, 0.7); cue(0.75, 'impact', -6);
    tl.fromTo('#cover .a', { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: 0.8, ease: 'expo.out' }, 1.5); cue(1.5, 'pop', -9);
    tl.to('#cover', { autoAlpha: 0, y: -60, duration: 0.45, ease: 'power2.in' }, 4.75); cue(5.0, 'whoosh', -12); tl.to('#head', { opacity: 1, duration: 0.5 }, 5.2);
    let t = 5.2; const first = {}, last = {};
    SCENES.forEach((sc) => {
      const a = t, n = track.length; if (!(sc.sec in first)) { first[sc.sec] = a; marks.push([sc.sec, sc.en, a]); }
      const h = el('title', `<div class="en">${sc.en}</div><div class="ar">${sc.ar}</div>`, root), en = h.firstChild;
      const w0 = (() => { en.style.cssText = 'display:inline-block;white-space:nowrap'; const w = en.offsetWidth; en.style.cssText = ''; return w; })(); if (w0 > 920) en.style.fontSize = `${Math.floor((74 * 915) / w0)}px`;
      tl.set(h, { autoAlpha: 1 }, a); tl.fromTo(en, { opacity: 0, y: 40, filter: 'blur(12px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.7, ease: 'expo.out' }, a + 0.05); tl.fromTo(h.lastChild, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.5 }, a + 0.35);
      cue(a + 0.05, 'impact', -17); cue(a + 0.35, 'plink' + (sc.sec % 3), -16); t += 0.9;
      sc.items.forEach((it) => { t = item(sc, it, t); });
      tl.to(h, { autoAlpha: 0, y: -30, duration: 0.3, ease: 'power2.in' }, t - 0.3); cue(t, 'whoosh', -15);
      if (track.length === n) state(a, 0); track[n].t = a; segs.push({ viz: sc.viz, a, b: t, n }); last[sc.sec] = t;
    });
    [...steps.children].forEach((s, i) => tl.fromTo(s.firstChild, { width: '0%' }, { width: '100%', duration: last[i + 1] - first[i + 1], ease: 'none' }, first[i + 1]));
    // close
    const e = el('', '<div class="c">END OF CHAPTER 5</div><div class="t" style="font-size:150px">Waves</div><div class="a">نهاية الفصل الخامس</div>', document.body); e.id = 'cover'; e.style.cssText = 'padding-top:1080px';
    segs.push({ viz: 'cover', a: t, b: t + 4.6, n: track.length }); state(t, 0); tl.set(e, { autoAlpha: 1 }, t); tl.fromTo(e, { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: 0.8, ease: 'expo.out' }, t + 0.1); cue(t + 0.2, 'ding', -8);
    tl.to('body', { opacity: 0, duration: 0.9 }, t + 3.7); total = t + 4.6; tl.to({}, { duration: 0.01 }, total);
  }

  function seek(t) {
    tl.seek(t, false); ctx.clearRect(0, 0, 1080, 620);
    const g = segs.find((q) => t >= q.a && t < q.b); if (!g || !g.viz) return;
    let i = g.n; while (track[i + 1] && track[i + 1].t <= t && track[i + 1].t < g.b) i++;
    let j = i; while (j > g.n && track[j - 1].s === track[i].s) j--; // keep running through items that share a state
    const u = t - track[j].t; c = ctx; ctx.save(); ctx.globalAlpha = Math.max(0, Math.min(1, u / 0.35, (g.b - t) / 0.3));
    if (g.viz === 'tree' && track[i].s) ctx.globalAlpha = Math.min(1, (g.b - t) / 0.3);
    VIZ[g.viz]({ t: g.viz === 'tree' ? u + (track[i].s ? 0 : 0) + (track[i].s ? 9 * (track[i].s > 0) : 0) : t - g.a, s: track[i].s, u }); ctx.restore();
  }

  Promise.all(['500 40px "STIX Two Text"', 'italic 500 40px "STIX Two Text"', '600 40px "IBM Plex Sans Arabic"', '400 40px "IBM Plex Sans Arabic"', '700 40px "IBM Plex Sans Arabic"'].flatMap((f) => [document.fonts.load(f, 'Aλρ'), document.fonts.load(f, 'سA')])).then(() => {
    build(); window.__duration = total; window.__cues = cues.sort((a, b) => a.t - b.t); window.__marks = marks; window.__warn = warn;
    window.__items = segs.map((s) => [s.viz, s.a, s.b]); window.__track = track; window.__seek = seek; seek(0); window.__ready = true;
  });
})();
