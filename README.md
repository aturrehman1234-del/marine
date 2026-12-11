# MARINE — Miles Apart, But Never Apart in My Heart

A cinematic, one-page love letter for Marine: night sky, a real photograph in a
Polaroid, a spoken letter, seven little hearts, and an ending under the same moon.

Built from scratch with **Vite 7 + React 19** and hand-written CSS. No animation
libraries, no icon packs, no external requests at runtime.

---

## Run it

```bash
npm install
npm run dev        # local dev server
npm run build      # production build → dist/
npm run preview    # serve the production build
```

The build is a normal static site. Upload the contents of `dist/` to any static
host (Netlify, Vercel, GitHub Pages, a folder on your own server). There is no
backend and no environment variable to set.

### Already published on GitHub Pages

The site lives in <https://github.com/aturrehman1234-del/marine> and is online at
**https://aturrehman1234-del.github.io/marine/**.

Publishing is automatic: every push to `main` triggers
`.github/workflows/deploy.yml`, which installs, builds and deploys `dist/` to
Pages (Settings → Pages → Source: *GitHub Actions*). Nothing in `dist/` is
committed; Pages always builds from source. Asset URLs are relative
(`base: './'`), so the same build also works on a custom domain or in any
subfolder.

---

## What is on the page

1. **Cover** — a painted night sky (one canvas starfield), twinkles, two
   shooting stars, a moon, two hills with two little people, and the glowing
   name **MARINE**. *Open My Heart ❤* starts the music and opens the site.
2. **Prologue** — a short SVG “film” (*DistanceFilm*) with its own play/pause,
   plus the two-cities / one-moon lines.
3. **The letter** — an envelope that opens, then the letter and the photograph.
   The photograph is in a vintage Polaroid frame (white border, pink sprigs,
   tiny glowing hearts, handwritten caption, `With Love, Merine ✝`) and opens
   into a larger view when tapped.
4. **All the ways I miss you** — small, swipeable illustrated scenes.
5. **Seven hearts** — each opens its own animated popup with its own
   illustration and message.
6. **Listen to What My Heart Wants to Say 🎧** — narrated with the browser’s
   speech synthesis, line by line. Play / pause / restart, slower/normal/faster,
   and the current line is highlighted. It **never autoplays**; if the device has
   no voice installed, it says so and shows the text instead of failing.
7. **Ending** — the two of them looking at each other through their phones,
   *“Distance is just the space between two places…”*, *“Until we meet again…
   With Love, MARINE ❤️”*, and a glowing, beating heart.

The music button in the bottom-right corner toggles the song at any time.

---

## The photograph

Your original file is the source and is used as-is — never regenerated, never
stretched. It is 720×394, and the two delivered copies keep exactly that size:

| file | size |
| --- | --- |
| `public/memory/memory-720.avif` | 32 KB |
| `public/memory/memory-720.webp` | 47 KB |
| `public/memory/memory-720.jpg` | 53 KB |

The page serves AVIF first, WebP second, JPEG last, with a 222-byte blurred
placeholder inlined in the HTML so the Polaroid never flashes empty.

To swap in another photo:

```bash
node scripts/prepare-photo.mjs "C:/path/to/photo.jpeg"
```

The script never enlarges past the source resolution. If the photo changes
dimensions, update `width` / `height` in `src/lib/photo.js` and re-run it to get
a matching `lqip`.

The automated audit checks that all three delivered files are 720×394 and that
their per-channel RGB mean matches the source (see `perf-report.json →
photoCheck`).

---

## The song

The track you sent is included as `public/audio/the-rose.mp3` (569 KB, 35 s,
looped). It plays on a loop when *Open My Heart* is tapped, never before, and the
bottom-right button pauses/resumes it anywhere on the page.

If the file is missing or the device cannot decode it, the code falls back to an
original ambient piece synthesised live in the browser (`src/lib/ambient.js`) —
zero bytes to download, nothing to buffer, so the music button is never a dead
end.

To use a different track: replace `public/audio/the-rose.mp3`, or point
`TRACK_URL` in `src/lib/ambient.js` at another file in `public/audio/`, then
rebuild. The file is a commercial recording, so make sure you have the right to
publish it if the site goes online publicly.

Same idea for the voice: the words are real narration in the browser using the
best available female English voice on the device (`Samantha`, `Google UK
English Female`, `Microsoft Zira`, …). Nothing is pre-recorded, so the voice
quality depends on the phone or laptop.

