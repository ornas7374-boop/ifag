## BUILD RULES
- Plain HTML, CSS and ES modules unless the stack above says otherwise. Vendor every library and font into the project so it runs offline from any static server.
- Put all timing in one file as keyframe tables. Nothing about timing is hard-coded in the scenes.
- Read keyframes with a monotone cubic so values never overshoot between keys.
- Animate transform, opacity and shader uniforms only. No layout shift. Cap device pixel ratio at 1.75, and at 1.5 on phones.
- prefers-reduced-motion: no autoplay, no parallax, no zoom. Show every scene as a still with a plain fade, and keep all content reachable.
- Real buttons, links and labels, visible focus rings, 44 px touch targets, text contrast of at least 4.5:1.
- If I ask for Arabic: lang="ar", right to left, mirror the layout and the sideways motion, no letter spacing or all caps, split text by word and never by letter, and use IBM Plex Sans Arabic for text with a matching Arabic headline font.
- Do not add sections, gradients, badges, glass cards or copy that are not described here.

## CHECK BEFORE YOU SAY IT IS DONE
Run it in a real browser at 1440x900, 1300x560, 834x1112 and 390x844. Take a screenshot at every row of the motion table, compare each one with its description, list the differences and fix them. Do at least three rounds. Click every button, complete every form, and finish with zero console errors.
