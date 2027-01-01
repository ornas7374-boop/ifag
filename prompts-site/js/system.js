// Builds the full design system of a template: the preview on the page and the copied text come from the same CSS.
window.SYSTEM = (() => {
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), hex = (c) => '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
  const mix = (a, b, k) => hex(rgb(a).map((v, i) => v + (rgb(b)[i] - v) * k)), lum = (h) => { const [r, g, b] = rgb(h).map((v) => ((v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)); return .2126 * r + .7152 * g + .0722 * b; };
  const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
  const best = (on, list) => list.find((c) => contrast(c, on) >= 4.5) || ['#000000', '#ffffff'].sort((a, b) => contrast(b, on) - contrast(a, on))[0];
  const ONE = { button: ['solid', 'gradient', 'outline', 'light'], surface: ['glass', 'flat', 'glow', 'plate', 'plain'], line: ['accent', 'light', 'none'], space: ['tight', 'normal', 'airy'] };
  const str = (x, n) => (typeof x === 'string' ? x.replace(/\s+/g, ' ').trim().slice(0, n) : ''), num = (x, a, b, d) => (Number.isFinite(+x) && x !== null && x !== '' ? Math.min(b, Math.max(a, Math.round(+x))) : d), isHex = (x) => /^#[0-9a-f]{6}$/i.test(x || '');
  // what Claude answers for a visitor's picture is checked field by field
  function tidy(d) {
    if (!d || typeof d !== 'object') return null; const o = { card: num(d.card, 0, 40, 12), btn: num(d.btn, 0, 999, 8), h1: num(d.h1, 24, 140, 56) };
    for (const k in ONE) o[k] = ONE[k].includes(d[k]) ? d[k] : ONE[k][k === 'space' ? 1 : 0]; for (const k of ['mood', 'layout', 'icons', 'light']) o[k] = str(d[k], 220); for (const k of ['bg', 'accent', 'text']) if (isHex(d[k])) o[k] = d[k].toLowerCase(); for (const k of ['mood_ar', 'layout_ar']) if (d[k]) o[k] = str(d[k], 220);
    return o.mood ? o : null;
  }
  const serif = (n) => /serif|playfair|newsreader|gilda|cinzel|spectral|crimson|caslon|oranienbaum|garamond|lora|bodoni|fraunces|cormorant|didone|italiana|old standard|marcellus/i.test(n) && !/sans/i.test(n);
  const SHOWY = /michroma|zen dots|anton|bebas|league gothic|great vibes|marker|kalam|caveat|cinzel|extra condensed|oranienbaum|orbitron|didone|italiana|script|pacifico|lobster/i;   // fine in a headline, tiring in a paragraph
  // the closest Arabic partner of a headline font; none of the headline fonts has Arabic letters of its own
  const BODY_AR = 'IBM Plex Sans Arabic';
  function arabic(f) {
    const w = parseInt(f.weight, 10) || 400, near = (l) => l.reduce((a, b) => (Math.abs(b - w) < Math.abs(a - w) ? b : a));
    if (/vibes|kaushan|ruqaa/i.test(f.name)) return ['Aref Ruqaa', 400]; if (/marker|kalam|caveat/i.test(f.name)) return ['Marhey', 600];
    if (/anton|bebas|league gothic|condensed/i.test(f.name)) return ['Cairo', 800]; if (serif(f.name)) return ['El Messiri', 600];
    if (/michroma|zen dots|orbitron|exo|rajdhani|montserrat|outfit|urbanist/i.test(f.name)) return ['Alexandria', near([300, 400, 500, 600, 700])];
    return [BODY_AR, near([300, 400, 500, 600, 700])];
  }
  // one stylesheet address for every font in the system
  function sheet(t, head, body, ar) {
    const m = new Map(), add = (n, w) => m.set(n, (m.get(n) || new Set()).add(+w || 400)); (t.fonts || []).forEach((f) => add(f.name, parseInt(f.weight, 10))); add(head.name, parseInt(head.weight, 10)); add(body.name, 400); add(...ar); add(BODY_AR, 400); add(BODY_AR, 600);
    return 'https://fonts.googleapis.com/css2?' + [...m].map(([n, w]) => `family=${encodeURIComponent(n).replace(/%20/g, '+')}:${n === 'Instrument Serif' ? 'ital@0;1' : 'wght@' + [...w].sort((a, b) => a - b).join(';')}`).join('&') + '&display=swap';
  }
  const stack = (f) => `"${f.name}", ${serif(f.name) ? 'serif' : 'sans-serif'}`, weight = (f) => num(parseInt(f?.weight, 10), 100, 900, 400);
  function build(t, jobs) {
    const d = t.ds, of = (k) => jobs.find((c) => c.key === k)?.hex, bg = d.bg || of('background'); let text = d.text || of('text') || '#ffffff'; if (contrast(text, bg) < 4.5) text = best(bg, [text]);
    const accent = d.accent || of('accent') || text;
    let surface = mix(bg, text, .06), raised = mix(bg, text, .1); if (contrast(text, raised) < 4.8) { const deep = lum(text) > lum(bg) ? '#000000' : '#ffffff'; surface = mix(bg, deep, .1); raised = mix(bg, deep, .2); } const line = d.line === 'accent' ? mix(bg, accent, .5) : mix(bg, text, .2), on = best(accent, [bg, text]), onText = best(text, [bg]);
    let muted = mix(bg, text, .62); for (let k = .66; k <= 1 && Math.min(contrast(muted, raised), contrast(muted, bg)) < 4.5; k += .04) muted = mix(bg, text, Math.min(1, k));
    const F = t.fonts?.length ? t.fonts : [{ name: 'Inter', weight: '500', note: '' }], head = F[0], calm = F.filter((f) => !SHOWY.test(f.name)), body = calm.find((f) => /body|menu|label/i.test(f.role)) || calm.at(-1) || { name: 'Inter', weight: '400', stand: 1 }, n = head.note || '';
    const caps = /capitals|all caps|uppercase/i.test(n) && !/not in capitals|no capitals/i.test(n), lh = Math.min(1.5, Math.max(.8, +(n.match(/line height (?:about |of |around )?([\d.]+\d)/i)?.[1] || (caps ? 1.05 : 1.1)))), ls = /very tight tracking/i.test(n) ? -.05 : /very wide tracking/i.test(n) ? .3 : /slightly wide tracking/i.test(n) ? .03 : /wide tracking/i.test(n) ? .08 : /tight tracking|tight letter/i.test(n) ? -.02 : 0;
    const h1 = d.h1, small = Math.max(26, Math.min(44, Math.round(h1 * .58))), h2 = Math.max(24, Math.round(h1 * .55)), h3 = Math.max(18, Math.min(26, Math.round(h1 * .32))), S = { tight: [4, 8, 12, 16, 20, 28, 40, 56], normal: [4, 8, 12, 16, 24, 40, 64, 96], airy: [4, 8, 16, 24, 32, 56, 88, 136] }[d.space];
    const card = { glass: ['color-mix(in srgb, var(--surface) 68%, transparent)', '1px solid var(--line)', '0 12px 32px rgb(0 0 0 / .28)', '\n  backdrop-filter: blur(16px);'], flat: ['var(--surface)', d.line === 'none' ? '0' : '1px solid var(--line)', 'none', ''], glow: ['var(--surface)', '1px solid var(--line)', '0 0 24px color-mix(in srgb, var(--accent) 22%, transparent)', ''], plate: ['var(--surface)', '1px solid var(--line)', 'inset 0 0 0 4px var(--surface), inset 0 0 0 5px var(--line)', ''], plain: ['transparent', '0', 'none', `\n  padding-inline: 0; border-radius: 0;${d.line === 'none' ? '' : ' border-top: 1px solid var(--line);'}`] }[d.surface];
    const btn = { solid: ['var(--accent)', 'var(--on-accent)', 'var(--accent)'], gradient: ['linear-gradient(100deg, var(--accent), var(--accent-2))', 'var(--on-accent)', 'transparent'], outline: ['transparent', 'var(--text)', 'var(--accent)'], light: ['var(--text)', 'var(--on-text)', 'var(--text)'] }[d.button];
    // both ends of a gradient button must carry the same label colour
    let two = mix(accent, on === '#000000' || lum(on) < lum(accent) ? '#ffffff' : '#000000', .25);
    const ar = arabic(head), px = (v) => v + 'px', css = `:root {
  /* colours */
  --bg: ${bg};
  --surface: ${surface};
  --raised: ${raised};
  --line: ${line};
  --text: ${text};
  --muted: ${muted};
  --accent: ${accent};
  --accent-2: ${two};
  --on-accent: ${on};
  --on-text: ${onText};

  /* type */
  --font-head: ${stack(head)};
  --font-body: ${stack(body)};
  --text-display: clamp(${small}px, ${(h1 / 8.6).toFixed(1)}cqi, ${h1}px);
  --text-h2: ${px(h2)};
  --text-h3: ${px(h3)};
  --text-body: 16px;
  --text-small: 14px;

  /* spacing */
${S.map((v, i) => `  --space-${i + 1}: ${v}px;`).join('\n')}

  /* corners */
  --radius-card: ${px(d.card)};
  --radius-button: ${px(d.btn)};
  --radius-field: ${px(d.btn > 40 ? 24 : d.btn)};
}

.page { container-type: inline-size; background: var(--bg); color: var(--text); font: ${weight(body) > 500 ? 400 : weight(body)} var(--text-body)/1.55 var(--font-body); }
.display, .h2, .h3 { margin: 0; font-family: var(--font-head); font-weight: ${weight(head)}; letter-spacing: ${ls}em;${caps ? ' text-transform: uppercase;' : ''} text-wrap: balance; }
.display { font-size: var(--text-display); line-height: ${lh}; }
.h2 { font-size: var(--text-h2); line-height: ${Math.max(lh, 1.12)}; }
.h3 { font-size: var(--text-h3); line-height: 1.3; letter-spacing: ${Math.min(ls, .04)}em; }
.muted { color: var(--muted); }

.button {
  display: inline-flex; align-items: center; justify-content: center; min-height: 44px;
  padding: 0 var(--space-5); border: 1px solid ${btn[2]}; border-radius: var(--radius-button);
  background: ${btn[0]}; color: ${btn[1]}; font: 600 15px/1 var(--font-body); cursor: pointer;
  transition: transform .2s ease-out, opacity .2s ease-out;
}
.button:hover { opacity: .88; }
.button:active { transform: scale(.98); }
.button.second { background: transparent; border-color: var(--line); color: var(--text); }
.button:focus-visible, .field:focus-visible { outline: 2px solid var(--text); outline-offset: 3px; }

.card {
  padding: var(--space-5); border: ${card[1]}; border-radius: var(--radius-card);
  background: ${card[0]}; box-shadow: ${card[2]};${card[3]}
}
.field {
  width: 100%; min-height: 44px; box-sizing: border-box; padding: 0 var(--space-4);
  border: 1px solid var(--line); border-radius: var(--radius-field);
  background: var(--raised); color: var(--text); font: 400 16px/1 var(--font-body);
}
.field::placeholder { color: var(--muted); opacity: 1; }
.tag { display: inline-block; padding: 4px 12px; border: 1px solid var(--line); border-radius: var(--radius-button); font-size: var(--text-small); }

/* Arabic pages: <html lang="ar" dir="rtl"> */
[dir="rtl"] { --font-head: "${ar[0]}", ${stack(head)}; --font-body: "${BODY_AR}", ${stack(body)}; }
[dir="rtl"] :is(.display, .h2, .h3) { font-weight: ${ar[1]}; letter-spacing: 0; line-height: 1.3; text-transform: none; }`;
    const surf = { glass: 'See-through panels with a soft blur and a thin line.', flat: 'Solid panels, one step lighter than the background, no shadow.', glow: 'Solid panels with a coloured line and a soft glow.', plate: 'Solid panels with a double thin frame.', plain: 'No boxes. Space and thin lines separate the parts.' }[d.surface], bt = { solid: 'Filled with the accent colour.', gradient: 'Filled with a soft gradient of the accent.', outline: 'Only a line in the accent colour.', light: 'Filled with the text colour.' }[d.button];
    const corner = (v) => (v === 0 ? 'square' : v > 40 ? 'fully round' : v + ' px');
    const facts = [['Mood', d.mood], ['Type sizes', `Display ${h1}, title ${h2}, subtitle ${h3}, body 16, small 14 px. Headline line height ${lh}.${h1 >= 72 ? ` The display size is for up to 4 words; a longer headline uses ${Math.round(h1 * .62)} px, so the main button stays on the first screen.` : ''}`], ['Headline font', `${head.name} ${head.weight}. ${head.note || ''}`.trim() + (head.sure === 'low' ? ' Unsure match.' : '')], ['Body font', body.stand ? 'Inter, a calm stand-in. The headline font is hard to read in small text.' : `${body.name}, for paragraphs, buttons and labels.`], ['Spacing', `${S.join(', ')} px`], ['Corners', `Cards ${corner(d.card)}, buttons ${corner(d.btn)}`], ['Panels', surf], ['Buttons', `${bt} The second button is an outline.`], ['Layout', d.layout], ['Icons', d.icons], ['Picture treatment', d.light], ['Phones', `One column under 760 px: headline, main picture, text, button. ${/side menu|icon bar|category menu/i.test(d.layout) ? 'The side menu becomes a bar at the bottom.' : 'The menu folds behind one button.'}`], ...(t.edited?.colour ? [['Colours', 'The person changed the colours of this system. Where a sentence here still names another colour, the hex values below win.']] : []), ['Arabic', `Right to left, everything mirrored. Headlines in ${ar[0]} ${ar[1]}, text in ${BODY_AR}. No letter spacing.`]].filter((f) => f[1]);
    const angle = (v) => (v === 0 ? 'مربعة' : v > 40 ? 'دائرية بالكامل' : `${v} بكسل`), sideMenu = /side menu|icon bar|category menu/i.test(d.layout);
    // the same facts in Arabic, for the page
    const factsAr = [['الجو', d.mood_ar || ''], ['التوزيع', d.layout_ar || ''], ['الخط العربي', `العناوين ${ar[0]}، والنصوص ${BODY_AR}`], ['الخط الإنجليزي', `العناوين ${head.name}، والنصوص ${body.stand ? 'Inter' : body.name}${head.sure === 'low' ? '. مو متأكدين من خط العنوان' : ''}`], ['أحجام الخط', `العنوان الكبير ${h1}، والعنوان ${h2}، والفرعي ${h3}، والنص 16 بكسل`], ['المسافات', `من ${S[0]} إلى ${S.at(-1)} بكسل، ${{ tight: 'متقاربة', normal: 'متوسطة', airy: 'واسعة' }[d.space]}`], ['الزوايا', `البطاقات ${angle(d.card)}، والأزرار ${angle(d.btn)}`], ['اللوحات', { glass: 'زجاجية شفافة مع خط رفيع', flat: 'سادة بدون ظل', glow: 'سادة بخط ملون وتوهج ناعم', plate: 'سادة بإطار رفيع مزدوج', plain: 'بدون مربعات، والمسافات تفصل بين الأجزاء' }[d.surface]], ['الأزرار', { solid: 'مليانة باللون المميز', gradient: 'مليانة بتدرج من اللون المميز', outline: 'إطار باللون المميز بس', light: 'مليانة بلون النص' }[d.button]], ['الجوال', `عمود واحد، و${sideMenu ? 'القائمة الجانبية تصير شريط تحت' : 'القائمة تنطوي ورا زر'}`]].filter((f) => f[1]);
    return { css, facts, factsAr, bg, text, surface, latin: `font-family:${stack(head)};font-weight:${weight(head)};letter-spacing:${ls}em;${caps ? 'text-transform:uppercase;' : ''}`, accent, button: d.button, sheet: sheet(t, head, body, ar), fit: (100 / (Math.max(...(head.text || t.title).split(/\s+/).map((w) => w.length), 4) * ((caps ? .8 : .62) + Math.max(0, ls)))).toFixed(1), sample: { head: head.text || t.title, body: d.mood }, check: { text: contrast(text, bg), muted: contrast(muted, raised), button: d.button === 'light' ? contrast(onText, text) : d.button === 'outline' ? contrast(text, bg) : Math.min(contrast(on, accent), d.button === 'gradient' ? contrast(on, two) : 99) } };
  }
  function text(t, jobs) {
    const s = build(t, jobs), line = (x) => x.replace(/[\r\n]+/g, ' ');
    // the list names the same accent and the same button as the CSS below it
    const role = { solid: 'accent, for the main button', gradient: 'accent, for the main button', outline: 'accent, for the line of the main button', light: 'accent, for small highlights; the main button uses the text colour' }[s.button] + ' and the one thing that matters', part = (j) => j.match(/ \(.*\)$/)?.[0] || '';
    const where = jobs.map((c) => `- ${c.hex}: ${c.key === 'accent' ? role.replace('; the main button uses the text colour and the one thing that matters', ' and the one thing that matters; the main button uses the text colour') + part(c.job) : c.job}`); if (!jobs.some((c) => c.hex === s.accent)) where.unshift(`- ${s.accent}: ${role.replace('; the main button uses the text colour and the one thing that matters', ' and the one thing that matters; the main button uses the text colour')}`);
    return `# Design system

My project: [write what you are building and its name here]

Build my project with this system. Follow it for every page and component. Use only these colours, fonts, sizes and corners.

## Take the style, not the original
- Take everything here: colours, type, spacing, corners, buttons, cards, layout and picture treatment.
- This system comes from another design. Do not guess that design or rebuild its pictures, product, building, person, brand name or text.
- The subject of every picture is my project. "Main picture" means a picture of my own subject, with its own shape, angle and place.
- Use the pictures I attach. If I attach none, leave a plain labelled box in the right size and tell me which picture to put there.
- Write new text for my project. If the project line above is empty, ask me before you design.

## Rules
${s.facts.map(([k, v]) => `- ${k}: ${line(v)}`).join('\n')}

## Where each colour goes
${where.join('\n')}

## Fonts
${(t.fonts || []).map((f) => `- ${f.name} ${f.weight}, for ${line(f.role).toLowerCase()}. ${line(f.note)} https://fonts.google.com/?query=${encodeURIComponent(f.name)}`).join('\n') || '- Not read from the picture yet. Inter stands in for now.'}
- Load them all with: <link rel="stylesheet" href="${s.sheet}">

## Keep it right
- One accent colour only, used rarely, in the places named above.
- Text needs a contrast of at least 4.5 to 1 against what is behind it.
- Buttons and fields are at least 44 px high, with a visible focus outline.
- Content is at most 1200 px wide, with 20 px of space at the sides on phones. Nothing scrolls sideways at 390 px.
- Small text never sits on top of large letters or a busy part of a picture.
- If I write in Arabic, build the whole page in Arabic, right to left, with the Arabic fonts above.
- Motion is short and soft, 200 to 600 ms, and stops when the visitor asks for reduced motion.

## Tokens and components
\`\`\`css
${s.css}
\`\`\`
`;
  }
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // template fonts come in one file, fetched the first time a preview is shown; only the families in use are set up
  let pack; const ready = new Set();
  function faces(css) {
    pack ||= fetch('fonts/pack.txt').then((r) => { if (!r.ok) throw r.status; return r.text(); }).then((x) => { const b = Uint8Array.from(atob(x), (c) => c.charCodeAt(0)).buffer, n = new DataView(b).getUint32(0, true); return { b, at: 4 + n, list: JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))) }; });
    pack.then(({ b, at, list }) => list.forEach(([family, weight, style, from, size], i) => { if (ready.has(i) || !css.includes(family)) return; ready.add(i); document.fonts.add(new FontFace(family, b.slice(at + from, at + from + size), { weight, style })); })).catch(() => { pack = null; });
  }
  // the preview lives in its own root, so it runs exactly the copied CSS and nothing leaks out
  function show(host, t, jobs, title) {
    const s = build(t, jobs), r = host.shadowRoot || host.attachShadow({ mode: 'open' }), st = document.createElement('style'), box = document.createElement('div');
    st.textContent = s.css.replace(':root', ':host') + '\n.page{padding:var(--space-6) var(--space-5);border-radius:16px;overflow:hidden}.row{display:flex;flex-wrap:wrap;gap:var(--space-3);margin-top:var(--space-5)}.two{display:grid;gap:var(--space-4);margin-top:var(--space-6)}@container (min-width:460px){.two{grid-template-columns:1fr 1fr}}p{margin:var(--space-3) 0 0}.card .field{margin-top:var(--space-3)}.tag+.h3{margin-top:var(--space-3)}.latin{margin:var(--space-3) 0 0;font-size:var(--text-h3);line-height:1.3;text-align:start}';
    box.className = 'page'; box.dir = 'rtl'; box.lang = 'ar'; box.innerHTML = `<div class="display">${esc(title || t.title)}</div>${t.fonts?.length ? `<p class="latin" dir="ltr" lang="en" style='${s.latin}'>${esc(s.sample.head)}</p>` : ''}<p class="muted">${esc(t.ds.mood_ar || '')}</p><div class="row"><button class="button" type="button">الزر الرئيسي</button><button class="button second" type="button">زر ثاني</button></div><div class="two"><div class="card"><span class="tag">تصنيف</span><p class="h3">عنوان البطاقة</p><p class="muted">نص داخل البطاقة.</p></div><div class="card"><p class="h3" style="margin:0">نموذج</p><input class="field" aria-label="خانة تجربة" placeholder="إيميلك"></div></div>`;
    r.replaceChildren(st, box); faces(st.textContent + s.latin); return s;
  }
  return { build, text, show, tidy, contrast, ONE, isHex };
})();
