/* 43 Coffee Co. — one pinned stage, one scrubbed timeline (seconds ≈ the reference clip), plus a
   real-time canvas for beans, grounds, splash, ripples and bubbles whose emitters the timeline drives. */
(() => {
  gsap.registerPlugin(ScrollTrigger);
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stage = $('.stage');
  const U = () => parseFloat(getComputedStyle(stage).getPropertyValue('--u')) || Math.min(innerHeight / 100, innerWidth * 0.014);
  // --u is a calc() string in CSS; measure it once per resize instead
  let u = 1;
  const probe = document.createElement('i');
  probe.style.cssText = 'position:absolute;visibility:hidden;width:calc(100*var(--u));height:0';
  stage.appendChild(probe);
  const measure = () => { u = probe.getBoundingClientRect().width / 100 || U(); };
  measure();

  /* ---------- smooth scroll ---------- */
  let lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  /* ---------- elements ---------- */
  const el = {
    order: $('.w-order'), coffee: $('.w-coffee'), heroFoot: $('.hero-foot'), hint: $('.scroll-hint'),
    rigG: $('.rig-grind'), hopE: $('.hopper-empty'), hopF: $('.hopper-full'), grinder: $('.grinder'),
    halfL: $('.half-l'), halfR: $('.half-r'), burr: $('.burr'),
    grind: $('.t-grind'), bloom: $('.t-bloom'),
    counter: $('.counter'), surface: $('.surface'), menuBg: $('.menu-bg'),
    rigP: $('.rig-pour'), dripper: $('.dripper'), carafe: $('.carafe'), kettle: $('.kettle'),
    water: $('.stream.water'), drip: $('.stream.drip'),
    drop: $('.t-drop'), dropWords: $$('.drop-head span'), dropKick: $('.t-drop .kicker'),
    menu: $('.t-menu'), espresso: $('.espresso'), cards: $$('.cards li'),
    dots: $$('.dots li'), dotsWrap: $('.dots'),
    mk: { mouth: $('.mk-mouth'), burr: $('.mk-burr'), filter: $('.mk-filter'), spout: $('.mk-spout'), tip2: $('.mk-tip2'), impact: $('.mk-impact') }
  };
  const fx = { beans: 0, grounds: 0, water: 0, drip: 0 };

  /* ---------- timeline ---------- */
  const tl = gsap.timeline({ defaults: { ease: 'power2.inOut' }, paused: true });
  const blurIn = (t, at, d = 0.55) => tl.fromTo(t, { opacity: 0, filter: 'blur(14px)' }, { opacity: 1, filter: 'blur(0px)', duration: d, ease: 'power3.out' }, at);
  const blurOut = (t, at, d = 0.4, y = -3) => tl.to(t, { opacity: 0, filter: 'blur(12px)', y: () => y * u, duration: d, ease: 'power2.in' }, at);
  const wipe = (t, at, d = 0.6, st = 0.12) => tl.fromTo(t, { clipPath: 'inset(-10% 100% -10% 0%)', filter: 'blur(10px)', x: () => -2 * u },
    { clipPath: 'inset(-10% 0% -10% 0%)', filter: 'blur(0px)', x: 0, duration: d, stagger: st, ease: 'power3.out' }, at);

  // HERO 0 → 1
  tl.to(fx, { beans: 1, duration: 0.12, ease: 'none' }, 0.04)
    .fromTo(el.hopF, { '--f': 0 }, { '--f': 100, duration: 0.85, ease: 'power1.inOut' }, 0.2)
    .to(fx, { beans: 0, duration: 0.15, ease: 'none' }, 0.95)
    .to(el.order, { x: () => -0.42 * innerWidth, opacity: 0, filter: 'blur(16px)', duration: 0.65, ease: 'power2.in' }, 0.15)
    .to(el.coffee, { x: () => 0.42 * innerWidth, opacity: 0, filter: 'blur(16px)', duration: 0.65, ease: 'power2.in' }, 0.15)
    .to([el.heroFoot, el.hint], { opacity: 0, y: () => 2 * u, duration: 0.35 }, 0.1);

  // GRIND 0.8 → 3.9
  tl.fromTo(el.rigG, { '--x': 0, '--y': 0, '--s': 1, '--k': 1 }, { '--x': 9, '--y': -12, '--s': 1.04, '--k': 0.8, duration: 0.95 }, 0.8);
  blurIn($('.kicker', el.grind), 0.95, 0.4);
  wipe($$('.t-grind .ln>span'), 1.0, 0.6, 0.14);
  tl.fromTo($('.t-grind .script'), { clipPath: 'inset(0% 100% 0% 0%)', opacity: 0 }, { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1, duration: 0.45, ease: 'power2.out' }, 1.4);
  blurIn($('.t-grind .body'), 1.45, 0.45);
  // lift the hopper, open the body around the burr
  tl.to([el.hopE, el.hopF], { '--y': -16, duration: 0.4, ease: 'power1.inOut' }, 1.85)
    .to([el.hopE, el.hopF], { '--y': -95, duration: 0.35, ease: 'power2.in' }, 2.25)
    .to([el.hopE, el.hopF], { '--o': 0, duration: 0.1, ease: 'none' }, 2.5)
    .set(el.grinder, { '--o': 0 }, 1.9).set([el.halfL, el.halfR], { '--o': 1 }, 1.9)
    .fromTo(el.burr, { '--o': 0 }, { '--o': 1, duration: 0.05, ease: 'none' }, 1.9)
    .fromTo(el.halfL, { '--x': 0.85 }, { '--x': -26, duration: 0.5 }, 1.9)
    .fromTo(el.halfR, { '--x': -0.85 }, { '--x': 26, duration: 0.5 }, 1.9);
  blurOut(el.grind, 2.1, 0.4);
  // camera follows the burr down; grounds start
  tl.to(el.rigG, { '--x': 4, '--y': -70, '--s': 1, '--k': 0, duration: 0.5, ease: 'power2.inOut' }, 2.4)
    .to(el.halfL, { '--x': -32, duration: 0.5 }, 2.4).to(el.halfR, { '--x': 32, duration: 0.5 }, 2.4)
    .to(fx, { grounds: 1, duration: 0.12, ease: 'none' }, 2.5)
    .to(el.rigG, { '--y': -80, duration: 0.5, ease: 'power1.inOut' }, 2.95)
    .to([el.halfL, el.halfR], { '--y': 28, duration: 0.4, ease: 'power1.in' }, 2.95)
    .to([el.halfL, el.halfR], { '--y': -40, duration: 0.25, ease: 'power2.in' }, 3.35)
    .to(el.burr, { '--y': 58, duration: 0.4, ease: 'power1.inOut' }, 2.95)
    .to(el.burr, { '--y': -10, duration: 0.35, ease: 'power2.in' }, 3.35)
    .to(el.burr, { '--o': 0, duration: 0.05, ease: 'none' }, 3.68)
    .to(fx, { grounds: 0, duration: 0.15, ease: 'none' }, 3.75);

  // POUR 3.3 → 5.4
  tl.fromTo(el.counter, { '--ty': 100 }, { '--ty': 0, duration: 0.55, ease: 'power2.out' }, 3.3)
    .fromTo(el.rigP, { '--y': 110 }, { '--y': 12, duration: 0.55, ease: 'power2.out' }, 3.3)
    .fromTo(el.kettle, { '--x': 50, '--y': 6, '--r': 8, '--s': 1.1, '--kk': 1 }, { '--x': 50, '--y': 6, '--r': 8, '--s': 1.1, '--kk': 1, duration: 0.01 }, 3.3);
  blurIn($('.kicker', el.bloom), 3.65, 0.35);
  wipe($$('.t-bloom .ln>span'), 3.68, 0.55, 0.12);
  tl.fromTo($('.t-bloom .script'), { clipPath: 'inset(0% 100% 0% 0%)', opacity: 0 }, { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1, duration: 0.4, ease: 'power2.out' }, 4.25);
  blurIn($('.stats'), 4.0, 0.4);
  const st = { t: 44, d: 6, s: 39 };
  const dd = { t: $('[data-k=temp]'), d: $('[data-k=dose]'), s: $('[data-k=time]') };
  const paint = () => { dd.t.textContent = Math.round(st.t) + '°C'; dd.d.textContent = Math.round(st.d) + 'g'; const s = Math.round(st.s); dd.s.textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  tl.fromTo(st, { t: 44, d: 6, s: 39 }, { t: 92, d: 18, s: 210, duration: 0.9, ease: 'power1.out', onUpdate: paint }, 4.0);
  tl.to(el.kettle, { '--x': 4.0, '--y': -24, '--r': -32, '--s': 1.25, '--kk': 0, duration: 0.5, ease: 'power2.inOut' }, 4.2)
    .to(fx, { water: 1, duration: 0.08, ease: 'none' }, 4.62)
    .to(el.rigP, { '--y': 0, duration: 0.6, ease: 'power1.inOut' }, 4.4)
    .to(fx, { water: 0, duration: 0.08, ease: 'none' }, 5.08)
    .to(el.kettle, { '--x': 40, '--y': -70, '--r': -12, duration: 0.45, ease: 'power2.in' }, 5.1);
  blurOut(el.bloom, 5.0, 0.35);

  // DROP 5.1 → 7.9
  tl.to(el.rigP, { '--y': -94.6, duration: 0.55, ease: 'power2.inOut' }, 4.95)
    .to(el.counter, { '--ty': -34, duration: 0.55, ease: 'power2.inOut' }, 4.95)
    .fromTo(el.surface, { '--ty': 100 }, { '--ty': 0, duration: 0.5, ease: 'power2.out' }, 5.0)
    .to(el.dripper, { '--o': 0, duration: 0.15, ease: 'none' }, 5.15)
    .to(el.carafe, { '--o': 1, duration: 0.15, ease: 'none' }, 5.15)
    .to(fx, { drip: 1, duration: 0.1, ease: 'none' }, 5.2);
  blurIn($('.t-drop .kicker'), 5.85, 0.35);
  tl.fromTo(el.dropWords, { opacity: 0, filter: 'blur(18px)', scale: 1.06 }, { opacity: 1, filter: 'blur(0px)', scale: 1, duration: 0.55, stagger: 0.06, ease: 'power3.out' }, 5.75);

  // MENU 7.9 → 10
  tl.fromTo(el.menuBg, { '--ty': 100 }, { '--ty': 0, duration: 0.7, ease: 'power2.inOut' }, 7.9)
    .to(el.drop, { y: () => -16 * u, opacity: 0, filter: 'blur(10px)', duration: 0.5, ease: 'power2.in' }, 7.95)
    .to(fx, { drip: 0, duration: 0.1, ease: 'none' }, 8.35)
    .fromTo(el.espresso, { '--s': 1.12 }, { '--s': 1, duration: 0.9, ease: 'power2.out' }, 7.9);
  blurIn($('.kicker', el.menu), 8.5, 0.35);
  wipe($$('.t-menu .ln>span'), 8.55, 0.5, 0);
  tl.fromTo($('.t-menu .script'), { clipPath: 'inset(0% 100% 0% 0%)', opacity: 0 }, { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1, duration: 0.4, ease: 'power2.out' }, 8.85)
    .fromTo(el.cards, { opacity: 0, y: () => 46 * u, rotation: 7, rotationY: -28, transformOrigin: '0% 100%' },
      { opacity: 1, y: 0, rotation: 0, rotationY: 0, duration: 0.55, stagger: 0.11, ease: 'power3.out' }, 8.95)
    .set({}, {}, 10);

  // dots
  const marks = [0, 0.9, 3.6, 5.6, 7.9];
  let lastDot = -1, dark = false;
  const syncDots = time => {
    let i = 0; marks.forEach((m, k) => { if (time >= m) i = k; });
    if (i !== lastDot) { el.dots.forEach((d, k) => d.classList.toggle('on', k === i)); lastDot = i; }
    const dk = time > 5.85 && time < 8.1;
    if (dk !== dark) { el.dotsWrap.classList.toggle('dark', dk); dark = dk; }
  };

  const brew = $('.brew');
  const trig = ScrollTrigger.create({
    trigger: brew, start: 'top top', end: 'bottom bottom', scrub: reduce ? true : 0.7, animation: tl,
    onUpdate: () => syncDots(tl.time())
  });
  syncDots(0);

  /* ---------- nav ---------- */
  const goTo = p => { const y = trig.start + p * (trig.end - trig.start); lenis ? lenis.scrollTo(y, { duration: 2.2 }) : scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' }); };
  $$('[data-go]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); goTo(parseFloat(a.dataset.go)); }));
  $$('a[href="#visit"]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); lenis ? lenis.scrollTo('#visit', { duration: 2 }) : $('#visit').scrollIntoView({ behavior: 'smooth' }); }));
  $$('a[href="#top"]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); lenis ? lenis.scrollTo(0, { duration: 2 }) : scrollTo({ top: 0, behavior: 'smooth' }); }));
  $$('.cards button').forEach(b => b.addEventListener('click', () => { const on = b.classList.toggle('added'); b.textContent = on ? 'Added' : 'Add'; }));

  /* ---------- canvas fx ---------- */
  const cv = $('.fx'), ctx = cv.getContext('2d');
  let W = 0, H = 0, dpr = 1;
  const resize = () => {
    measure();
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = stage.clientWidth; H = stage.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  addEventListener('resize', () => { resize(); ScrollTrigger.refresh(); });

  const pt = m => { const r = m.getBoundingClientRect(); return { x: r.left, y: r.top }; };
  const rnd = (a, b) => a + Math.random() * (b - a);
  const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;

  const beans = [], grounds = [], splash = [], ripples = [], bubbles = [];
  let accB = 0, accG = 0, accS = 0, accBub = 0, rippleT = 0;
  const brown = ['#2b1408', '#3a1c0c', '#4a2512', '#5c2f17', '#6e3a1d', '#83492a'];

  const drawBean = b => {
    ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.a);
    const rx = b.r, ry = b.r * 0.7;
    const g = ctx.createRadialGradient(-rx * .35, -ry * .4, rx * .1, 0, 0, rx * 1.1);
    g.addColorStop(0, '#8a4f2a'); g.addColorStop(.55, '#4a2410'); g.addColorStop(1, '#1e0d05');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(20,8,2,.85)'; ctx.lineWidth = Math.max(1, rx * .13);
    ctx.beginPath(); ctx.moveTo(-rx * .8, 0); ctx.bezierCurveTo(-rx * .3, ry * .35, rx * .3, -ry * .35, rx * .8, 0); ctx.stroke();
    ctx.restore();
  };

  let last = performance.now(), visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(stage);

  const frame = now => {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 1 / 20); last = now;
    if (!visible) return;
    ctx.clearRect(0, 0, W, H);
    const time = performance.now() / 1000;

    /* beans → hopper */
    if (fx.beans > 0.01 && !reduce) {
      accB += dt * 70 * fx.beans;
      const m = pt(el.mk.mouth);
      while (accB > 1) { accB--; beans.push({ x: m.x + gauss() * 9 * u, y: -rnd(2, 12) * u, vy: rnd(40, 70) * u, vx: gauss() * 2 * u, r: rnd(.85, 1.15) * u, a: rnd(0, 6.3), va: rnd(-6, 6) }); }
    }
    if (beans.length) {
      const hr = el.hopF.getBoundingClientRect();
      const f = parseFloat(getComputedStyle(el.hopF).getPropertyValue('--f')) || 0;
      const fillY = hr.bottom - hr.height * (0.14 + 0.72 * f / 100) ;
      for (let i = beans.length - 1; i >= 0; i--) {
        const b = beans[i];
        b.vy += 150 * u * dt; b.y += b.vy * dt; b.x += b.vx * dt; b.a += b.va * dt;
        if (b.y > Math.max(fillY, hr.top + hr.height * .12) + rnd(-2, 2) * u) { beans.splice(i, 1); continue; }
        drawBean(b);
      }
    }

    /* grounds from the burr, caught by the dripper */
    if (fx.grounds > 0.01 && !reduce) {
      accG += dt * 2600 * fx.grounds;
      const m = pt(el.mk.burr);
      const sc = parseFloat(getComputedStyle(el.rigG).getPropertyValue('--s')) || 1;
      // dense body of the stream, under the flying particles
      const fl = parseFloat(getComputedStyle(el.rigP).getPropertyValue('--y')) < 60 ? pt(el.mk.filter).y : H;
      const gw = 4.2 * u * sc, gr = ctx.createLinearGradient(m.x - gw, 0, m.x + gw, 0);
      gr.addColorStop(0, 'rgba(70,32,12,0)'); gr.addColorStop(.25, `rgba(70,32,12,${.6 * fx.grounds})`); gr.addColorStop(.5, `rgba(88,40,16,${.9 * fx.grounds})`); gr.addColorStop(.75, `rgba(60,26,10,${.6 * fx.grounds})`); gr.addColorStop(1, 'rgba(60,26,10,0)');
      ctx.fillStyle = gr; ctx.fillRect(m.x - gw, m.y, gw * 2, Math.max(0, fl - m.y));
      while (accG > 1) {
        accG--;
        const spray = Math.random() < .2;
        grounds.push({ x: m.x + gauss() * (spray ? 9 : 4.6) * u * sc, y: m.y - rnd(0, spray ? 12 : 4) * u * sc,
          vx: gauss() * (spray ? 26 : 5) * u, vy: rnd(spray ? -8 : 14, spray ? 14 : 46) * u,
          s: rnd(.1, spray ? .26 : .34) * u, c: brown[(Math.random() * brown.length) | 0], a: spray ? rnd(.25, .6) : rnd(.7, 1), life: spray ? rnd(.35, .8) : 4 });
      }
    }
    if (grounds.length) {
      const fr = pt(el.mk.filter);
      const pourOn = parseFloat(getComputedStyle(el.rigP).getPropertyValue('--y')) < 60;
      const floor = pourOn ? fr.y + 3 * u : H + 20;
      const cx = pt(el.mk.burr).x;
      for (let i = grounds.length - 1; i >= 0; i--) {
        const g = grounds[i];
        g.life -= dt; g.vy += 120 * u * dt;
        g.vx += (cx - g.x) * 0.9 * dt; // gentle pull back into a column
        g.x += g.vx * dt; g.y += g.vy * dt;
        if (g.life <= 0 || g.y > floor + rnd(-1.5, 1.5) * u) { grounds.splice(i, 1); continue; }
        ctx.globalAlpha = g.a * Math.min(1, g.life * 4); ctx.fillStyle = g.c; ctx.fillRect(g.x, g.y, g.s, g.s * 1.6);
      }
      ctx.globalAlpha = 1;
    }

    /* kettle stream */
    if (fx.water > 0.01) {
      const rr = el.rigP.getBoundingClientRect(), a = pt(el.mk.spout), b = pt(el.mk.filter);
      const h = Math.max(0, b.y - a.y + 1.5 * u);
      el.water.style.cssText = `opacity:${fx.water};left:${a.x - rr.left}px;top:${a.y - rr.top}px;height:${h}px;transform:translateX(-50%) scaleX(${1 + Math.sin(time * 23) * .12})`;
    } else if (el.water.style.opacity !== '0') el.water.style.opacity = '0';

    /* carafe drip, splash, ripples, bubbles */
    if (fx.drip > 0.01) {
      const a = pt(el.mk.tip2), b = pt(el.mk.impact);
      const h = Math.max(0, b.y - a.y);
      el.drip.style.cssText = `opacity:${fx.drip * Math.min(1, el.carafe.style.getPropertyValue('--o') || getComputedStyle(el.carafe).getPropertyValue('--o'))};left:${a.x}px;top:${a.y}px;height:${h}px;transform:translateX(-50%) scaleX(${1 + Math.sin(time * 17) * .1 + Math.sin(time * 41) * .05})`;
      if (!reduce) {
        // ripples
        rippleT -= dt;
        if (rippleT <= 0) { ripples.push({ t: 0 }); rippleT = 0.62; }
        // crown splash
        accS += dt * 55 * fx.drip;
        while (accS > 1) { accS--; splash.push({ x: b.x + gauss() * .6 * u, y: b.y, vx: gauss() * 9 * u, vy: -rnd(10, 30) * u, s: rnd(.25, .6) * u }); }
        // bubbles under the surface
        accBub += dt * 4.5 * fx.drip;
        while (accBub > 1) { accBub--; bubbles.push({ x: b.x + gauss() * 14 * u, y: b.y + rnd(6, 36) * u, vy: -rnd(1, 2.6) * u, r: rnd(.7, 2) * u, life: rnd(2, 4.5), t: 0, ph: rnd(0, 6) }); }
      }
      // draw bubbles
      for (let i = bubbles.length - 1; i >= 0; i--) {
        const q = bubbles[i]; q.t += dt; q.y += q.vy * dt; q.x += Math.sin(time * 2 + q.ph) * .4 * u * dt;
        if (q.t > q.life || q.y < b.y + 1.2 * u) { bubbles.splice(i, 1); continue; }
        const al = Math.min(1, q.t * 2, (q.life - q.t)) * fx.drip;
        const gr = ctx.createRadialGradient(q.x - q.r * .3, q.y - q.r * .35, 0, q.x, q.y, q.r);
        gr.addColorStop(0, `rgba(255,222,170,${.9 * al})`); gr.addColorStop(.25, `rgba(236,150,70,${.65 * al})`); gr.addColorStop(.6, `rgba(150,70,22,${.3 * al})`); gr.addColorStop(1, 'rgba(60,24,6,0)');
        ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(q.x, q.y, q.r, 0, 7); ctx.fill();
      }
      // ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i]; r.t += dt;
        const k = r.t / 2.6; if (k >= 1) { ripples.splice(i, 1); continue; }
        const rad = (1.5 + 22 * (1 - Math.pow(1 - k, 2.2))) * u, ry = rad * .13, al = (1 - k) * fx.drip;
        ctx.lineWidth = Math.max(1.5, .7 * u * (1 - k * .5));
        ctx.strokeStyle = `rgba(16,6,1,${.95 * al})`; ctx.beginPath(); ctx.ellipse(b.x, b.y + .15 * u, rad, ry, 0, 0, 7); ctx.stroke();
        ctx.strokeStyle = `rgba(240,180,120,${.75 * al})`; ctx.beginPath(); ctx.ellipse(b.x, b.y - .25 * u, rad * .985, ry * .9, 0, Math.PI, 2 * Math.PI); ctx.stroke();
      }
      // impact dome
      ctx.fillStyle = `rgba(70,28,8,${.9 * fx.drip})`;
      ctx.beginPath(); ctx.ellipse(b.x, b.y, (1.6 + Math.sin(time * 9) * .25) * u, .55 * u, 0, Math.PI, 2 * Math.PI); ctx.fill();
      for (let i = splash.length - 1; i >= 0; i--) {
        const s = splash[i]; s.vy += 160 * u * dt; s.x += s.vx * dt; s.y += s.vy * dt;
        if (s.y > b.y) { splash.splice(i, 1); continue; }
        ctx.fillStyle = `rgba(150,70,20,${.85 * fx.drip})`; ctx.beginPath(); ctx.arc(s.x, s.y, s.s, 0, 7); ctx.fill();
        ctx.fillStyle = `rgba(255,205,140,${.6 * fx.drip})`; ctx.beginPath(); ctx.arc(s.x - s.s * .3, s.y - s.s * .3, s.s * .35, 0, 7); ctx.fill();
      }
    } else {
      if (el.drip.style.opacity !== '0') el.drip.style.opacity = '0';
      ripples.length = splash.length = bubbles.length = 0;
    }
  };
  requestAnimationFrame(frame);

  /* ---------- ready ---------- */
  const imgs = $$('img');
  Promise.all(imgs.map(i => i.complete ? 1 : new Promise(r => { i.onload = i.onerror = r; }))).then(() => {
    document.documentElement.classList.add('ready');
    ScrollTrigger.refresh();
  });
  if (document.fonts) document.fonts.ready.then(() => ScrollTrigger.refresh());
})();
