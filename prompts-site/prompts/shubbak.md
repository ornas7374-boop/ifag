# A FRENCH PERFUME BOTTLE AT A PARIS WINDOW, FROM DUSK TO NIGHT

Build a one-page Arabic scroll film for a French perfume house called شبّاك باريس. A small bottle stands on a marble table beside an open window over Paris. Its cap lifts, a soft spray covers the screen, and three scent layers slide up over one another. The last becomes lit glass shelves, and the chosen bottle flies out to the balcony rail at night. Scent changes on skin with time, and the page does too: the visitor should feel calm, warmth and quiet luxury.

## STACK
Three.js, GSAP ScrollTrigger and Lenis. One fixed canvas, real HTML text above it, page length 1000vh, scrub 0.8 s. Load only El Messiri 600 (tapered, calligraphic strokes suit thin elegant headlines) and IBM Plex Sans Arabic 400 and 600 (even strokes, clear small text). Both contain Arabic letters and digits. Use `<html lang="ar" dir="rtl">`.

## LOOK
- Background #191818, large areas #48342a, support #86553a, #a2836d and #c6ab97. Accent #b98263 only for the main button and the glint on the bottle. Text #f1e2d8, muted text #a09690, lines #6a4e3f. On the pale layer, text is #1b1a1a.
- Brand name 72 px, titles 40 px, subtitles 23 px, body 16 px, small 14 px. Headline line height 1.3, no letter spacing.
- No boxes: space and 1 px lines. Main button: pill, 48 px high, gradient #b98263 to #cba18a, text #1b1a1a. Second button: outline #6a4e3f. Fields: 44 px high, radius 24 px, fill #302e2d.
- Light: a bronze sun (#b98263, intensity 2.2) from the window, upper left and behind, and a rim light (#c6ab97, 1.6) behind the bottle that draws glass edges and mist. ACES tone mapping, bloom 0.25 on glints and lamps only, grain 3%.
- Behind text the picture is never lighter than #86553a, except the pale layer, where it is never darker than #a2836d. Keep it so with a soft shade (#191818, 50% to 0) behind the header and the name in scene 1, and a #c6ab97 shade behind the header on the pale layer.

## 3D OBJECTS
1 unit = 10 cm, y is up, Paris lies toward -z. Vertical field of view is 35 degrees.

| Object | Box or position | Build |
|---|---|---|
| Hero bottle | Base centre (0, 0, 0), total height 1.6 | Body 0.9 x 1.05 x 0.45, corner radius 0.06, glass walls 0.06, base 0.14. Neck to y 1.2. Hollow cap 0.42 x 0.4 x 0.42 over a small atomiser. Cap and collar: brushed bronze #86553a, metalness 1, roughness 0.28. Liquid #b98263 fills 80% |
| Table | x -5 to 5, y -0.4 to 0, z -3 to 3 | Marble slab, 0.05 bevel, bronze column of radius 0.5 down to the floor |
| Room | x -20 to 20, y -9 to 18, z -10 to 20 | Panelled plaster #48342a, oak floor. Floor slot with bronze edges: x -8.2 to 8.2, z -1.7 to -0.6 |
| Window wall | z -11 to -10 | Real opening x -8 to 8, y -9 to 14, always open. Casements folded flat on the inner wall, sheer curtains at x 7.7 to 10 on both sides, z -9.5 to -8.9 |
| Balcony | Slab x -9 to 9, y -9.5 to -9, z -19.6 to -11 | Stone coping x -9 to 9, y -0.4 to 0, z -19.6 to -18.4, on thin iron scroll balusters. A rose pot at each end, x -7.5 and 7.5 |
| Paris | z -150 to -800 | 600 instanced facades with zinc mansard roofs and chimneys, tops between y -60 and 5, lit windows in the shader. Lattice tower at (-330, -60, -900), 141 high, base 60 wide |
| Three layers | Panels 16 wide, y -9 to 7, 0.1 thick, front faces at z -1.5, -1.2 and -0.9 | 1: frosted glass #c6ab97, roughness 0.55. 2: brushed bronze #48342a, highlights up to #86553a. 3: polished marble #191818, veins #48342a. Each has a ledge 2.4 wide and 0.08 thick, top at y 0, reaching z 0.7 |
| Shelves | x -3.7 to 0.7, tops at y 0 and y 2.2 | The third ledge widens; a second glass shelf slides from the marble. Warm light strip #c6ab97 in each front edge. Bottles at x -3, -1.5 and 0, z 0 |

Layers park 16.5 units lower, hidden under the floor slot. Before a new layer rises, the old ledge slides back into its panel and the bottle floats 0.1 up; the new ledge then takes its weight.

Glass with liquid: use one shader that follows the light through both the outer glass and the liquid inside it, refracting at each surface (glass 1.5, liquid 1.36), then samples the rendered background. Do not nest two transparent meshes: three.js hides one behind the other.

The six bottles share this shape. Liquids: #b98263, #c6ab97, #86553a, #a2836d, #dad6d3, #48342a. Caps alternate smooth, ribbed and faceted.

Petals: curved leaf-shaped meshes 0.12 to 0.18 long, double-sided, roughness 0.7, soft light through them, tinted #86553a, #a2836d and #c6ab97.

Textures (colour, normal, roughness) from Poly Haven or ambientCG, CC0, saved in the project: veined marble, tile 12 units, tint #a2836d; dark marble, tile 16, tint #191818; brushed metal, tile 4, tint #86553a; herringbone oak, tile 10, tint #48342a; plaster, tile 20, tint #48342a; weathered limestone, tile 10, tint #a2836d. Fallback: 512 px procedural noise with veins or brush lines.

## LIVING WORLD
Evening falls while a breeze enters the window: calm at first, rising with the spray, strongest at the heart of the scent, then still over the night city.

| What moves | When | How it is built | Numbers |
|---|---|---|---|
| Wind (main event) | Scroll | One shared value for petals, curtains, mist and roses | 0-12%: 0.15. 12-24%: to 0.5. 24-37%: to 0.7. 37-44%: to 1. Hold to 47%. 47-62%: to 0.3. 62-80%: to 0.2. 80-94%: to 0.05 |
| Evening light | Scroll | Sky gradient, sun, fog and reflections share one value | Sun 2.2 at 0%, 1.2 at 37%, 0.5 at 62%, 0 at 84%. Horizon #b98263 to #48342a; upper sky #48342a to #191818 |
| Petals | Always, on time | 140 instanced; some fall, some circle the bottle. Half as many at the shelves, none over the text | Fall 0.25 to 0.45 units/s. Ellipse centre (0, z 0.35), x radius 0.9 to 1.5, z radius 1, height 0.6 to 1.8. 10 degrees/s at wind 0.15, 70 at wind 1 |
| Spray | 18-28% | 2,500 soft points, then a full-screen noise veil #c6ab97 | 24-degree cone from the atomiser, widening toward the camera |
| Curtains (suggested) | Always | Vertex waves | 7 s cycle, swing 0.1 to 0.7 units with wind |
| Clouds (suggested) | Always | Two noise layers in the sky shader | 0.004 and 0.007 per second, different directions |
| Dust in the sunbeam (suggested) | Always, fades with the sun | 200 points | 0.05 units/s |
| City lamps | Always from 50% | Windows light up at random, then twinkle | Each 3 to 9 s, brightness ±20% |
| Glint on the bottle (suggested) | Always | Narrow light sweep | Every 11 s, 2.5 s long |

Phones: 60 petals, 800 spray points, 250 facades, pixel ratio at most 1.5.
Reduced motion: wind stays at 0.05, petals rest, and the veil becomes a 400 ms fade.

## LAYOUT
Shares are measured from the left and top of the frame. Content is at most 1200 px wide, so the right text edge is at 92%. Header 72 px: name right, three links centre, small order button left.

1. الشباك. 1440x900: bottle centred, 28% of frame height, standing between 41% and 69%. Name centred above it at 12-23%, line at 25-29%, buttons at 84%. The tower stands near 14% from the left, clear of the name. 390 px: same order, name 42 px, buttons stacked from 80%.
2. الرشة. Desktop: bottle centred, 36% high; text at 66-92% across, 16-34% down. 390 px: camera stays farther back, text at 74-92% down over a #191818 gradient at 80%.
3. الافتتاحية, 4. القلب, 5. القاعدة. Desktop: bottle centred at 34% across, 36% high (40% in scene 4). Text at 58-92% across, vertically centred, with three notes joined by thin lines. 390 px: bottle centred, 14-50% down; text 56-90% down.
6. الرفوف. Desktop: shelves 6-50% across. The chosen bottle stands in front at 49-64%, 36% high. Name, line, price and buttons at 68-92%. 390 px: shelves 10-46% down, chosen bottle 52-70%, text and button 73-96%.
7. البلكونة. Desktop: bottle centred at 30% across, 42% high, on the coping; form at 58-92% over a #191818 gradient at 88%, fading out by 45%. 390 px: bottle 13-39% down, form 42-97% over the same gradient from below.

## MOTION TABLE
On load the lit scene is already visible. In 2.4 s the camera eases from z 9.6 to 9 (power2.out), the name fades up over 0.9 s, and the first petal lands beside the bottle.

| Scroll | Camera (position; target) | What happens | Easing |
|---|---|---|---|
| 0-10% | (0, 1.6, 9) to (0, 1.4, 7); (0, 1.1, 0) to (0, 1.2, 0) | Bottle grows, petals fall, name fades at 8-12% | sine.inOut |
| 10-17% | Hold | From 12% the cap rises 0.9 with a quarter turn; text 2 enters | power2.inOut |
| 17-18% | Hold | Pause: only petals move | none |
| 18-23% | Hold | Spray opens and the veil reaches full cover; text 2 leaves by 21% | power2.in |
| 23-24% | Cut under full cover to (1.13, 1.2, 7); (1.13, 0.9, 0) | Table hides, layer 1 stands ready, cap rests at (-0.75, 0, 0) | none |
| 24-37% | Hold | Veil clears by 28%; text 3 enters 27-30%, leaves 35-37%; petals circle faster | power2.out |
| 37-42% | Hold | Ledge 1 retracts by 38%, then bronze rises and covers the glass | power3.out |
| 42-49% | By 46% to (1.03, 1.2, 6.4); (1.03, 0.9, 0) | Text 4 enters 42-44%; wind peaks 44-47%; text leaves 47-49% | sine.inOut |
| 49-54% | Hold | Ledge 2 retracts by 50%, then dark marble rises and covers bronze | power3.out |
| 54-62% | By 58% back to (1.13, 1.2, 7); (1.13, 0.9, 0) | Petals land on marble, text 5 shows until 60%, cap closes 60-62% | sine.inOut |
| 62-67% | To (0.74, 2, 10); (0.74, 1.7, 0) | Ledge widens, upper shelf slides out, strips light, five bottles fade in | power2.inOut |
| 67-80% | Hold | By 70% the chosen bottle moves forward to z 1.6, then to (1.2, 0.9, 3), and turns 360 degrees every 14 s | power3.out |
| 80-84% | Hold | Text leaves; layers, shelves and other bottles sink into the slot; night window appears | power2.in |
| 84-89% | To (0, 2, -7); target follows the bottle to (0, 1.6, -14) | Bottle leads through the open window, never above y 2.2 | sine.inOut |
| 89-100% | By 94% to (0, 1.4, -13), then hold; (0, 1, -19) | Bottle arrives above the coping, lowers the last 0.5 straight down to (-1.2, 0, -19); form enters 93-96%, wind stills | power3.out |

Phone cameras: scenes 1-2 (0, 1.6, 9) to (0, 1.1, 0), no push. Scenes 3-5 (0, 0.2, 7) to (0, 0, 0). Scene 6 (-1.5, 0, 16.8) to (-1.5, -0.43, 0), chosen bottle at (-1.5, -2.2, 3). Scene 7 (-1.2, -0.5, -9) to (-1.2, -0.71, -19), just inside the opening. Same scroll ranges.

## COPY
Header: شبّاك باريس / طبقات العطر / العطور / الطلب / اطلب الآن. Phone menu: القائمة / إغلاق

1. Name: شبّاك باريس. Line: عطور فرنسية تبدأ مع الغروب وتبقى معك إلى الليل. Buttons: اختر عطرك / اكتشف الطبقات
2. Title: يبدأ من أول رشة. Text: رشة ناعمة في الهواء، ثم يتغيّر العطر على بشرتك ساعة بعد ساعة.
3. Title: الافتتاحية. Subtitle: أول ما تشمّه. Notes: برغموت، ليمون، زهر البرتقال. Text: لمعة خفيفة ومنعشة تفتح لك الباب. Small tag: المكونات (مثال)
4. Title: القلب. Subtitle: حين يهدأ الضوء. Notes: ورد، ياسمين، فلفل وردي. Text: هنا يظهر طبع العطر، دافئًا وواضحًا.
5. Title: القاعدة. Subtitle: ما يبقى معك. Notes: عنبر، صندل، مسك. Text: أثر هادئ يرافقك إلى آخر الليل.
6. Title: اختر عطرك. Small: الأسماء والأسعار (مثال). Buttons: اطلب هذا العطر / السابق / التالي

| Name | Line | Price |
|---|---|---|
| غروب الشباك | برغموت وورد وعنبر | ٤٢٠ ر.س |
| ستارة حرير | زهر البرتقال ومسك أبيض | ٣٩٠ ر.س |
| خشب الليل | صندل وأرز وفلفل | ٤٦٠ ر.س |
| رخام دافئ | سوسن ولوز وفانيلا | ٤٤٠ ر.س |
| أول الصباح | ليمون وياسمين وشاي أبيض | ٣٦٠ ر.س |
| شرفة باريس | ورد داكن وجلد وعنبر | ٤٨٠ ر.س |

7. Title: خذ باريس معك. Text: اترك اسمك ورقمك، وجهّز طلبك. Labels: الاسم / رقم الجوال / العطر المختار. Button: اطلب عطرك. Errors: اكتب اسمك / اكتب رقم جوال صحيح. Result: طلبك جاهز، انسخه وأرسله لنا. Button: انسخ الطلب. After copying: تم النسخ. Footer: شبّاك باريس (اسم مؤقت)

## INTERACTION
- Clicking or tapping a shelf bottle, or using السابق and التالي, sends the current bottle back in 600 ms; the new one comes forward in 900 ms, power3.out. Name, line and price change together. First choice: غروب الشباك. Arrow keys also work.
- Drag the chosen bottle sideways to turn it; release slows softly over 800 ms, then the slow turn resumes. Vertical swipes always scroll. Fast presses on التالي must still end with exactly one bottle in front.
- The chosen bottle is the one that flies to the balcony and is named in the form. The form can also change it.
- اختر عطرك scrolls to 72%, اكتشف الطبقات to 31%, every order button to 96%.
- The pointer moves the camera at most 0.15 units in scenes 1 to 6 and brightens the nearest glass edge.
- Keep one setting for the order destination, WhatsApp or email. While it is empty, show the order text with the copy button and never claim it was sent.
- Hover lasts 200 ms. Focus outline is 2 px #f1e2d8. The menu traps focus and closes with Escape.
- Reduced motion: one still camera view per scene, 400 ms cross-fades, no automatic turning; dragging still works.
- Without WebGL: show a saved still of scene 1, then normal sections in the same order on #191818, with the six perfumes as a list and the form fully working.

## DESIGN SYSTEM (use these exact values for every page, button, card and text)
### Rules
- Mood: Sculptural and couture; charcoal with rose bronze.
- Type sizes: Display 72, title 40, subtitle 23, body 16, small 14 px. Headline line height 1.1. The display size is for up to 4 words; a longer headline uses 45 px, so the main button stays on the first screen.
- Headline font: Gilda Display 400. All capitals, thin and elegant, line height about 1.1. Unsure match.
- Body font: Barlow Semi Condensed, for paragraphs, buttons and labels.
- Spacing: 4, 8, 16, 24, 32, 56, 88, 136 px
- Corners: Cards square, buttons fully round
- Panels: No boxes. Space and thin lines separate the parts.
- Buttons: Filled with a soft gradient of the accent. The second button is an outline.
- Layout: A page floating over large flowing curves: capitals headline and button on the left, three detail notes tied by thin lines, the product huge on a marble stage at the right.
- Icons: Hairline bronze icons with a short line under each.
- Picture treatment: Studio light on black leather and polished bronze, metal flowers close to the camera.
- Phones: One column under 760 px: headline, main picture, text, button. The menu folds behind one button.
- Arabic: Right to left, everything mirrored. Headlines in El Messiri 600, text in IBM Plex Sans Arabic. No letter spacing.

### Where each colour goes
- #b98263: accent, for the main button and the one thing that matters
- #191818: main background (56% of the design)
- #48342a: large areas (28% of the design)
- #86553a: support (8% of the design)
- #c6ab97: support (4% of the design)
- #a2836d: support (4% of the design)
- #dad6d3: support (under 1% of the design)

### Fonts
- Gilda Display 400, for headlines. All capitals, thin and elegant, line height about 1.1. https://fonts.google.com/?query=Gilda%20Display
- Barlow Semi Condensed 400, for menu and body. Slightly narrow, line height about 1.35. Menu in capitals. https://fonts.google.com/?query=Barlow%20Semi%20Condensed
- Load them all with: <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Gilda+Display:wght@400&family=Barlow+Semi+Condensed:wght@400&family=El+Messiri:wght@600&family=IBM+Plex+Sans+Arabic:wght@400;600&display=swap">

### Keep it right
- One accent colour only, used rarely, in the places named above.
- Text needs a contrast of at least 4.5 to 1 against what is behind it.
- Buttons and fields are at least 44 px high, with a visible focus outline.
- Content is at most 1200 px wide, with 20 px of space at the sides on phones. Nothing scrolls sideways at 390 px.
- Small text never sits on top of large letters or a busy part of a picture.
- If I write in Arabic, build the whole page in Arabic, right to left, with the Arabic fonts above.
- Motion is short and soft, 200 to 600 ms, and stops when the visitor asks for reduced motion.

### Tokens and components
```css
:root {
  /* colours */
  --bg: #1b1a1a;
  --surface: #282625;
  --raised: #302e2d;
  --line: #6a4e3f;
  --text: #f1e2d8;
  --muted: #a09690;
  --accent: #b98263;
  --accent-2: #cba18a;
  --on-accent: #1b1a1a;
  --on-text: #1b1a1a;

  /* type */
  --font-head: "Gilda Display", serif;
  --font-body: "Barlow Semi Condensed", sans-serif;
  --text-display: clamp(42px, 8.4cqi, 72px);
  --text-h2: 40px;
  --text-h3: 23px;
  --text-body: 16px;
  --text-small: 14px;

  /* spacing */
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 16px;
  --space-4: 24px;
  --space-5: 32px;
  --space-6: 56px;
  --space-7: 88px;
  --space-8: 136px;

  /* corners */
  --radius-card: 0px;
  --radius-button: 999px;
  --radius-field: 24px;
}

.page { container-type: inline-size; background: var(--bg); color: var(--text); font: 400 var(--text-body)/1.55 var(--font-body); }
.display, .h2, .h3 { margin: 0; font-family: var(--font-head); font-weight: 400; letter-spacing: 0em; text-transform: uppercase; text-wrap: balance; }
.display { font-size: var(--text-display); line-height: 1.1; }
.h2 { font-size: var(--text-h2); line-height: 1.12; }
.h3 { font-size: var(--text-h3); line-height: 1.3; letter-spacing: 0em; }
.muted { color: var(--muted); }

.button {
  display: inline-flex; align-items: center; justify-content: center; min-height: 44px;
  padding: 0 var(--space-5); border: 1px solid transparent; border-radius: var(--radius-button);
  background: linear-gradient(100deg, var(--accent), var(--accent-2)); color: var(--on-accent); font: 600 15px/1 var(--font-body); cursor: pointer;
  transition: transform .2s ease-out, opacity .2s ease-out;
}
.button:hover { opacity: .88; }
.button:active { transform: scale(.98); }
.button.second { background: transparent; border-color: var(--line); color: var(--text); }
.button:focus-visible, .field:focus-visible { outline: 2px solid var(--text); outline-offset: 3px; }

.card {
  padding: var(--space-5); border: 0; border-radius: var(--radius-card);
  background: transparent; box-shadow: none;
  padding-inline: 0; border-radius: 0; border-top: 1px solid var(--line);
}
.field {
  width: 100%; min-height: 44px; box-sizing: border-box; padding: 0 var(--space-4);
  border: 1px solid var(--line); border-radius: var(--radius-field);
  background: var(--raised); color: var(--text); font: 400 16px/1 var(--font-body);
}
.field::placeholder { color: var(--muted); opacity: 1; }
.tag { display: inline-block; padding: 4px 12px; border: 1px solid var(--line); border-radius: var(--radius-button); font-size: var(--text-small); }

/* Arabic pages: <html lang="ar" dir="rtl"> */
[dir="rtl"] { --font-head: "El Messiri", "Gilda Display", serif; --font-body: "IBM Plex Sans Arabic", "Barlow Semi Condensed", sans-serif; }
[dir="rtl"] :is(.display, .h2, .h3) { font-weight: 600; letter-spacing: 0; line-height: 1.3; text-transform: none; }
```
