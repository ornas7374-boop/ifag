(() => {
  const S = window.SITES, T = window.TOOLS, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const main = $('#main'), CATS = ['Product', 'Studio', 'Property'], by = (id) => S.find((s) => s.id === id);
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('nuskha-' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('nuskha-' + k, JSON.stringify(v)); } catch { /* private mode: keep it for this visit only */ } } };
  let saved = store.get('saved', []), moving = store.get('moving', !calm.matches), query = '', gridY = 0, last = '';
  if (!Array.isArray(saved)) saved = []; saved = saved.filter(by);

  const I = {
    pen: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1-4.5L16 4.5l3.5 3.5L8.5 19zM13.5 7l3.5 3.5"/></svg>',
    mark: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3.500h12v17l-6-4.500-6 4.500z"/></svg>',
    pic: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v14H4zM4 16l4.500-4.500 4 4 3-3L20 17M15.500 9.200h.01"/></svg>',
    out: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5H5v14h14v-3M13 5h6v6M19 5l-9 9"/></svg>',
    pause: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 2h3.500v12H3zM9.500 2H13v12H9.500z"/></svg>', play: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 1.800 14 8 4 14.200z"/></svg>',
  };
  let tt; const toast = (m) => { const t = $('.toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2600); };
  async function copy(text) {
    try { await navigator.clipboard.writeText(text); return true; } catch { /* fall back to a selection */ }
    const a = document.createElement('textarea'); a.value = text; a.style.cssText = 'position:fixed;opacity:0'; document.body.append(a); a.select(); let ok = false; try { ok = document.execCommand('copy'); } catch { ok = false; } a.remove(); return ok;
  }
  const count = () => { $('#nsaved').textContent = saved.length || ''; };

  /* ---------- the prompt, shown as a document; the copy button gives the plain text ---------- */
  const line = (t) => esc(t).replace(/#[0-9a-fA-F]{6}\b/g, (h) => `<span class="sw" style="background:${h}"></span>${h}`);
  function doc(md) {
    const L = md.split('\n'), out = []; let i = 0;
    while (i < L.length) {
      const l = L[i];
      if (!l.trim()) { i++; continue; }
      if (l.startsWith('# ')) { out.push(`<h3>${line(l.slice(2))}</h3>`); i++; } else if (l.startsWith('## ')) { out.push(`<h4>${line(l.slice(3))}</h4>`); i++; }
      else if (l.startsWith('|')) {
        const rows = []; while (i < L.length && L[i].startsWith('|')) rows.push(L[i++].split('|').slice(1, -1).map((c) => c.trim()));
        const cell = (g) => (r) => `<tr>${r.map((c) => `<${g}>${line(c)}</${g}>`).join('')}</tr>`;
        out.push(`<div class="tb" tabindex="0" role="region" aria-label="Table"><table>${cell('th')(rows[0])}${rows.slice(2).map(cell('td')).join('')}</table></div>`);
      } else if (/^(- |\d+\. )/.test(l)) {
        const g = l.startsWith('- ') ? 'ul' : 'ol', re = g === 'ul' ? /^- / : /^\d+\. /, li = []; while (i < L.length && re.test(L[i])) li.push(`<li>${line(L[i++].replace(re, ''))}</li>`); out.push(`<${g}>${li.join('')}</${g}>`);
      } else { out.push(`<p>${line(l)}</p>`); i++; }
    }
    return out.join('');
  }

  /* ---------- moving previews: only the ones on screen load and play ---------- */
  // media/<id>.webp is a moving picture, <id>-1.webp a still one
  const eye = new IntersectionObserver((es) => es.forEach((e) => { e.target._in = e.isIntersecting; run(e.target); }), { rootMargin: '200px 0px' });
  let noVideo = false;   // a phone in low power mode refuses to start videos; a moving picture still plays there
  const swap = (shot, move) => { const m = $('img', shot), to = `media/${shot.closest('[data-id]').dataset.id}${move ? '' : '-1'}.webp`; if (m.getAttribute('src') !== to) m.src = to; };
  function picture(shot) { if (!shot._in || !moving) return; const v = $('video', shot); shot._pic = true; v.pause(); v.classList.remove('ok'); swap(shot, true); }
  function run(shot) {
    const v = $('video', shot); if (!v) return; clearTimeout(shot._late);
    if (!shot._in || !moving) { if (v.src) v.pause(); if (!moving) { v.classList.remove('ok'); swap(shot, false); } return; }
    if (noVideo || shot._pic) { picture(shot); return; }
    if (!v.src) { v.muted = true; v.src = v.dataset.src; v.addEventListener('playing', () => { clearTimeout(shot._late); if (!shot._pic) v.classList.add('ok'); }); }
    v.play().catch((e) => { if (e.name === 'NotAllowedError') noVideo = true; if (e.name !== 'AbortError') picture(shot); });
    shot._late = setTimeout(() => { if (v.currentTime === 0) picture(shot); }, 4000);
    if (v.currentTime > 0) v.classList.add('ok');
  }
  const card = (s) => `<li><a class="card" href="#${s.id}" data-id="${s.id}"><span class="shot"><i><img src="media/${s.id}-1.webp" alt="" width="960" height="600" loading="lazy" decoding="async"><video data-src="media/${s.id}.mp4" muted loop playsinline preload="none" tabindex="-1" aria-hidden="true"></video></i><span class="open" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 3a9 9 0 1 0 9 9"/></svg>Opening design…</span></span><span class="cap"><b>${esc(s.title)}</b><span>${esc(s.section)}</span></span></a></li>`;
  function watch(root) {
    $$('.shot', root).forEach((e) => eye.observe(e));
    $$('.shot img', root).forEach((m) => { const f = () => m.classList.add('ok'); m.complete && m.naturalWidth ? f() : m.addEventListener('load', f); });
  }
  const match = (s) => { const t = `${s.title} ${s.cat} ${s.section} ${s.desc} ${s.stack.join(' ')} ${s.prompt}`.toLowerCase(); return query.toLowerCase().split(/\s+/).filter(Boolean).every((w) => t.includes(w)); };

  function gallery(view) {
    const cat = CATS.find((c) => c.toLowerCase() === view), sv = view === 'saved';
    let list = sv ? saved.map(by) : cat ? S.filter((s) => s.cat === cat) : S; if (query) list = list.filter(match);
    const chip = (h, n, on) => `<a class="chip" href="#${h}"${on ? ' aria-current="page"' : ''}>${n}</a>`;
    main.innerHTML = `<div class="in"><div class="top"><h1>${sv ? 'Saved prompts' : 'Moving websites, and the prompt behind each one'}</h1><a class="ghost pic" href="#image">${I.pic}Get a prompt from your image</a>${moving ? '' : '<button class="ghost pic" type="button" data-move>Play the previews</button>'}<nav class="chips" aria-label="Categories">${chip('all', 'All', !cat && !sv)}${CATS.map((c) => chip(c.toLowerCase(), c, c === cat)).join('')}${chip('templates', 'Templates')}</nav></div><div id="list"></div></div>`;
    fill(list, sv); document.title = 'Nuskha: website prompt library';
  }
  function fill(list, sv) {
    const none = query ? `<p class="none">No prompt matches “${esc(query)}”. Try a material, a product or a tool, or <a href="#all" data-clear>see all prompts</a>.</p>` : `<p class="none">Nothing saved yet. Open a design and press Save to keep it here. <a href="#all">See all prompts</a>.</p>`;
    $('#list').innerHTML = list.length ? `<ul class="grid">${list.map(card).join('')}</ul>` : none; watch($('#list')); void sv;
  }

  function detail(s) {
    const i = S.indexOf(s), rel = [...S.slice(i + 1), ...S.slice(0, i)].sort((a, b) => (b.cat === s.cat) - (a.cat === s.cat)).slice(0, 3), on = saved.includes(s.id);
    main.innerHTML = `<div class="in"><nav class="crumb" aria-label="Breadcrumb"><a href="#all">All sites</a><i>/</i><a href="#${s.cat.toLowerCase()}">${s.cat}</a><i>/</i><b aria-current="page">${esc(s.title)}</b></nav>
    <article class="one"><div class="media"><div><video src="media/${s.id}.mp4" poster="media/${s.id}-1.webp" muted loop playsinline aria-label="Moving preview of ${esc(s.title)}"></video><button class="play" type="button"></button></div></div>
    <div class="info"><div class="tags"><span>Full prompt</span><span>Video</span><span>Live site</span></div><h1>${esc(s.title)}</h1><p class="sub">${s.cat} · ${esc(s.section)}</p><p class="desc">${esc(s.desc)}</p>
      <div class="get"><button class="white" type="button" data-copy>Copy prompt</button><a class="ghost" href="${s.live}" target="_blank" rel="noopener">${I.out}Open live site</a></div>
      <button class="ghost pic" type="button" data-like>${I.pen}Make one like this</button>
      <div class="in5"><span>Open in</span>${T.map((t) => `<a href="${t.u}" target="_blank" rel="noopener" data-tool="${t.n}" aria-label="Copy the prompt and open ${t.n}" title="${t.n}"><svg viewBox="0 0 24 24" fill="${t.c}" aria-hidden="true"><path d="${t.d}"/></svg></a>`).join('')}</div>
      <button class="ghost" type="button" data-save aria-pressed="${on}">${I.mark}<span>${on ? 'Saved' : 'Save'}</span></button>
      <dl class="facts"><dt>Category</dt><dd>${s.cat}</dd><dt>Section</dt><dd>${esc(s.section)}</dd><dt>Builds</dt><dd>${esc(s.builds)}</dd><dt>Made with</dt><dd>${esc(s.stack.join(', '))}</dd><dt>Added</dt><dd>${s.added}</dd></dl></div></article>
    <div class="stills" aria-label="Screens" role="group">${[1, 2, 3, 4].map((k) => `<img src="media/${s.id}-${k}.webp" alt="${esc(s.title)}, screen ${k} of 4" width="1120" height="700" loading="lazy">`).join('')}</div>
    <section class="like" id="like"></section>
    <section class="full"><div class="fh"><div><h2>The full prompt</h2><p>${s.words.toLocaleString('en')} words</p></div><button class="white" type="button" data-copy>Copy prompt</button></div><div class="doc">${doc(s.prompt)}</div></section>
    <section class="more"><h2>More like this</h2><ul class="grid">${rel.map(card).join('')}</ul></section></div>`;
    document.title = s.title + ' | Nuskha'; watch($('.more')); likeForm(s);
    $('[data-like]').onclick = () => { $('#like').scrollIntoView({ block: 'start', behavior: calm.matches ? 'auto' : 'smooth' }); $('#project').focus({ preventScroll: true }); };
    const v = $('.media video'), b = $('.play'), show = () => { b.innerHTML = v.paused ? I.play : I.pause; b.setAttribute('aria-label', v.paused ? 'Play preview' : 'Pause preview'); };
    v.onplay = v.onpause = show; show(); b.onclick = () => (v.paused ? v.play().catch(() => {}) : v.pause()); if (moving) v.play().catch(() => {});
    $$('.get [data-copy],.full [data-copy]').forEach((c) => { c.onclick = async () => { const ok = await copy(s.prompt); toast(ok ? 'Prompt copied' : 'Copying is blocked here. Select the text of the prompt below.'); if (ok) { c.style.minWidth = c.offsetWidth + 'px'; c.textContent = 'Copied'; setTimeout(() => { c.textContent = 'Copy prompt'; }, 1800); } }; });
    $$('.info [data-tool]').forEach((a) => { a.onclick = () => { copy(s.prompt).then((ok) => toast(ok ? `Prompt copied. Paste it in ${a.dataset.tool}.` : 'Copying is blocked here. Select the text of the prompt below.')); }; });
    $('[data-save]').onclick = (e) => { const k = saved.includes(s.id); saved = k ? saved.filter((x) => x !== s.id) : [s.id, ...saved]; store.set('saved', saved); count(); e.currentTarget.setAttribute('aria-pressed', !k); $('span', e.currentTarget).textContent = k ? 'Save' : 'Saved'; toast(k ? 'Removed from saved' : 'Saved in this browser'); };
  }

  /* ---------- a prompt from the visitor's own picture ---------- */
  const P = window.FROM_IMAGE, W = { pic: null, kind: 'website', take: 'idea', note: '', text: '', done: '', busy: null, msg: '' };
  { const o = store.get('image', null); if (o && typeof o.done === 'string' && P.KINDS[o.kind]) { W.done = o.done; W.kind = o.kind; } }
  const RULES = (S[0].prompt.match(/## BUILD RULES[\s\S]*$/) || [''])[0].trim();
  function fromImage() {
    document.title = 'Prompt from your image';
    main.innerHTML = `<div class="in"><nav class="crumb" aria-label="Breadcrumb"><a href="#all">All sites</a><i>/</i><b aria-current="page">From your image</b></nav>
    <div class="mk"><form id="mk"><h1>Get a prompt from your image</h1><p class="desc">Claude studies the picture, takes its idea, motion and level of craft, and writes a prompt for something new.</p>
      <label class="drop" id="drop"><input id="file" type="file" accept="image/*" class="sr"><span id="dropin"></span></label>
      <fieldset><legend>What should the prompt make?</legend><div class="kinds">${Object.entries(P.KINDS).map(([k, v]) => `<label><input class="sr" type="radio" name="kind" value="${k}"${k === W.kind ? ' checked' : ''}><span><b>${v.n}</b>${v.hint}</span></label>`).join('')}</div></fieldset>
      <fieldset><legend>What should Claude take from the picture?</legend><div class="kinds two">${Object.entries(P.TAKES).map(([k, v]) => `<label><input class="sr" type="radio" name="take" value="${k}"${k === W.take ? ' checked' : ''}><span><b>${v.n}</b>${v.hint}</span></label>`).join('')}</div></fieldset>
      <label class="note" for="note">Anything to change or add? <i>Optional, any language</i></label><textarea id="note" rows="2" maxlength="600" dir="auto" placeholder="Make it for a coffee brand called Dallah"></textarea>
      <button class="white" id="goimg" type="submit"></button><p class="msg" id="msg" role="status"></p></form>
      <section class="out" id="out" aria-label="Suggested prompt"></section></div></div>`;
    const f = $('#file'), d = $('#drop'), note = $('#note'); note.value = W.note; note.oninput = () => { W.note = note.value; };
    f.onchange = () => { if (f.files[0]) take(f.files[0]); f.value = ''; };
    ['dragenter', 'dragover'].forEach((n) => d.addEventListener(n, () => d.classList.add('over'))); ['dragleave', 'drop'].forEach((n) => d.addEventListener(n, () => d.classList.remove('over')));
    $$('[name=kind]').forEach((x) => { x.onchange = () => { W.kind = x.value; }; });
    $$('[name=take]').forEach((x) => { x.onchange = () => { W.take = x.value; }; });
    $('#mk').onsubmit = (e) => { e.preventDefault(); W.busy ? W.busy.abort() : write(); };
    face(); show(); P.ready().then((s) => { if (!s && !W.msg) { W.msg = 'Writing works on the artifact page at claude.ai, when you are signed in.'; face(); } });
  }
  function face() {
    if (!$('#mk')) return; const p = W.pic;
    $('#dropin').innerHTML = p ? `<img alt="Your picture" src="${p.url}"><em>Change picture</em>` : `${I.pic}<b>Choose a picture</b>or drop it here, or paste it`; $('#drop').classList.toggle('has', !!p);
    const b = $('#goimg'); b.textContent = W.busy ? 'Stop' : W.text || W.done ? 'Write a new prompt' : 'Write the prompt'; b.disabled = !p && !W.busy; $('#msg').textContent = W.msg;
  }
  async function take(file) {
    if (W.busy) return; W.msg = '';
    try { if (!/^image\//.test(file.type)) throw 0; const p = await P.shrink(file); if (W.pic) URL.revokeObjectURL(W.pic.url); W.pic = p; } catch { W.msg = 'This file cannot be opened as a picture. Try a JPG, PNG or WebP.'; }
    if (here() !== 'image') location.hash = 'image'; else face();
  }
  function show() { if ($('#mk')) result($('#out'), { t: W.busy ? W.text : W.done, busy: W.busy, tools: W.kind === 'website', wait: 'Looking at your picture' }); }
  function result(o, { t, busy, tools, wait }) {
    if (!o) return; const live = $('[data-stop]', o);
    if (busy && live && t && $('.doc', o)) { $('.fh p', o).textContent = `Writing, ${t.split(/\s+/).length} words`; $('.doc', o).innerHTML = doc(t); return; }   // the Stop button stays the same element while the text grows
    const stop = busy ? '<button class="ghost" type="button" data-stop>Stop</button>' : '';
    const arm = () => { const b = $('[data-stop]', o); if (b) b.onclick = () => busy.abort(); };
    if (!t) { o.innerHTML = busy ? `<p class="wait"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 1 0 9 9"/></svg>${wait}${stop}</p>` : '<p class="idle">The prompt appears here.</p>'; arm(); return; }
    const bar = tools && !busy ? `<div class="in5"><span>Open in</span>${T.map((x) => `<a href="${x.u}" target="_blank" rel="noopener" data-tool="${x.n}" aria-label="Copy the prompt and open ${x.n}" title="${x.n}"><svg viewBox="0 0 24 24" fill="${x.c}" aria-hidden="true"><path d="${x.d}"/></svg></a>`).join('')}</div>` : '';
    o.innerHTML = `<div class="fh"><div><h2>Suggested prompt</h2><p>${busy ? 'Writing, a few words' : `${t.split(/\s+/).length} words`}</p></div>${busy ? stop : '<button class="white" type="button" data-copy>Copy prompt</button>'}</div>${bar}<div class="doc">${doc(t)}</div>`;
    arm(); const no = 'Copying is blocked here. Select the text of the prompt below.', c = $('[data-copy]', o); if (c) c.onclick = async () => toast(await copy(t) ? 'Prompt copied' : no);
    $$('[data-tool]', o).forEach((x) => { x.onclick = () => { copy(t).then((ok) => toast(ok ? `Prompt copied. Paste it in ${x.dataset.tool}.` : no)); }; });
  }

  /* ---------- the same site for the visitor's own project ---------- */
  const LK = {}, AWAY = 'Writing works on the artifact page at claude.ai, when you are signed in.';
  const lk = (id) => (LK[id] ??= (() => { const o = store.get('like-' + id, null) || {}, str = (x) => (typeof x === 'string' ? x : ''); return { note: str(o.note), look: P.LOOKS[o.look] ? o.look : 'same', take: P.TAKES[o.take] ? o.take : 'idea', done: str(o.done), text: '', busy: null, msg: '', pic: null }; })());
  function likeForm(s) {
    const L = lk(s.id), box = $('#like'); box.dataset.id = s.id;
    box.innerHTML = `<div class="mk"><form><h2>Make one like this</h2><p class="desc">Write what your project is, add a picture, or both. Claude rewrites the prompt of ${esc(s.title.split(':')[0])} for it, with the same scenes and timing.</p>
      <label class="note" for="project">Your project <i>Any language</i></label><textarea id="project" rows="3" maxlength="800" dir="auto" placeholder="A watch shop called Waqt. Steel and leather watches, calm and dark."></textarea>
      <div class="note" id="piclab">A picture you like, or your product <i>Optional</i></div><div class="addpic"><label class="drop mini"><input type="file" accept="image/*" class="sr" aria-labelledby="piclab"><span class="dropin"></span></label><button class="ghost" type="button" data-nopic hidden>Remove picture</button></div>
      <fieldset data-take hidden><legend>What should Claude take from the picture?</legend><div class="kinds two">${Object.entries(P.TAKES).map(([k, v]) => `<label><input class="sr" type="radio" name="take" value="${k}"${k === L.take ? ' checked' : ''}><span><b>${v.n}</b>${v.hint}</span></label>`).join('')}</div></fieldset>
      <fieldset><legend>How close should it stay?</legend><div class="kinds">${Object.entries(P.LOOKS).map(([k, v]) => `<label><input class="sr" type="radio" name="look" value="${k}"${k === L.look ? ' checked' : ''}><span><b>${v.n}</b>${v.hint}</span></label>`).join('')}</div></fieldset>
      <button class="white go" type="submit"></button><p class="msg" role="status"></p></form><section class="out" aria-label="Suggested prompt"></section></div>`;
    const n = $('#project'); n.value = L.note; n.oninput = () => { L.note = n.value; likeFace(s.id); }; $$('[name=look]', box).forEach((x) => { x.onchange = () => { L.look = x.value; }; }); $$('[name=take]', box).forEach((x) => { x.onchange = () => { L.take = x.value; }; });
    $('form', box).onsubmit = (e) => { e.preventDefault(); L.busy ? L.busy.abort() : likeWrite(s); };
    const f = $('[type=file]', box), d = $('.drop', box); f.onchange = () => { if (f.files[0]) likeTake(s.id, f.files[0]); f.value = ''; };
    ['dragenter', 'dragover'].forEach((k) => d.addEventListener(k, () => d.classList.add('over'))); ['dragleave', 'drop'].forEach((k) => d.addEventListener(k, () => d.classList.remove('over')));
    $('[data-nopic]', box).onclick = () => { if (L.busy) return; URL.revokeObjectURL(L.pic?.url); L.pic = null; L.msg = ''; likeFace(s.id); f.focus({ preventScroll: true }); };
    likeFace(s.id); likeShow(s.id); P.readyText().then((x) => { if (!x && !L.msg) { L.msg = AWAY; likeFace(s.id); } });
  }
  async function likeTake(id, file) {
    const L = lk(id); if (L.busy) return; L.msg = '';
    try { if (!P.TYPE.test(file.type)) throw 0; const p = await P.shrink(file); if (L.pic) URL.revokeObjectURL(L.pic.url); L.pic = p; } catch { L.msg = 'This file cannot be opened as a picture. Try a JPG, PNG or WebP.'; }
    likeFace(id); mine(id)?.scrollIntoView({ block: 'start', behavior: calm.matches ? 'auto' : 'smooth' });
  }
  const mine = (id) => { const b = $('#like'); return b && b.dataset.id === id ? b : null; };
  function likeFace(id) { const b = mine(id), L = LK[id]; if (!b) return; const g = $('.go', b); g.textContent = L.busy ? 'Stop' : L.done ? 'Write a new prompt' : 'Write the prompt'; g.disabled = !L.busy && !L.pic && L.note.trim().length < 3; $('.msg', b).textContent = L.msg;
    $('[data-nopic]', b).hidden = $('[data-take]', b).hidden = !L.pic; $('.drop', b).classList.toggle('has', !!L.pic); const i = $('.dropin', b), u = L.pic?.url || ''; if (i.dataset.u !== u || !i.innerHTML) { i.dataset.u = u; i.innerHTML = u ? `<img alt="Your picture" src="${u}"><em>Change picture</em>` : `${I.pic}<b>Add a picture</b>`; } }
  function likeShow(id) { const b = mine(id), L = LK[id]; if (b) result($('.out', b), { t: L.busy ? L.text : L.done, busy: L.busy, tools: true, wait: L.pic ? 'Looking at your picture' : 'Rewriting it for your project' }); }
  async function likeWrite(s) {
    const L = lk(s.id), project = L.note.trim(); if (L.busy || (!L.pic && project.length < 3)) return; const { look, pic, take } = L, ac = L.busy = new AbortController(); L.text = L.msg = ''; likeFace(s.id); likeShow(s.id);
    if (innerWidth < 1000) $('.out', mine(s.id)).scrollIntoView({ block: 'start', behavior: calm.matches ? 'auto' : 'smooth' });
    try {
      const f = await P.readyText(); if (!f) { L.msg = AWAY; return; } if (pic && !await P.ready()) throw { code: 'images_unavailable' };
      let t0 = 0; const r = await f(P.like(s, look, project, !!pic, take), { ...(pic && { images: [pic.blob] }), signal: ac.signal, cache: false, modelTier: L.light ? 'default' : 'complex', onText: ({ text }) => { if (ac.signal.aborted) return; L.text = P.clean(text); const n = performance.now(); if (n - t0 > 160) { t0 = n; likeShow(s.id); } } });
      const out = P.clean(r.text || '').replace(/## BUILD RULES[\s\S]*$/, '').trim(); if (!out) throw { code: 'empty_completion' };
      L.done = `${out}\n\n${RULES}\n`; L.light = false; if (r.truncated) L.msg = 'The answer was cut short. Write it again for a complete one.'; store.set('like-' + s.id, { note: L.note, look, take, done: L.done });
    } catch (e) {
      L.msg = ac.signal.aborted ? 'Stopped.' : P.whyText(e, pic);
      if (!ac.signal.aborted && !['refused', 'not_granted'].includes(e?.code)) { L.light = true; const half = P.clean(e?.text || ''); if (half.length > 400) { L.done = half + '\n'; L.msg += ' The part already written is kept, but it is not complete.'; } }
    } finally { L.busy = null; L.text = ''; likeFace(s.id); likeShow(s.id); }
  }
  async function write() {
    const p = W.pic; if (!p || W.busy) return; const { kind, take } = W, ac = W.busy = new AbortController(); W.text = ''; W.msg = ''; face(); show();
    if (innerWidth < 1000) $('#out').scrollIntoView({ block: 'start', behavior: calm.matches ? 'auto' : 'smooth' });
    try {
      const s = await P.ready(); if (!s) { W.msg = 'Writing works on the artifact page at claude.ai, when you are signed in.'; return; }
      let t0 = 0; const r = await s(P.build(kind, W.note.trim(), take), { images: [p.blob], signal: ac.signal, modelTier: W.light ? 'default' : 'complex', onText: ({ text }) => { if (ac.signal.aborted) return; W.text = P.clean(text); const n = performance.now(); if (n - t0 > 160) { t0 = n; show(); } } });
      const out = P.clean(r.text || ''); if (!out) throw new Error('empty');
      W.done = kind === 'website' ? `${out}\n\n${RULES}\n` : `${out}\n`; if (r.truncated) W.msg = 'The answer was cut short. Write it again for a complete one.'; store.set('image', { kind, take, done: W.done }); W.light = false;
    } catch (e) {
      W.msg = ac.signal.aborted ? 'Stopped.' : P.why(e);
      // after a break the next press uses the lighter, faster model, and a long half stays readable
      if (!ac.signal.aborted && !['refused', 'not_granted'].includes(e?.code)) { W.light = true; const half = P.clean(e?.text || ''); if (half.length > 400) { W.done = half + '\n'; W.msg += ' The part already written is kept, but it is not complete.'; } }
    } finally { W.busy = null; W.text = ''; face(); show(); }
  }
  const give = (f) => (tpl(here()) ? Q.give(f) : by(here()) ? likeTake(here(), f) : take(f));   // on a site page the picture goes to that site's box
  addEventListener('paste', (e) => { const f = [...(e.clipboardData?.files || [])].find((x) => /^image\//.test(x.type)); if (f) { e.preventDefault(); give(f); } });
  addEventListener('dragover', (e) => e.preventDefault());
  addEventListener('drop', (e) => { e.preventDefault(); const f = e.dataTransfer?.files?.[0]; if (f) give(f); });

  /* ---------- templates: design pictures with their colours and fonts ---------- */
  const Q = window.TEMPLATE_PAGES({ $, $$, main, esc, copy, toast, store, I, P, watch, seeds: window.TEMPLATES });
  const tpl = (h) => h === 'templates' || h.startsWith('template/');

  /* ---------- moving between pages ---------- */
  const here = () => { let h = ''; try { h = decodeURIComponent(location.hash.slice(1)); } catch { h = ''; } return h === 'main' ? last || 'all' : h || 'all'; };
  function route(first) {
    const h = here(), s = by(h); if (h === last) return; const side = h === 'image' || tpl(h), back = (by(last) || last === 'image' || tpl(last)) && !s; eye.disconnect(); shut();
    if (s || side) { if (last && !by(last) && last !== 'image' && !tpl(last)) gridY = scrollY; s ? detail(s) : h === 'image' ? fromImage() : h === 'templates' ? Q.list() : Q.one(h.slice(9)); scrollTo(0, 0); } else { gallery(h); scrollTo(0, back && h === from ? gridY : 0); }
    if (!s && !side) from = h; last = h; if (!first) main.focus({ preventScroll: true });
  }
  let from = 'all'; window.__Q = Q;
  addEventListener('hashchange', () => route());
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  // a tapped card dims and says so while its page gets ready, as long as the picture needs and never longer than a second
  main.addEventListener('click', (e) => {
    if (e.target.closest('[data-clear]')) { query = ''; $('#q').value = ''; last = ''; if (here() === 'all') { e.preventDefault(); route(); } return; }
    const a = e.target.closest('.card'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    e.preventDefault(); if (a.classList.contains('go')) return; a.classList.add('go'); const id = a.dataset.id, im = new Image(); im.src = `media/${id}-1.webp`;
    const wait = (ms) => new Promise((r) => setTimeout(r, ms)); Promise.all([wait(calm.matches ? 0 : 480), Promise.race([im.decode().catch(() => {}), wait(1000)])]).then(() => { if (a.isConnected) location.hash = id; });
  });

  /* ---------- header ---------- */
  const menu = $('#menu'), mb = $('#openMenu'), sf = $('#search'), sb = $('#openSearch'), q = $('#q');
  const setMenu = (o) => { menu.hidden = !o; mb.setAttribute('aria-expanded', o); }, setSearch = (o) => { sf.hidden = !o; sb.setAttribute('aria-expanded', o); };
  function shut() { setMenu(false); if (!query) setSearch(false); }
  main.addEventListener('click', (e) => { const b = e.target.closest('[data-move]'); if (!b) return; b.remove(); moving = true; store.set('moving', true); $$('.shot').forEach(run); });
  const drawMenu = () => { menu.innerHTML = `<div class="in"><a href="#all">All prompts<span>${S.length}</span></a>${CATS.map((c) => `<a href="#${c.toLowerCase()}">${c}<span>${S.filter((s) => s.cat === c).length}</span></a>`).join('')}<a href="#saved">Saved<span>${saved.length}</span></a><a href="#templates">Templates<span>${Q.count()}</span></a><a href="#image">From your image</a><hr><button type="button" id="mv" aria-pressed="${moving}">Moving previews<span>${moving ? 'On' : 'Off'}</span></button></div>`; };
  mb.onclick = () => { const o = menu.hidden; if (o) { drawMenu(); if (!query) setSearch(false); } setMenu(o); };
  menu.onclick = (e) => {
    if (e.target.closest('#mv')) { $('[data-move]')?.remove(); moving = !moving; store.set('moving', moving); drawMenu(); $('#mv').focus(); $$('.shot').forEach(run); const v = $('.media video'); if (v) moving ? v.play().catch(() => {}) : v.pause(); }
    if (e.target.closest('a')) { query = ''; q.value = ''; setSearch(false); if (e.target.closest('a').hash.slice(1) === here()) { last = ''; route(); } setMenu(false); }
  };
  sb.onclick = () => { const o = sf.hidden; setMenu(false); setSearch(o); if (o) q.focus(); else if (query) { query = ''; q.value = ''; find(); } };
  function find() { const h = here(); if (by(h) || h === 'image' || tpl(h)) { location.hash = 'all'; return; } last = h; eye.disconnect(); const keep = document.activeElement === q; gallery(h); scrollTo(0, 0); if (keep) q.focus({ preventScroll: true }); }
  let ft; q.oninput = () => { query = q.value.trim(); clearTimeout(ft); ft = setTimeout(find, 140); };
  sf.onsubmit = (e) => { e.preventDefault(); q.blur(); };
  addEventListener('keydown', (e) => { if (e.key === 'Escape') { if (!menu.hidden) { setMenu(false); mb.focus(); } else if (!sf.hidden) { sb.onclick(); sb.focus(); } } if (e.key === '/' && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); if (sf.hidden) sb.onclick(); else q.focus(); } });
  document.addEventListener('pointerdown', (e) => { if (!menu.hidden && !e.target.closest('.menu,#openMenu')) setMenu(false); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) $$('.shot').forEach(run); });
  count(); route(true);
})();
