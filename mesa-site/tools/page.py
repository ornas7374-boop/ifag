"""Writes index.html, so that every picture gets the same AVIF + WebP markup."""
import os; from PIL import Image
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
def pic(n, alt, cls='', lazy=True, small=False, extra=''):
    w, h = Image.open(f'img/{n}.webp').size; src = lambda e: f'img/{n}-s.{e} 1100w, img/{n}.{e} {w}w' if small else f'img/{n}.{e}'; sz = ' sizes="100vw"' if small else ''
    return f'<picture{f" class={chr(34)}{cls}{chr(34)}" if cls else ""}><source type="image/avif" srcset="{src("avif")}"{sz}><img src="img/{n}.webp" {f"srcset={chr(34)}{src(chr(119)+chr(101)+chr(98)+chr(112))}{chr(34)}{sz} " if small else ""}width="{w}" height="{h}" alt="{alt}"{" loading=lazy" if lazy else " fetchpriority=high"} decoding="async"{extra}></picture>'
view = lambda n, alt, cap: f'<button class="view" type="button" data-img="{n}" data-cap="{cap}" aria-label="View: {alt}">{pic(n, alt)}</button>'
word = lambda t: ''.join(f'<i>{c}</i>' for c in t)
FEAT = [('f1', '01', 'Ready roads and power', 'The gravel road and the power line<br>reach the plot before you do.', 'Gravel access road with low path lights leading to a house'),
        ('f2', '02', 'Ground without fences', 'Scrub, stone and yucca run<br>from one house to the next.', 'Open scrub plain with flowering yucca at dusk'),
        ('f3', '03', 'Built from the site', 'The walls are the same earth<br>you stand on, pressed in layers.', 'Courtyard with rammed-earth walls and a long water trough'),
        ('f4', '04', 'A sky you can read', 'Lamps stay low, so the horizon<br>and the stars stay clear.', 'Edge of the mesa at dusk with far cliffs')]
STEP = [('j1', 'Sketch', 'We walk the ground with you and draw the first lines.', 'Site sketch on paper'), ('j2', 'Survey', 'The site is measured and your house is set out in stakes.', 'Survey stake in the sand'),
        ('j3', 'Build', 'Walls rise layer by layer inside timber formwork.', 'Rammed-earth wall inside its formwork'), ('j4', 'Keys', 'The lamps go on and the door is yours.', 'Finished house at night')]