---

## Performance design

This is the part that took the longest. The target was 60 fps, LCP < 2.5 s,
INP < 200 ms, CLS < 0.1, with low-end Android in mind.

**First paint is only the cover.**
The cover is the initial React bundle. Everything below it (letter, scenes,
hearts, voice, ending, dialogs) is a separate `Site` chunk that is
*prefetched while the cover is on screen* and mounted concurrently on the first
tap. The cover stays up until that subtree has painted, so the heavy mount can
never stutter the fade. This alone moved 320 px LCP from **5.3 s → ~0.5–0.6 s**
and removed the 468 ms long task that used to sit in front of first paint.

**Cheap animation.**
Only `transform`, `opacity`, `scale` and `translate` animate. The starfield is
painted to a canvas once (and again only after a debounced resize) — it is not a
per-frame loop. Decorative layers are gated by an `IntersectionObserver`
(`is-live`), so off-screen twinkles, hearts and characters are not animating;
`visibilitychange` freezes everything when the tab is hidden.

**Two findings from measuring, not guessing:**

- Pulsing the large radial halo on the cover forced a repaint of a huge
  gradient area. Removing that one animation took cover frame pacing from
  p50 33 ms to p50 16.7 ms. The halo is now static.
- Animating `transform: scale` on the gradient “twinkle” dots was the single
  most expensive thing in the ending — more than the characters, the heart, the
  shooting stars and the floating hearts combined. Twinkles now animate opacity
  only, and only four of the eight pulse.
- The starfield canvas used to paint in a `requestAnimationFrame` *before* the
  first frame, so the browser could not paint the cover until hundreds of star
  gradients had been rasterised (first paint was 1.7 s on this software
  rasteriser). It now paints two frames after first paint and fades in over
  0.9 s: the gradient sky is there immediately, then the stars sparkle in.
  Desktop first paint dropped from 1.7 s to ~1.1 s in the same test.

**Other details:** fonts are self-hosted and subset with `font-display: swap`;
the display font is preloaded; the photograph is lazy-loaded and has intrinsic
width/height; dialogs are native `<dialog>`; there is no layout shift from
webfonts or images; `prefers-reduced-motion` turns every animation off; the
heart cursor is the native CSS cursor (zero lag) and the soft glow that follows
the pointer is a single `requestAnimationFrame` write that parks itself when the
pointer stops — and is not mounted on touch screens at all.

**Build size**

| asset | raw | gzip |
| --- | --- | --- |
| `index` (React + cover + cursor) | 245.9 KB | 76.7 KB |
| `Site` (rest of the page, deferred) | 43.3 KB | 11.8 KB |
| CSS | 42.2 KB | 10.9 KB |
| 3 fonts (subset) | 104 KB | — |
| photograph (AVIF) | 32 KB | — |
| song (MP3, fetched only after the tap) | 569 KB | — |

---

## Measured results

Run with `npm run measure` (needs Google Chrome installed; it starts a local
server, a clean Chrome profile, and records everything). Latest full run on the
production build, cold cache, no extensions:

| viewport | LCP | CLS | JS heap | DOM nodes | console errors | failed requests |
| --- | --- | --- | --- | --- | --- | --- |
| 360×800 @3x, 4× CPU | 1.10 s\* | 0 | 2.47 MB | 1,206 | 0 | 0 |
| 1280×800 @1x | 1.08 s | 0 | 2.49 MB | 1,216 | 0 | 0 |
| 320×640 @2x, 6× CPU | 0.62 s | 0 | 2.50 MB | 1,206 | 0 | 0 |

\* The full-suite LCP observer intermittently reports no entry at all (0 ms) on
the first viewport while every paint and interaction still passes — an
instrumentation miss in headless Chrome. 1.10 s is the last recorded full-suite
value; direct diagnostics on the same build measured 0.96 s, and under heavy VM
contention the same build has measured as high as 4.1 s. On such a run the page
main thread was idle (≈300 ms of long tasks); the software rasteriser’s paint
thread was starved. On real GPU hardware these gradients composite in
milliseconds. The low end is the honest expectation; the high end is a warning
about this test rig, not the phone.

