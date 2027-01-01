(() => {
  const S = window.SITES, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const main = $('#main'), AR = window.AR, NAME = 'ناصر website', by = (id) => S.find((s) => s.id === id);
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
  const NOCOPY = 'النسخ ممنوع هنا. حدد نص البرومت وانسخه بنفسك.';
  const count = () => { $('#nsaved').textContent = saved.length || ''; };

  /* ---------- the prompt, shown as a document; the copy button gives the plain text ---------- */
  const line = (t) => esc(t).replace(/#[0-9a-fA-F]{6}\b/g, (h) => `<span class="sw" style="background:${h}"></span>${h}`);
  function doc(md) {
    const L = md.split('\n'), out = []; let i = 0;
    while (i < L.length) {
      const l = L[i];
      if (!l.trim()) { i++; continue; }
      if (l.startsWith('# ')) { out.push(`<h3>${line(l.slice(2))}</h3>`); i++; } else if (l.startsWith('## ')) { out.push(`<h4>${line(l.slice(3))}</h4>`); i++; }
      else if (l.startsWith('### ')) { out.push(`<p><b>${line(l.slice(4))}</b></p>`); i++; }
      else if (l.startsWith('```')) { const c = []; i++; while (i < L.length && !L[i].startsWith('```')) c.push(L[i++]); i++; out.push(`<pre tabindex="0" dir="ltr">${esc(c.join('\n'))}</pre>`); }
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
  const ar = (s) => { const [title, section, builds, desc] = AR.sites[s.id] || [s.title, s.section, s.builds, s.desc]; return { title, section, builds, desc, brand: s.title.split(':')[0] }; };
  const tabs = (on) => `<nav class="tabs" aria-label="الأقسام"><a href="#all"${on === '3d' ? ' aria-current="page"' : ''}>مواقع <bdi>3D</bdi><span>${S.length}</span></a><a href="#templates"${on === 'tpl' ? ' aria-current="page"' : ''}>قوالب<span>${Q.count()}</span></a><a href="#idea"${on === 'idea' ? ' aria-current="page"' : ''}>أنشئ فكرتك</a></nav>`;
  const card = (s) => `<li><a class="card" href="#${s.id}" data-id="${s.id}"><span class="shot"><i><img src="media/${s.id}-1.webp" alt="" width="960" height="600" loading="lazy" decoding="async"><video data-src="media/${s.id}.mp4" muted loop playsinline preload="none" tabindex="-1" aria-hidden="true"></video></i><span class="open" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 3a9 9 0 1 0 9 9"/></svg>يفتح الموقع…</span></span><span class="cap"><b>${esc(ar(s).title)}</b><span><bdi>${esc(ar(s).brand)}</bdi></span></span></a></li>`;
  function watch(root) {
    $$('.shot', root).forEach((e) => eye.observe(e));
    $$('.shot img', root).forEach((m) => { const f = () => m.classList.add('ok'); m.complete && m.naturalWidth ? f() : m.addEventListener('load', f); });
  }
  const match = (s) => { const t = AR.plain(`${Object.values(ar(s)).join(' ')} ${s.title} ${s.cat} ${s.stack.join(' ')} ${s.prompt}`); return AR.plain(query).split(/\s+/).filter(Boolean).every((w) => t.includes(w)); };

  function gallery(view) {
    const sv = view === 'saved'; let list = sv ? saved.map(by) : S; if (query) list = list.filter(match);
    main.innerHTML = `<div class="in">${tabs(sv ? '' : '3d')}<div class="top"><h1>${sv ? 'المواقع المحفوظة' : 'مواقع تتحرك، ومع كل موقع البرومت حقه'}</h1>${sv ? '' : '<p class="lead">ما عجبك موقع، أو محتار وش تختار؟ حط صورتك وحنا نختار لك الأنسب.</p>'}<div class="get"><a class="ghost" href="#image">${I.pic}حط صورتك وصمّم موقعك</a>${moving ? '' : '<button class="ghost" type="button" data-move>شغّل المعاينات</button>'}</div></div><div id="list"></div></div>`;
    fill(list, sv); document.title = NAME;
  }
  function fill(list, sv) {
    const none = query ? `<p class="none">ما فيه موقع يطابق «${esc(query)}». جرّب اسم منتج أو خامة، أو <a href="#all" data-clear>شوف كل المواقع</a>.</p>` : `<p class="none">ما حفظت شي للحين. افتح أي موقع واضغط «حفظ» ويطلع هنا. <a href="#all">شوف كل المواقع</a>.</p>`;
    $('#list').innerHTML = list.length ? `<ul class="grid">${list.map(card).join('')}</ul>` : none; watch($('#list')); void sv;
  }

  function detail(s) {
    const i = S.indexOf(s), rel = [...S.slice(i + 1), ...S.slice(0, i)].sort((a, b) => (b.cat === s.cat) - (a.cat === s.cat)).slice(0, 3), on = saved.includes(s.id), A = ar(s);
    main.innerHTML = `<div class="in"><nav class="crumb" aria-label="مكانك في الموقع"><a href="#all">مواقع <bdi>3D</bdi></a><i>/</i><b aria-current="page">${esc(A.title)}</b></nav>
    <article class="one"><div class="media"><div><video src="media/${s.id}.mp4" poster="media/${s.id}-1.webp" muted loop playsinline aria-label="معاينة متحركة: ${esc(A.title)}"></video><button class="play" type="button"></button></div></div>
    <div class="info"><div class="tags"><span>برومت كامل</span><span>فيديو</span><span>موقع شغّال</span></div><h1>${esc(A.title)}</h1><p class="sub"><bdi>${esc(A.brand)}</bdi></p>
      <div class="get"><button class="white" type="button" data-copy>انسخ البرومت</button><a class="ghost" href="${s.live}" target="_blank" rel="noopener">${I.out}افتح الموقع</a></div>
      <button class="ghost pic" type="button" data-like>${I.pen}سوّ لي مثله</button>
      <button class="ghost" type="button" data-save aria-pressed="${on}">${I.mark}<span>${on ? 'محفوظ' : 'حفظ'}</span></button></div></article>
    <section class="like" id="like"></section>
    <section class="full"><div class="fh"><div><h2>البرومت كامل</h2><p>${s.words.toLocaleString('en')} كلمة، بالإنجليزي لأن أدوات الذكاء تفهمه أدق</p></div><button class="white" type="button" data-copy>انسخ البرومت</button></div><div class="doc" dir="ltr" lang="en">${doc(s.prompt)}</div></section>
    <section class="more"><h2>مواقع ثانية</h2><ul class="grid">${rel.map(card).join('')}</ul></section></div>`;
    document.title = `${A.title} | ${NAME}`; watch($('.more')); likeForm(s);
    $('[data-like]').onclick = () => { $('#like').scrollIntoView({ block: 'start', behavior: calm.matches ? 'auto' : 'smooth' }); $('#project').focus({ preventScroll: true }); };
    const v = $('.media video'), b = $('.play'), show = () => { b.innerHTML = v.paused ? I.play : I.pause; b.setAttribute('aria-label', v.paused ? 'شغّل المعاينة' : 'وقّف المعاينة'); };
    v.onplay = v.onpause = show; show(); b.onclick = () => (v.paused ? v.play().catch(() => {}) : v.pause()); if (moving) v.play().catch(() => {});
    $$('.get [data-copy],.full [data-copy]').forEach((c) => { c.onclick = async () => { const ok = await copy(s.prompt); toast(ok ? 'انتسخ البرومت' : NOCOPY); if (ok) { c.style.minWidth = c.offsetWidth + 'px'; c.textContent = 'انتسخ'; setTimeout(() => { c.textContent = 'انسخ البرومت'; }, 1800); } }; });
    $('[data-save]').onclick = (e) => { const k = saved.includes(s.id); saved = k ? saved.filter((x) => x !== s.id) : [s.id, ...saved]; store.set('saved', saved); count(); e.currentTarget.setAttribute('aria-pressed', !k); $('span', e.currentTarget).textContent = k ? 'حفظ' : 'محفوظ'; toast(k ? 'انشال من المحفوظ' : 'انحفظ في هذا المتصفح'); };
  }

  /* ---------- a prompt from the visitor's own picture ---------- */
  const P = window.FROM_IMAGE, W = { pic: null, kind: 'website', take: 'exact', note: '', text: '', done: '', busy: null, msg: '', check: false, from: [] };
  { const o = store.get('image', null); if (o && typeof o.done === 'string' && P.KINDS[o.kind]) { W.done = o.done; W.kind = o.kind; W.from = (Array.isArray(o.from) ? o.from : []).filter((x) => x && by(x.id)).slice(0, 2).map((x) => ({ id: x.id, why: typeof x.why === 'string' ? x.why : '' })); } }
  const RULES = (S[0].prompt.match(/## BUILD RULES[\s\S]*$/) || [''])[0].trim();
  function fromImage() {
    document.title = `حط صورتك وصمّم موقعك | ${NAME}`;
    main.innerHTML = `<div class="in"><nav class="crumb" aria-label="مكانك في الموقع"><a href="#all">مواقع <bdi>3D</bdi></a><i>/</i><b aria-current="page">حط صورتك</b></nav>
    <div class="mk"><form id="mk"><h1>حط صورتك وصمّم موقعك</h1><p class="desc">هذي الخانة لك إذا ما عجبك شي من مواقع <bdi>3D</bdi>، أو محتار وما تعرف وش تختار. حط صورة منتجك أو مكانك، و<bdi>Claude</bdi> يختار لها أنسب حركة من المواقع اللي هنا، ويكتب لك برومت موقع <bdi>3D</bdi> كامل على صورتك.</p><p class="desc">لما تلصق البرومت في الأداة، أرفق نفس الصورة معه.</p>
      <label class="drop" id="drop"><input id="file" type="file" accept="image/*" class="sr"><span id="dropin"></span></label>
      <label class="note" for="note">تبي تغيّر أو تضيف شي؟ <i>اختياري</i></label><textarea id="note" rows="2" maxlength="600" dir="auto" placeholder="مثال: خله لمتجر قهوة اسمه دلة"></textarea>
      <button class="white" id="goimg" type="submit"></button><p class="msg" id="msg" role="status"></p></form>
      <section class="out" id="out" aria-label="البرومت المقترح"></section></div></div>`;
    const f = $('#file'), d = $('#drop'), note = $('#note'); note.value = W.note; note.oninput = () => { W.note = note.value; };
    f.onchange = () => { if (f.files[0]) take(f.files[0]); f.value = ''; };
    ['dragenter', 'dragover'].forEach((n) => d.addEventListener(n, () => d.classList.add('over'))); ['dragleave', 'drop'].forEach((n) => d.addEventListener(n, () => d.classList.remove('over')));
    $('#mk').onsubmit = (e) => { e.preventDefault(); W.busy ? W.busy.abort() : write(); };
    face(); show(); P.ready().then((s) => { if (!s && !W.msg) { W.msg = AWAY; face(); } });
  }
  function face() {
    if (!$('#mk')) return; const p = W.pic;
    $('#dropin').innerHTML = p ? `<img alt="صورتك" src="${p.url}"><em>غيّر الصورة</em>` : `${I.pic}<b>اختر صورة</b>أو اسحبها هنا، أو الصقها`; $('#drop').classList.toggle('has', !!p);
    const b = $('#goimg'); b.textContent = W.busy ? 'وقّف' : W.text || W.done ? 'اكتب برومت جديد' : 'اكتب البرومت'; b.disabled = !p && !W.busy; $('#msg').textContent = W.msg;
  }
  async function take(file) {
    if (W.busy) return; W.msg = '';
    try { if (!/^image\//.test(file.type)) throw 0; const p = await P.shrink(file); if (W.pic) URL.revokeObjectURL(W.pic.url); W.pic = p; } catch { W.msg = 'ما قدرنا نفتح هذا الملف كصورة. جرّب JPG أو PNG أو WebP.'; }
    if (here() !== 'image') location.hash = 'image'; else face();
  }
  function show() {
    const o = $('#out'); if (!$('#mk') || !o) return; draw(); const live = $('.from', o); if (live) live.remove();
    if (W.from.length && (W.busy || W.done)) { const p = document.createElement('div'); p.className = 'near from'; p.innerHTML = W.from.map((x, i) => `<p>${i ? 'ومعه' : 'الحركة مأخوذة من'} <a href="#${x.id}">${esc(ar(by(x.id)).title)}</a>${x.why ? `: ${esc(x.why)}` : ''}</p>`).join(''); const d = $('.doc', o); d ? d.before(p) : o.append(p); }
  }
  function draw() { if ($('#mk')) result($('#out'), { t: W.busy ? W.text : W.done, busy: W.busy, tools: W.kind === 'website', wait: W.kind === 'website' && !W.from.length ? 'يختار أنسب موقع لصورتك' : 'يشوف صورتك', say: W.check ? 'يراجع البرومت على صورتك ويصلح الأخطاء' : '' }); }
  function result(o, { t, busy, tools, wait, say }) {
    if (!o) return; const live = $('[data-stop]', o);
    if (busy && live && t && $('.doc', o)) { $('.fh p', o).textContent = say || `يكتب، ${t.split(/\s+/).length} كلمة`; $('.doc', o).innerHTML = doc(t); return; }   // the Stop button stays the same element while the text grows
    const stop = busy ? '<button class="ghost" type="button" data-stop>وقّف</button>' : '';
    const arm = () => { const b = $('[data-stop]', o); if (b) b.onclick = () => busy.abort(); };
    if (!t) { o.innerHTML = busy ? `<p class="wait"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 1 0 9 9"/></svg>${wait}${stop}</p>` : '<p class="idle">البرومت يطلع هنا.</p>'; arm(); return; }
    o.innerHTML = `<div class="fh"><div><h2>البرومت المقترح</h2><p>${busy ? 'يكتب الحين' : `${t.split(/\s+/).length} كلمة`}</p></div>${busy ? stop : '<button class="white" type="button" data-copy>انسخ البرومت</button>'}</div><div class="doc" dir="ltr" lang="en">${doc(t)}</div>`;
    arm(); const no = NOCOPY, c = $('[data-copy]', o); if (c) c.onclick = async () => toast(await copy(t) ? 'انتسخ البرومت' : no);
  }

  /* ---------- the same site for the visitor's own project ---------- */
  const LK = {}, AWAY = 'الكتابة تشتغل من صفحة الموقع على claude.ai وأنت مسجّل دخولك.';
  // Opus answers every call on the site. Only if the visitor's account does not have it, Claude's own strongest pick answers, and the page says so
  const OPUS = window.FROM_IMAGE.OPUS;
  const wrote = (a) => (a?.modelApplied === OPUS.model ? 'كتبه Opus 5.6.' : 'Opus 5.6 ما رد في هذا الحساب، فكتبه موديل ثاني من Claude.');
  const lk = (id) => (LK[id] ??= (() => { const o = store.get('like-' + id, null) || {}, str = (x) => (typeof x === 'string' ? x : ''); return { note: str(o.note), look: P.LOOKS[o.look] ? o.look : 'same', take: P.TAKES[o.take] ? o.take : 'idea', done: str(o.done), text: '', busy: null, msg: '', pic: null }; })());
  function likeForm(s) {
    const L = lk(s.id), box = $('#like'); box.dataset.id = s.id;
    box.innerHTML = `<div class="mk"><form><h2>سوّ لي مثله</h2><p class="desc">اكتب وش مشروعك، أو أضف صورة، أو الثنتين. <bdi>Claude</bdi> يكتب لك برومت بنفس مشاهد <bdi>${esc(ar(s).brand)}</bdi> وتوقيته، بس لمشروعك.</p>
      <label class="note" for="project">مشروعك</label><textarea id="project" rows="3" maxlength="800" dir="auto" placeholder="مثال: متجر ساعات اسمه وقت، ساعات رجالية فخمة، ألوان غامقة وهادية"></textarea>
      <div class="note" id="piclab">صورة تعجبك، أو صورة منتجك <i>اختياري</i></div><div class="addpic"><label class="drop mini"><input type="file" accept="image/*" class="sr" aria-labelledby="piclab"><span class="dropin"></span></label><button class="ghost" type="button" data-nopic hidden>احذف الصورة</button></div>
      <fieldset data-take hidden><legend>وش ياخذ من الصورة؟</legend><div class="kinds two">${Object.entries(P.TAKES).map(([k, v]) => `<label><input class="sr" type="radio" name="take" value="${k}"${k === L.take ? ' checked' : ''}><span><b>${v.n}</b>${v.hint}</span></label>`).join('')}</div></fieldset>
      <fieldset><legend>قد إيش يكون قريب من الأصل؟</legend><div class="kinds">${Object.entries(P.LOOKS).map(([k, v]) => `<label><input class="sr" type="radio" name="look" value="${k}"${k === L.look ? ' checked' : ''}><span><b>${v.n}</b>${v.hint}</span></label>`).join('')}</div></fieldset>
      <button class="white go" type="submit"></button><p class="msg" role="status"></p></form><section class="out" aria-label="البرومت المقترح"></section></div>`;
    const n = $('#project'); n.value = L.note; n.oninput = () => { L.note = n.value; likeFace(s.id); }; $$('[name=look]', box).forEach((x) => { x.onchange = () => { L.look = x.value; }; }); $$('[name=take]', box).forEach((x) => { x.onchange = () => { L.take = x.value; }; });
    $('form', box).onsubmit = (e) => { e.preventDefault(); L.busy ? L.busy.abort() : likeWrite(s); };
    const f = $('[type=file]', box), d = $('.drop', box); f.onchange = () => { if (f.files[0]) likeTake(s.id, f.files[0]); f.value = ''; };
    ['dragenter', 'dragover'].forEach((k) => d.addEventListener(k, () => d.classList.add('over'))); ['dragleave', 'drop'].forEach((k) => d.addEventListener(k, () => d.classList.remove('over')));
    $('[data-nopic]', box).onclick = () => { if (L.busy) return; URL.revokeObjectURL(L.pic?.url); L.pic = null; L.msg = ''; likeFace(s.id); f.focus({ preventScroll: true }); };
    likeFace(s.id); likeShow(s.id); P.readyText().then((x) => { if (!x && !L.msg) { L.msg = AWAY; likeFace(s.id); } });
  }
  async function likeTake(id, file) {
    const L = lk(id); if (L.busy) return; L.msg = '';
    try { if (!P.TYPE.test(file.type)) throw 0; const p = await P.shrink(file); if (L.pic) URL.revokeObjectURL(L.pic.url); L.pic = p; } catch { L.msg = 'ما قدرنا نفتح هذا الملف كصورة. جرّب JPG أو PNG أو WebP.'; }
    likeFace(id); mine(id)?.scrollIntoView({ block: 'start', behavior: calm.matches ? 'auto' : 'smooth' });
  }
  const mine = (id) => { const b = $('#like'); return b && b.dataset.id === id ? b : null; };
  function likeFace(id) { const b = mine(id), L = LK[id]; if (!b) return; const g = $('.go', b); g.textContent = L.busy ? 'وقّف' : L.done ? 'اكتب برومت جديد' : 'اكتب البرومت'; g.disabled = !L.busy && !L.pic && L.note.trim().length < 3; $('.msg', b).textContent = L.msg;
    $('[data-nopic]', b).hidden = $('[data-take]', b).hidden = !L.pic; $('.drop', b).classList.toggle('has', !!L.pic); const i = $('.dropin', b), u = L.pic?.url || ''; if (i.dataset.u !== u || !i.innerHTML) { i.dataset.u = u; i.innerHTML = u ? `<img alt="صورتك" src="${u}"><em>غيّر الصورة</em>` : `${I.pic}<b>أضف صورة</b>`; } }
  function likeShow(id) { const b = mine(id), L = LK[id]; if (b) result($('.out', b), { t: L.busy ? L.text : L.done, busy: L.busy, tools: true, wait: L.pic ? 'يشوف صورتك' : 'يكتبه لمشروعك' }); }
  async function likeWrite(s) {
    const L = lk(s.id), project = L.note.trim(); if (L.busy || (!L.pic && project.length < 3)) return; const { look, pic, take } = L, ac = L.busy = new AbortController(); L.text = L.msg = ''; likeFace(s.id); likeShow(s.id);
    if (innerWidth < 1000) $('.out', mine(s.id)).scrollIntoView({ block: 'start', behavior: calm.matches ? 'auto' : 'smooth' });
    try {
      const f = await P.readyText(); if (!f) { L.msg = AWAY; return; } if (pic && !await P.ready()) throw { code: 'images_unavailable' };
      let t0 = 0; const r = await f(P.like(s, look, project, !!pic, take), { ...(pic && { images: [pic.blob] }), signal: ac.signal, cache: false, ...OPUS, onText: ({ text }) => { if (ac.signal.aborted) return; L.text = P.clean(text); const n = performance.now(); if (n - t0 > 160) { t0 = n; likeShow(s.id); } } });
      const out = P.clean(r.text || '').replace(/## BUILD RULES[\s\S]*$/, '').trim(); if (!out) throw { code: 'empty_completion' };
      L.done = `${out}\n\n${RULES}\n`; L.msg = wrote(r); if (r.truncated) L.msg = 'الجواب انقطع قبل ما يكمل. اضغط مرة ثانية عشان يطلع كامل.'; store.set('like-' + s.id, { note: L.note, look, take, done: L.done });
    } catch (e) {
      L.msg = ac.signal.aborted ? 'وقفت الكتابة.' : P.whyText(e, pic);
      if (!ac.signal.aborted && !['refused', 'not_granted'].includes(e?.code)) { const half = P.clean(e?.text || ''); if (half.length > 400) { L.done = half + '\n'; L.msg += ' اللي انكتب باقي قدامك، بس مو كامل.'; } }
    } finally { L.busy = null; L.text = ''; likeFace(s.id); likeShow(s.id); }
  }
  async function write() {
    const p = W.pic; if (!p || W.busy) return; const { kind, take } = W, ac = W.busy = new AbortController(); W.text = ''; W.msg = ''; const was = W.from; W.from = []; face(); show();
    if (innerWidth < 1000) $('#out').scrollIntoView({ block: 'start', behavior: calm.matches ? 'auto' : 'smooth' });
    try {
      const s = await P.ready(); if (!s) { W.msg = AWAY; return; }
      let from = [];
      if (kind === 'website') { const m = await s(P.match(S, W.note.trim()), { images: [p.blob], signal: ac.signal, ...OPUS }); if (ac.signal.aborted) throw 0; from = P.readMatch(m.text, S); W.from = from.map((x) => ({ id: x.s.id, why: x.why })); show(); }
      const near = kind === 'website' ? await P.closeUps(p, ((await s.limits().catch(() => null))?.images?.maxCount || 1) - 1) : [], images = [p.blob, ...near]; if (ac.signal.aborted) throw 0;
      let t0 = 0; const r = await s(P.build(kind, W.note.trim(), take, near.length, from), { images, signal: ac.signal, ...OPUS, onText: ({ text }) => { if (ac.signal.aborted) return; W.text = P.clean(text); const n = performance.now(); if (n - t0 > 160) { t0 = n; show(); } } });
      let out = P.clean(r.text || ''); if (!out) throw new Error('empty');
      if (kind === 'website' && !r.truncated) {   // second look, corrections only. Whatever happens here, the written prompt stays
        out = out.replace(/## BUILD RULES[\s\S]*$/, '').trim(); W.text = out; W.check = true; show();
        try { const c = await s(P.review(out, W.note.trim(), near.length), { images, signal: ac.signal, ...OPUS }), f = P.correct(out, c.text || ''); out = f.t; W.msg = f.n ? `راجعه Claude على صورتك وصلّح ${f.n === 1 ? 'شي واحد' : f.n === 2 ? 'شيئين' : f.n < 11 ? `${f.n} أشياء` : `${f.n} شي`}.` : 'راجعه Claude على صورتك.'; } catch { W.msg = ac.signal.aborted ? 'وقفت المراجعة. البرومت قدامك كامل بدونها.' : 'البرومت كامل، بس المراجعة ما كملت.'; }
      }
      W.msg = `${wrote(r)} ${W.msg}`.trim();
      W.done = kind === 'website' ? `${out}\n\n${RULES}\n` : `${out}\n`; if (r.truncated) W.msg = 'الجواب انقطع قبل ما يكمل. اضغط مرة ثانية عشان يطلع كامل.'; store.set('image', { kind, take, done: W.done, from: W.from });
    } catch (e) {
      W.msg = ac.signal.aborted ? 'وقفت الكتابة.' : P.why(e);
      // after a break a long half stays readable
      if (!ac.signal.aborted && !['refused', 'not_granted'].includes(e?.code)) { const half = P.clean(e?.text || ''); if (half.length > 400) { W.done = half + '\n'; W.msg += ' اللي انكتب باقي قدامك، بس مو كامل.'; } }
    } finally { W.busy = null; W.check = false; W.text = ''; if (!W.from.length && W.done && kind === 'website') W.from = was; face(); show(); }
  }

  /* ---------- the visitor's idea: a plan first, then the prompt for it ---------- */
  const D = (() => { const o = store.get('idea', null) || {}, str = (x) => (typeof x === 'string' ? x : ''), of = (m, k, d) => (Object.hasOwn(m, k) ? k : d); return { note: str(o.note), ds: str(o.ds), size: of(P.SIZES, o.size, 'film'), style: of(P.STYLES, o.style, 'auto'), lang: of(P.LANGS, o.lang, 'ar'), plan: str(o.plan), site: by(o.site) ? o.site : '', done: str(o.done), qs: (Array.isArray(o.qs) ? o.qs : []).filter((x) => x && typeof x.q === 'string' && typeof x.d === 'string' && Array.isArray(x.o)).slice(0, 11).map((x) => ({ q: x.q, d: x.d, o: x.o.filter((y) => typeof y === 'string').slice(0, 4), a: Number.isInteger(x.a) && x.a < x.o.length ? x.a : -1, own: str(x.own) })), text: '', step: 0, busy: null, msg: '' }; })();
  const pick = (name, legend, map, cls = '') => `<fieldset><legend>${legend}</legend><div class="kinds ${cls}">${Object.entries(map).map(([k, v]) => `<label><input class="sr" type="radio" name="${name}" value="${k}"${k === D[name] ? ' checked' : ''}><span><b>${v.n}</b>${v.hint}</span></label>`).join('')}</div></fieldset>`;
  function ideaPage() {
    document.title = `أنشئ فكرتك | ${NAME}`;
    main.innerHTML = `<div class="in">${tabs('idea')}<div class="mk idea"><form id="ideaf"><h1>أنشئ فكرتك</h1><p class="desc lede">ما عجبك شي من مواقع <bdi>3D</bdi>؟ أو تبي موقع <bdi>3D</bdi> خاص فيك وعلى طريقتك؟ أنت في المكان الصحيح.</p><p class="desc">اكتب فكرتك بكلامك، و<bdi>Claude</bdi> يسألك كيف تبي شكل كل صفحة وحركتها، وبعدها يعطيك الخطة والبرومت جاهز للنسخ.</p>
      <label class="note" for="ideatext">فكرتك</label><textarea id="ideatext" rows="3" maxlength="1000" dir="auto" placeholder="مثال: محل عطور اسمه سديم، أبغى الزجاجة تطلع من الرمل، والزائر يختار العطر ويطلبه"></textarea>
      <section class="dsbox" id="dsbox" aria-label="ستايل الموقع"></section>
      ${pick('size', 'طول الموقع', P.SIZES, 'two')}${pick('lang', 'كلام الموقع', P.LANGS, 'two')}
      <button class="white go" type="submit"></button><button class="ghost direct" type="button">اكتب على طول بدون أسئلة</button><p class="msg" role="status"></p></form>
      <div class="outs"><section class="out" id="askout" aria-label="الأسئلة"></section><section class="out" id="planout" aria-label="الخطة"></section><section class="out" id="ideaout" aria-label="البرومت"></section></div></div></div>`;
    const n = $('#ideatext'); n.value = D.note; n.oninput = () => { D.note = n.value; ideaFace(); };
    ['size', 'lang'].forEach((k) => $$(`[name=${k}]`).forEach((x) => { x.onchange = () => { D[k] = x.value; }; }));
    $('#ideaf').onsubmit = (e) => { e.preventDefault(); D.busy ? D.busy.abort() : ideaAsk(6); }; $('#ideaf .direct').onclick = () => { D.qs = []; ideaWrite(); };
    dsShow(); askShow(); ideaFace(); ideaShow(); P.readyText().then((s) => { if (!s && !D.msg) { D.msg = AWAY; ideaFace(); } });
  }
  // the look can come from a template: pick one, and its design system goes into the plan and the prompt
  const setDs = (id) => { D.ds = id; if (id && !P.STYLES[D.style].ids.includes(id)) D.style = Object.keys(P.STYLES).find((k) => P.STYLES[k].ids.includes(id)) || 'auto'; ideaSave(); if ($('#dsbox')) dsShow(); toast(id ? `فكرتك بتطلع بستايل «${Q.name(Q.get(id))}»` : 'شلنا القالب'); };
  // styles are plain buttons; pressing one brings its example pictures, and a picture brings its design system
  let allOf = '';
  function dsShow() {
    const el = $('#dsbox'), t = Q.get(D.ds); if (!el) return; if (!Q.ready(t)) D.ds = ''; const Y = P.STYLES[D.style], ex = Y.ids.map(Q.get).filter(Q.ready), more = allOf === D.style || ex.length < 8, seen = more ? ex : ex.filter((x, i) => i < 6 || x.id === D.ds);
    el.innerHTML = `<fieldset class="sty"><legend>ستايل الموقع</legend><p class="nt">اضغط ستايل وتطلع لك أمثلته.</p><div class="stys">${Object.entries(P.STYLES).map(([k, v]) => `<label><input class="sr" type="radio" name="style" value="${k}"${k === D.style ? ' checked' : ''}><span>${v.n}${v.e ? ` <bdi>${v.e}</bdi>` : ''}</span></label>`).join('')}</div></fieldset>
      ${ex.length ? `<div class="exs"><h3>أمثلة ${Y.n}</h3><p class="nt">عجبك واحد؟ اضغط صورته وناخذ ألوانه وخطوطه وأزراره. ولو ما اخترت، نمشي على الستايل نفسه.</p><ul class="dsgrid">${seen.map((x) => `<li><button type="button" data-id="${x.id}" aria-pressed="${x.id === D.ds}"><img src="${x.src}" alt="" width="${x.w}" height="${x.h}" loading="lazy" decoding="async"><b dir="auto">${esc(Q.name(x))}</b></button></li>`).join('')}</ul>${more ? '' : `<button class="ghost" type="button" data-rest>شوف الباقي (${ex.length - seen.length})</button>`}</div>` : ''}
      ${D.ds ? `<div class="dsone"><img src="${t.src}" alt="" width="${t.w}" height="${t.h}"><div><b dir="auto">${esc(Q.name(t))}</b>${Q.strip(Q.look(t))}<p class="nt">الألوان والخطوط والأزرار تجي من هذا القالب${Q.edited(t.id) ? '، وبتعديلاتك عليه' : ''}. <a href="#template/${t.id}">غيّر ألوانه وخطوطه</a></p></div></div>` : ''}
      <div class="dsact"><button class="ghost" type="button" data-pick>كل القوالب</button>${D.ds ? '<button class="ghost" type="button" data-drop>شيل القالب</button>' : ''}</div>`;
    const again = (s) => $(s, el)?.focus({ preventScroll: true });
    $$('[name=style]', el).forEach((x) => { x.onchange = () => { D.style = x.value; if (D.ds && !P.STYLES[D.style].ids.includes(D.ds)) D.ds = ''; ideaSave(); dsShow(); again('[name=style]:checked'); }; });
    $$('.exs [data-id]', el).forEach((b) => { b.onclick = () => { const id = b.dataset.id; setDs(id === D.ds ? '' : id); again(`.exs [data-id="${id}"]`); }; });
    const r = $('[data-rest]', el); if (r) r.onclick = () => { allOf = D.style; const n = seen.length; dsShow(); again(`.exs li:nth-child(${n + 1}) button`); };
    $('[data-pick]', el).onclick = dsOpen; const x = $('[data-drop]', el); if (x) x.onclick = () => { setDs(''); again('[data-pick]'); };
  }
  function dsOpen() {
    const d = document.createElement('dialog'); d.className = 'dsdlg'; d.setAttribute('aria-labelledby', 'dsh');
    d.innerHTML = `<div class="dshead"><h2 id="dsh">كل القوالب</h2><button class="ghost" type="button" data-x>إغلاق</button><input type="search" aria-label="ابحث في القوالب" placeholder="ابحث: قهوة، سيارات، ذهبي"></div><ul class="dsgrid"></ul>`;
    const g = $('.dsgrid', d), q = $('input', d), draw = () => { const L = Q.all().filter((t) => !q.value.trim() || Q.hit(t, q.value)); g.innerHTML = L.length ? L.map((t) => `<li>${Q.ready(t) ? `<button type="button" data-id="${t.id}" aria-pressed="${t.id === D.ds}">` : `<a href="#template/${t.id}">`}<img src="${t.src}" alt="" width="${t.w}" height="${t.h}" loading="lazy" decoding="async">${Q.strip(t)}<b dir="auto">${esc(Q.name(t))}</b><span>${Q.ready(t) ? esc(Q.kind(t)) : 'اقرا نظام تصميمه أول'}</span>${Q.ready(t) ? '</button>' : '</a>'}</li>`).join('') : '<li class="none">ما فيه قالب بهذا الاسم. جرّب كلمة ثانية.</li>'; };
    draw(); q.oninput = draw; d.onclick = (e) => { const b = e.target.closest('[data-id]'); if (b) setDs(b.dataset.id); if (b || e.target === d || e.target.closest('[data-x],a')) d.close(); };
    d.onclose = () => { document.documentElement.classList.remove('held'); d.remove(); $('#dsbox [data-pick]')?.focus({ preventScroll: true }); };
    document.body.append(d); document.documentElement.classList.add('held'); d.showModal(); $('[aria-pressed=true]', g)?.scrollIntoView({ block: 'center' });
  }
  function ideaFace() { const f = $('#ideaf'); if (!f) return; const b = $('.go', f); b.className = `${D.qs.length && !D.busy ? 'ghost' : 'white'} go`; b.textContent = D.busy ? 'وقّف' : D.qs.length ? 'اسألني من جديد' : 'اسألني عن فكرتي'; b.disabled = !D.busy && D.note.trim().length < 5; const d = $('.direct', f); d.hidden = !!D.busy || !!D.qs.length; d.disabled = b.disabled; $$('#askout .askacts button').forEach((x) => { x.disabled = b.disabled || !!D.busy; }); $('.msg', f).textContent = D.msg; }
  const ideaSave = () => store.set('idea', { note: D.note.trim(), ds: D.ds, size: D.size, style: D.style, lang: D.lang, plan: D.plan, site: D.site, done: D.done, qs: D.qs });
  const answers = () => D.qs.map((x) => `- ${x.q}\n  ${[x.a >= 0 ? x.o[x.a] : '', x.own.trim()].filter(Boolean).join('، ') || 'you decide'}`).join('\n');
  // the questions: pick an answer, write your own, or leave it to Claude
  function askShow(shut) {
    const el = $('#askout'); if (!el) return; const n = D.qs.length; el.hidden = !n && D.step !== -1;
    if (!n) { el.innerHTML = D.step === -1 ? '<p class="wait"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 1 0 9 9"/></svg>يقرا فكرتك ويجهّز الأسئلة</p>' : ''; return; }
    el.innerHTML = `<details${shut ?? !!D.plan ? '' : ' open'}><summary><h2 tabindex="-1">كيف تبي صفحات موقعك؟</h2><span class="cnt"></span></summary><p class="desc">اختر الوصف الأقرب للي في بالك، أو اوصفه بكلامك. واللي ما تعرفه خله على «قرّر عني».</p><ol>${D.qs.map((x, i) => `<li><fieldset><legend>${esc(x.q)}</legend>${x.d ? `<p class="nt">${esc(x.d)}</p>` : ''}<div class="ans">${[...x.o, 'قرّر عني'].map((t, k) => { const v = k === x.o.length ? -1 : k; return `<label><input class="sr" type="radio" name="q${i}" value="${v}"${x.a === v ? ' checked' : ''}><span>${esc(t)}</span></label>`; }).join('')}</div><textarea class="own" rows="2" maxlength="400" dir="auto" data-own="${i}" aria-label="وصفك: ${esc(x.q)}" placeholder="أو اوصفه بكلامك: وش يطلع، وكيف يتحرك"></textarea></fieldset></li>`).join('')}</ol><div class="askacts"><button class="white" type="button" data-write>اكتب الخطة والبرومت</button>${n < 9 ? '<button class="ghost" type="button" data-more>اسألني أكثر</button>' : ''}</div>${D.step === -1 ? '<p class="wait"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 1 0 9 9"/></svg>يجهّز أسئلة أدق من أجوبتك</p>' : ''}</details>`;
    const count = () => { const k = D.qs.filter((x) => x.a >= 0 || x.own.trim()).length; $('.cnt', el).textContent = `جاوبت ${k} من ${n}`; }; count();
    $$('[data-own]', el).forEach((t) => { const x = D.qs[+t.dataset.own]; t.value = x.own; t.oninput = () => { x.own = t.value; count(); ideaSave(); }; });
    $$('[type=radio]', el).forEach((r) => { r.onchange = () => { D.qs[+r.name.slice(1)].a = +r.value; count(); ideaSave(); }; });
    $('[data-write]', el).onclick = ideaWrite; const m = $('[data-more]', el); if (m) m.onclick = () => ideaAsk(3, true);
  }
  async function ideaAsk(n, more) {
    const note = D.note.trim(); if (D.busy || note.length < 5) return; const ac = D.busy = new AbortController(), was = D.qs, old = more ? D.qs.length : 0;
    D.msg = ''; D.step = -1; if (!more) D.qs = []; askShow(false); ideaFace(); ideaShow(); if (!more && innerWidth < 1000) $('#askout').scrollIntoView({ block: 'start', behavior: calm.matches ? 'auto' : 'smooth' });
    let fresh = null;
    try {
      const f = await P.readyText(); if (!f) { D.msg = AWAY; return; }
      const r = await f(P.questions({ note, ds: Q.system(D.ds), size: D.size, style: D.style, qa: more ? answers() : '' }, n), { signal: ac.signal, cache: false, ...OPUS, onText: () => {} }); if (ac.signal.aborted) throw 0;
      fresh = P.readQuestions(r.text || '', n).map((x) => ({ ...x, a: -1, own: '' })); if (!fresh.length) throw { code: 'empty_completion' };
      D.qs = more ? [...D.qs, ...fresh] : fresh; ideaSave();
    } catch (e) { fresh = null; D.msg = ac.signal.aborted ? 'وقفت الأسئلة.' : e?.code === 'refused' ? 'Claude رفض هذه الفكرة. اكتبها بكلام ثاني وجرّب مرة ثانية.' : P.why(e); }
    finally { if (!fresh) D.qs = was; D.busy = null; D.step = 0; askShow(fresh ? false : undefined); ideaFace(); ideaShow(); const t = fresh && $(more ? `#askout li:nth-child(${old + 1})` : '#askout'); if (t) { t.scrollIntoView({ block: more || innerWidth < 1000 ? 'start' : 'nearest', behavior: calm.matches ? 'auto' : 'smooth' }); (more ? $('input', t) : $('h2', t)).focus({ preventScroll: true }); } }
  }
  function ideaShow() {
    const a = $('#planout'), b = $('#ideaout'); if (!a) return;
    const one = D.step === 1, t = one ? D.text : D.plan; a.hidden = !one && !t && (D.qs.length > 0 || D.step === -1);
    if (one && !t) a.innerHTML = '<p class="wait"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 1 0 9 9"/></svg>يرتّب الفكرة</p>';
    else if (!t) a.innerHTML = '<p class="idle">الخطة والبرومت يطلعون هنا.</p>';
    else {
      const s = !one && by(D.site);
      a.innerHTML = `<div class="fh"><div><h2>الخطة</h2><p>${one ? 'يكتب الحين' : 'اقراها أول، والبرومت مبني عليها'}</p></div>${one ? '<button class="ghost" type="button" data-halt>وقّف</button>' : '<button class="ghost" type="button" data-plan>انسخ الخطة</button>'}</div><div class="doc rtl">${doc(t)}</div>${s ? `<p class="near">أقرب موقع لحركتها في المكتبة: <a href="#${s.id}">${esc(ar(s).title)}</a></p>` : ''}`;
      const z = $('[data-halt]', a); if (z) z.onclick = () => D.busy?.abort(); const c = $('[data-plan]', a); if (c) c.onclick = async () => toast(await copy(D.plan) ? 'انتسخت الخطة' : 'النسخ ممنوع هنا. حدد نص الخطة وانسخه بنفسك.');
    }
    b.hidden = !(D.step === 2 || (!D.busy && D.done)); if (!b.hidden) result(b, { t: D.step === 2 ? D.text : D.done, busy: D.busy, tools: true, wait: 'يكتب البرومت من الخطة' });
  }
  async function ideaWrite() {
    const note = D.note.trim(); if (D.busy || note.length < 5) return; const ds = Q.system(D.ds), o = { note, ds, size: D.size, style: D.style, lang: D.lang, qa: answers() }, ac = D.busy = new AbortController(), was = { plan: D.plan, site: D.site, done: D.done };
    D.text = D.msg = D.plan = D.done = D.site = ''; D.step = 1; askShow(true); ideaFace(); ideaShow(); if (innerWidth < 1000 || D.qs.length) $(innerWidth < 1000 ? '#planout' : '#askout').scrollIntoView({ block: innerWidth < 1000 ? 'start' : 'center', behavior: calm.matches ? 'auto' : 'smooth' });
    const keep = ideaSave, tidy = (t) => P.clean(t).replace(/^\s*SITE:?[^\n]*(\n|$)/i, '').trim();
    const ask = async (f, text, fix) => { let t0 = 0; return f(text, { signal: ac.signal, cache: false, ...OPUS, onText: ({ text: x }) => { if (ac.signal.aborted) return; D.text = fix(x); const n = performance.now(); if (n - t0 > 160) { t0 = n; ideaShow(); } } }); };
    try {
      const f = await P.readyText(); if (!f) { D.msg = AWAY; return; }
      const a = await ask(f, P.plan(o, S), tidy), raw = P.clean(a.text || ''), p = tidy(raw); if (!p) throw { code: 'empty_completion' };
      D.site = by((raw.match(/^\s*SITE:?\s*[<`"]?([\w-]+)/i) || [])[1])?.id || ''; D.plan = p; D.done = ''; D.text = ''; D.step = 2; keep(); ideaShow();
      const r = await ask(f, P.film(o, p, by(D.site) || S[0]), P.clean), out = P.clean(r.text || '').replace(/## BUILD RULES[\s\S]*$/, '').trim(); if (!out) throw { code: 'empty_completion' };
      D.done = `${out}\n\n${ds ? `## DESIGN SYSTEM (use these exact values for every page, button, card and text)\n${ds.text.replace(/^## /gm, '### ')}\n\n` : ''}${RULES}\n`; D.msg = wrote(r); if (r.truncated) D.msg = 'الجواب انقطع قبل ما يكمل. اضغط مرة ثانية عشان يطلع كامل.'; keep();
    } catch (e) {
      D.msg = ac.signal.aborted ? 'وقفت الكتابة.' : e?.code === 'refused' ? 'Claude رفض هذه الفكرة. اكتبها بكلام ثاني وجرّب مرة ثانية.' : P.why(e);
      if (!ac.signal.aborted && !['refused', 'not_granted'].includes(e?.code)) { const half = P.clean(e?.text || ''); if (D.step === 2 && half.length > 400) { D.done = half + '\n'; D.msg += ' اللي انكتب باقي قدامك، بس مو كامل.'; } }
    } finally { if (!D.plan) Object.assign(D, was); D.busy = null; D.text = ''; D.step = 0; if (!D.plan) askShow(false); ideaFace(); ideaShow(); }
  }
  const give = (f) => (here() === 'idea' ? toast('هنا نكتب من كلامك. الصور مكانها «حط صورتك وصمّم موقعك» في القائمة.') : tpl(here()) ? Q.give(f) : by(here()) ? likeTake(here(), f) : take(f));   // on a site page the picture goes to that site's box
  addEventListener('paste', (e) => { const f = [...(e.clipboardData?.files || [])].find((x) => /^image\//.test(x.type)); if (f) { e.preventDefault(); give(f); } });
  addEventListener('dragover', (e) => e.preventDefault());
  addEventListener('drop', (e) => { e.preventDefault(); const f = e.dataTransfer?.files?.[0]; if (f) give(f); });

  /* ---------- templates: design pictures with their colours and fonts ---------- */
  const Q = window.TEMPLATE_PAGES({ $, $$, main, esc, copy, toast, store, I, P, watch, tabs, NAME, seeds: window.TEMPLATES, use: (id) => { setDs(id); location.hash = 'idea'; } });
  const tpl = (h) => h === 'templates' || h.startsWith('template/');

  /* ---------- moving between pages ---------- */
  const aside = (h) => h === 'image' || h === 'idea' || tpl(h);   // pages beside the gallery
  const here = () => { let h = ''; try { h = decodeURIComponent(location.hash.slice(1)); } catch { h = ''; } return h === 'main' ? last || 'all' : h || 'all'; };
  function route(first) {
    const h = here(), s = by(h); if (h === last) return; const side = aside(h), back = (by(last) || aside(last)) && !s; eye.disconnect(); shut();
    if (s || side) { if (last && !by(last) && !aside(last)) gridY = scrollY; s ? detail(s) : h === 'image' ? fromImage() : h === 'idea' ? ideaPage() : h === 'templates' ? Q.list(query) : Q.one(h.slice(9)); scrollTo(0, 0); } else { gallery(h); scrollTo(0, back && h === from ? gridY : 0); }
    if (!s && !side) from = h; last = h; if (!first) main.focus({ preventScroll: true });
  }
  let from = 'all'; window.__Q = Q;
  addEventListener('hashchange', () => route());
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  // a tapped card dims and says so while its page gets ready, as long as the picture needs and never longer than a second
  main.addEventListener('click', (e) => {
    if (e.target.closest('[data-clear]')) { query = ''; $('#q').value = ''; last = ''; if (here() === 'all' || here() === 'templates') { e.preventDefault(); route(); } return; }
    const a = e.target.closest('.card'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    e.preventDefault(); if (a.classList.contains('go')) return; a.classList.add('go'); const id = a.dataset.id, im = new Image(); im.src = `media/${id}-1.webp`;
    const wait = (ms) => new Promise((r) => setTimeout(r, ms)); Promise.all([wait(calm.matches ? 0 : 480), Promise.race([im.decode().catch(() => {}), wait(1000)])]).then(() => { if (a.isConnected) location.hash = id; });
  });

  /* ---------- header ---------- */
  const menu = $('#menu'), mb = $('#openMenu'), sf = $('#search'), sb = $('#openSearch'), q = $('#q');
  const setMenu = (o) => { menu.hidden = !o; mb.setAttribute('aria-expanded', o); }, setSearch = (o) => { sf.hidden = !o; sb.setAttribute('aria-expanded', o); };
  function shut() { setMenu(false); if (!query) setSearch(false); }
  main.addEventListener('click', (e) => { const b = e.target.closest('[data-move]'); if (!b) return; b.remove(); moving = true; store.set('moving', true); $$('.shot').forEach(run); });
  const drawMenu = () => { menu.innerHTML = `<div class="in"><a href="#all">مواقع <bdi>3D</bdi><span>${S.length}</span></a><a href="#templates">قوالب<span>${Q.count()}</span></a><a href="#idea">أنشئ فكرتك</a><hr><a href="#image">حط صورتك وصمّم موقعك</a><button type="button" id="mv" aria-pressed="${moving}">حركة المعاينات<span>${moving ? 'شغّالة' : 'موقّفة'}</span></button></div>`; };
  mb.onclick = () => { const o = menu.hidden; if (o) { drawMenu(); if (!query) setSearch(false); } setMenu(o); };
  menu.onclick = (e) => {
    if (e.target.closest('#mv')) { $('[data-move]')?.remove(); moving = !moving; store.set('moving', moving); drawMenu(); $('#mv').focus(); $$('.shot').forEach(run); const v = $('.media video'); if (v) moving ? v.play().catch(() => {}) : v.pause(); }
    if (e.target.closest('a')) { query = ''; q.value = ''; setSearch(false); if (e.target.closest('a').hash.slice(1) === here()) { last = ''; route(); } setMenu(false); }
  };
  sb.onclick = () => { const o = sf.hidden; setMenu(false); setSearch(o); if (o) q.focus(); else if (query) { query = ''; q.value = ''; find(); } };
  function find() { const h = here(); if (tpl(h)) { if (h === 'templates') Q.filter(query); else location.hash = 'templates'; return; } if (by(h) || h === 'image' || h === 'idea') { location.hash = 'all'; return; } last = h; eye.disconnect(); const keep = document.activeElement === q; gallery(h); scrollTo(0, 0); if (keep) q.focus({ preventScroll: true }); }
  let ft; q.oninput = () => { query = q.value.trim(); clearTimeout(ft); ft = setTimeout(find, 140); };
  sf.onsubmit = (e) => { e.preventDefault(); q.blur(); };
  addEventListener('keydown', (e) => { if (e.key === 'Escape') { if (!menu.hidden) { setMenu(false); mb.focus(); } else if (!sf.hidden) { sb.onclick(); sb.focus(); } } if (e.key === '/' && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); if (sf.hidden) sb.onclick(); else q.focus(); } });
  document.addEventListener('pointerdown', (e) => { if (!menu.hidden && !e.target.closest('.menu,#openMenu')) setMenu(false); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) $$('.shot').forEach(run); });
  count(); route(true);
})();