DOC = ['Land title', 'Building permit', 'Five-year build warranty', 'Completion certificate', 'Mortgage partners', 'Legal handover support']
INV = [('Protected value', 'Twelve houses on 40 ha, spaced for silence.'), ('Rental income', 'Quiet stays for people who come for the dark sky.'), ('Easy to resell', 'The title and the build warranty move with the house.'), ('Growing tourism', 'Open land and clear nights bring visitors.')]
LIST = [('Water', 'Deep wells'), ('Food', 'Nearby farms'), ('Nights', 'Dark enough for stars'), ('Land', '40 ha, open'), ('Town', '50 km (placeholder)')]
MENU = [('community', 'Community'), ('land', 'High Desert'), ('houses', 'Homes on open ground'), ('living', 'Space for slow living'), ('journey', 'Journey'), ('documents', 'Documents'), ('investment', 'Investment'), ('contact', 'Ready to talk about your house?')]
H = f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>MESA KILN (placeholder)</title>
<meta name="description" content="Earth walls, open sky and twelve houses spaced for silence.">
<meta name="theme-color" content="#3A2E3F">
<link rel="icon" href="img/icon.svg" type="image/svg+xml">
<link rel="preload" href="fonts/syne-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="css/site.css">
<script>document.documentElement.classList.add('js')</script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<div id="night" aria-hidden="true"></div>
<header class="top">
<nav aria-label="Sections"><a href="#houses">Homes on open ground</a><a href="#living">Space for slow living</a><a href="#community">Community</a><a href="#land">High Desert</a><a href="#journey">2027</a></nav>
<button class="burger" type="button" aria-label="Open menu" aria-haspopup="dialog"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h18M3 15h18"/></svg></button>
</header>
<main id="main">
<section class="hero" id="hero" aria-label="MESA KILN">
<div class="skyP"><div class="sky">{pic('sky', '', lazy=False, small=True)}</div></div>
<h1 class="wordP" aria-label="MESA KILN"><span class="word" aria-hidden="true"><b>{word('MESA')}</b><b>{word('KILN')}</b></span></h1>
<div class="houseP"><div class="tilt"><div class="house">
{pic('shade', '', 'shade', False)}{pic('hero-off', 'Single-storey rammed-earth house on red sandstone at dusk', 'off', False, True)}{pic('hero-on', '', 'lamps', False, True)}{pic('hero-glow', '', 'lamps glow', False)}
</div></div></div>
<div class="heroL">
<div class="glass build enter" tabindex="0"><p class="lab">Build progress</p><p class="big">68%</p><div class="track" role="progressbar" aria-label="Build progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="68"><span class="bar"></span></div><p class="sub">Completed</p></div>
<p class="info enter">Homes from 140 m<sup>2</sup></p><p class="info enter">High desert plateau, 50 km from town (placeholder)</p>
</div>
<div class="heroR"><h2 class="enter">Come home after dark</h2><p class="enter">Earth walls, open sky and twelve houses spaced for silence.</p><a class="pill enter" href="#houses"><span class="dot" aria-hidden="true"></span><span>See the houses</span></a></div>
</section>
<section class="intro" id="community" aria-label="Community">
<div class="introL"><p class="mark">MESA KILN</p><p class="txt">A small community on a desert mesa. Every house is set far enough from the next to hear nothing but wind, and close enough to see one lamp.</p></div>
<ul class="stats"><li class="card" tabindex="0"><b><span data-n="12">12</span></b><span>homes</span></li><li class="card" tabindex="0"><b><span data-n="40">40</span> ha</b><span>of open land</span></li><li class="card" tabindex="0"><b><span data-n="18">18</span></b><span>months to handover</span></li></ul>
<div class="introR">{view('intro', 'The house seen across open ground', 'High desert plateau')}
<div class="glass stage" tabindex="0"><div><p><span>Foundations</span><span>100%</span></p><div class="track"><span class="sbar" data-to="1"></span></div></div><div><p><span>Walls</span><span>68%</span></p><div class="track"><span class="sbar" data-to=".68"></span></div></div></div></div>
</section>
<section class="land" id="land"><h2 class="title">Earth walls, open sky</h2>
<div class="cols" tabindex="0" role="group" aria-label="Four features">{''.join(f'<article><p class="num" aria-hidden="true">{n}</p><h3>{h}</h3><p class="txt">{t}</p>{view(i, a, h)}</article>' for i, n, h, t, a in FEAT)}</div>
<div class="arrows"><button type="button" aria-label="Previous feature"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 6l-6 6 6 6"/></svg></button><button type="button" aria-label="Next feature"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 6l6 6-6 6"/></svg></button></div></section>
<section class="arch" id="houses"><h2 class="split"><span>Built from</span> <em>for the evening</em> <span>earth</span></h2>
{view('a1', 'Two-level stepped house built into a slope', 'Built from earth')}{view('a2', 'Interior with a lime-plaster bench and a fire niche', 'Built from earth')}{view('a3', 'Roof terrace with a telescope at night', 'A sky you can read')}</section>
<section class="living" id="living" aria-label="Space for slow living">{pic('living', 'House with its lamps on under the stars', 'full', small=True)}
<p class="say">Water from deep wells, food from nearby farms, and nights dark enough for stars.</p>
<div class="persp"><dl class="glass list" tabindex="0">{''.join(f'<div><dt>{a}</dt><dd>{b}</dd></div>' for a, b in LIST)}</dl></div>
<p class="ghost" aria-hidden="true">MESA KILN</p></section>
<section class="journey" id="journey" aria-label="Journey"><ol class="steps" id="steps"><span class="rail" aria-hidden="true"><span class="line"></span></span>{''.join(f'<li><button class="view thumb" type="button" data-img="{i}" data-cap="{h}" aria-label="View: {a}">{pic(i, a)}</button><div><h2>{h}</h2><p class="txt">{t}</p></div></li>' for i, h, t, a in STEP)}</ol></section>
<section class="docs" id="documents" aria-label="Documents"><p class="paper" aria-hidden="true">PAPERWORK</p><ul>{''.join(f'<li><div class="glass doc" tabindex="0"><span class="num" aria-hidden="true">0{i + 1}</span><h2>{d}</h2></div></li>' for i, d in enumerate(DOC))}</ul></section>
<section class="invest" id="investment"><h2 class="title">An asset that holds its ground</h2><div class="round">{view('invest', 'Two-level house at dusk', 'An asset that holds its ground')}<dl>{''.join(f'<div><dt>{a}</dt><dd>{b}</dd></div>' for a, b in INV)}</dl></div></section>
<section class="cta" id="contact"><div class="full">{pic('cta-off', 'Two-level house at night, its windows lighting one by one', small=True)}{''.join(pic(f'cta-{k}', '', 'win') for k in range(1, 6))}</div><h2>Ready to talk about your house?</h2>
<footer><a href="https://site.example" rel="nofollow">site.example (placeholder)</a><a href="mailto:hello@site.example">hello@site.example (placeholder)</a><a href="tel:+00000000000">+00 000 000 000 (placeholder)</a><span class="qr" role="img" aria-label="QR code placeholder"><svg viewBox="0 0 21 21" aria-hidden="true"><path d="M0 0h7v7H0zM1 1v5h5V1zM2 2h3v3H2zM14 0h7v7h-7zM15 1v5h5V1zM16 2h3v3h-3zM0 14h7v7H0zM1 15v5h5v-5zM2 16h3v3H2z" fill-rule="evenodd"/></svg></span></footer></section>
</main>
<dialog class="menu" aria-label="Menu"><button class="x" type="button" aria-label="Close menu"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button><nav aria-label="Menu">{''.join(f'<a href="#{i}">{t}</a>' for i, t in MENU)}</nav></dialog>
<dialog class="box" aria-label="Picture"><button class="x" type="button" aria-label="Close picture"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button><figure><img alt=""><figcaption></figcaption></figure></dialog>
<div class="cur" aria-hidden="true"><span class="ring"></span><span class="ring big">View</span></div>
<script src="vendor/gsap.min.js"></script><script src="vendor/ScrollTrigger.min.js"></script><script src="vendor/lenis.min.js"></script>
<script type="module" src="js/main.js"></script>
</body>
</html>
'''
open('index.html', 'w').write(H.replace('<ol class="steps" id="steps"><span class="rail" aria-hidden="true"><span class="line"></span></span>', '<div class="steps" id="steps"><span class="rail" aria-hidden="true"><span class="line"></span></span><ol>').replace('</ol></section>', '</ol></div></section>'))
