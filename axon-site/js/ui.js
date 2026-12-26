// Tag chips and study cards. Each study lists the tags that show it.
(() => {
  const REMOTE = 'https://pub-86dc5b5484314368ac5436a674b0d919.r2.dev/aaaf/';
  const TAGS = ['All', 'Light', 'Physics', 'Fluids', 'Grid', 'Audio', 'Volumes', 'Particles', 'Capture', 'Render'];
  const CARDS = [
    { f: 'oraciteslArea', l: 'Lattices\n/ zone', r: 'Ambient light\n/ study', t: ['Light', 'Grid', 'Volumes'] },
    { f: 'facet-glass-hero', l: 'Prism\n/ shell', r: 'Dispersion hero\n/ render', t: ['Light', 'Render'] },
    { f: 'stellarmind-hero', l: 'Nebular\n/ loop', r: 'Procedural hero\n/ sequence', t: ['Particles', 'Fluids', 'Audio', 'Render'] },
    { f: 'thedropthroughArea', l: 'Fall\n/ forward', r: 'Dolly track\n/ study', t: ['Physics', 'Capture'] },
  ];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, tags = document.querySelector('.tags'), list = document.querySelector('.list');
  const cards = CARDS.map((c) => {
    const e = document.createElement('article'); e.className = 'card';
    const v = document.createElement('video'); Object.assign(v, { muted: true, loop: true, playsInline: true, preload: 'metadata', autoplay: !still, controls: still });
    v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('aria-label', c.l.replace('\n', ' '));
    [window.AXON_LOCAL && `media/${c.f}.mp4`, REMOTE + c.f + '.mp4'].filter(Boolean).forEach((src) => { const s = document.createElement('source'); s.src = src; s.type = 'video/mp4'; v.append(s); });
    const t = document.createElement('div'); t.className = 'thumb'; t.append(v);
    const m = document.createElement('div'); m.className = 'meta'; [c.l, c.r].forEach((x) => { const s = document.createElement('span'); s.textContent = x; m.append(s); });
    e.append(t, m); list.append(e); return { e, v, t: c.t };
  });
  // Only the videos in view play.
  if (!still) { const io = new IntersectionObserver((es) => es.forEach((x) => (x.isIntersecting ? x.target.play().catch(() => {}) : x.target.pause())), { root: list }); cards.forEach((c) => io.observe(c.v)); }
  TAGS.forEach((name, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.textContent = name; b.setAttribute('aria-pressed', i === 0);
    b.onclick = () => { [...tags.children].forEach((x) => x.setAttribute('aria-pressed', x === b)); cards.forEach((c) => { c.e.hidden = i > 0 && !c.t.includes(name); }); list.scrollTop = 0; };
    tags.append(b);
  });
  document.querySelector('.about a[href="#"]').onclick = (e) => { e.preventDefault(); tags.firstChild.click(); };
})();