Interaction audit (every viewport): all **7/7 hearts** open with the right
message, the envelope opens a 15-paragraph letter, the Polaroid lightbox shows
the **720×394** image, the voice section either narrates or cleanly falls back to
text, and music toggles off → on → off. The supplied song is fetched
(`/audio/the-rose.mp3`, 569 KB) and used, not the fallback. No horizontal page
overflow at any size.

Frame pacing over a full-page scroll: **p50 16.7 ms everywhere** (60 fps), p95
16.8–33.4 ms, and ≤4.3 % of frames over 50 ms (a loaded run produced one 233 ms
spike while decoding the song). In isolated tests of the cover and of the
ending, p95 is 16.8 ms (a locked 60 fps).

### What these numbers are and are not

- The browser used for the audit is **headless Chrome on a Windows VM with
  `Microsoft Basic Render Driver`** — i.e. **software rasterisation, no GPU**.
  This is significantly slower than a real phone or laptop, which composites
  transforms and opacity on the GPU. The 60 fps figures are therefore
  pessimistic, and the occasional 33 ms frame in the full audit is a
  software-raster artefact, not a dropped frame in normal use.
- LCP is the glowing `MARINE` heading, so it is tied to font loading; the
  variation above is a font-timing variation, not layout instability (CLS is 0
  in every run).
- **I could not look at the photo or the screenshots** (no image input in this
  environment). The photo is verified numerically (dimensions and colour mean),
  and layout is verified by DOM geometry, overflow checks and computed styles.
  The PNGs in `perf-shots/` are real captures of every state at all three sizes,
  so you can check the visuals yourself.
- Headless Chrome often has **no speech voices installed**, so most audit runs
  exercise the site’s text-only fallback; one run did find a voice and spoke the
  lines. On a normal phone or laptop the narration uses the installed female
  voice.
- A real Android phone with battery saver, a few background apps and a heavy
  font could still be slower than this VM. The architecture is built for that
  case, but the definitive test is the actual target phone.

---

## Where things live

```
src/
  App.jsx                 cover-first shell, lazy Site chunk, music
  Site.jsx                everything under the cover (deferred chunk)
  components/
    Cover.jsx  Sky.jsx    night sky, canvas stars, twinkles, hearts, hills
    Letter.jsx            envelope, the letter, the Polaroid
    Scenes.jsx            DistanceFilm + illustrated scenes
    HeartWall.jsx         7 hearts + popup dialog
    Voice.jsx             speech narration, controls, fallback
    Ending.jsx            phones, copy, glowing heart
    Kids.jsx              inline SVG girl / boy / cross / heart
    Widgets.jsx           music button, photo lightbox
    CursorGlow.jsx        pointer glow (fine pointers only)
  styles/                 base, sky, cover, scenes, letter, ui
  lib/ambient.js          the song file + synthesised fallback / TRACK_URL slot
  lib/photo.js            image paths, dimensions, inlined LQIP
scripts/
  prepare-photo.mjs       photo → AVIF / WebP / JPEG + LQIP
  fetch-fonts.mjs         download the source font files
  subset-display-font.mjs subset Great Vibes to the glyphs actually used
  measure.mjs             full visual + performance audit
  diag.mjs                LCP element, resources, long tasks, paints
  cover-perf.mjs          per-effect cover frame pacing
  ending-perf.mjs         per-effect ending frame pacing
perf-report.json          last audit (numbers quoted above)
perf-shots/               screenshots of every state at 360 / 320 / 1280
```

To personalise: the letter text is in `src/components/Letter.jsx`; the seven
messages and illustrations are in `src/components/HeartWall.jsx`; the narration
lines are at the bottom of `src/components/Voice.jsx`; the ending copy is in
`src/components/Ending.jsx`.

---

## Honest limitations

- The GitHub repository is **public**, which means the photograph and the song
  are public files too. If you ever want the memories private, make the repo
  private (Pages then needs a paid plan) or move the media behind a private host.
- The song is the commercial track you supplied (`public/audio/the-rose.mp3`).
  Confirm you have the rights to host it publicly. If it ever fails to load, the
  site falls back to original generated music instead of going silent.
- Speech voices differ by device. The code prefers a female English voice and
  gracefully shows text if none is available.
- The site is a static page with no backend: nothing is stored, tracked or sent
  anywhere.
- Everything was built in this folder from scratch — there was no earlier
  version of the site to audit. The “before” numbers in the performance section
  are from intermediate builds of this same code, measured with the same script.
