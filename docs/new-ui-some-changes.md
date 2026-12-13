# new-ui-some-changes

Branch notes: quiz review, safer network calls, and a UI refresh.

## 1. Quiz review (`components/QuizView.tsx`)
- One question at a time, with a progress bar, Back / Next, and large tappable answer cards.
- Results screen: animated score ("4 of 6 correct"), a Correct / Not quite tag per question, the
  **right answer in green**, and the learner's wrong pick in red.
- Answers lock once the level is shown; "Change my answers" restarts from question 1.
- "Build my course" is guarded against double clicks.

## 2. Calls and debouncing
Nothing fires on keystrokes, so classic input debouncing is not needed. The real risks were double
submits, orphaned requests and write storms:

| Change | File |
|---|---|
| Synchronous in-flight `ref` guard on quiz submit (a fast double-click can't send two requests) | `IntakeForm.tsx` |
| `AbortController` + 60 s timeout on `/api/quiz`; silent abort on unmount | `IntakeForm.tsx` |
| Course stream aborted when the learner leaves, so the server stops spending AI calls | `CourseView.tsx` |
| In-flight guard on `run()` so "Retry the rest" can't start a second stream | `CourseView.tsx` |
| **Debounced (400 ms)** localStorage save of the course, flushed on unmount | `CourseView.tsx` |
| A malformed stream line is skipped instead of killing the whole stream | `CourseView.tsx` |

## 3. UI refresh
- **Palette:** moved off violet to deep navy + teal (`globals.css`, `HeroScene.tsx`, `icon.svg`).
- **Motion (Emil Kowalski rules):** buttons press to `scale(0.97)`; cards lift 2px on hover; custom
  `cubic-bezier(0.23, 1, 0.32, 1)` ease-out; only `transform` and color are transitioned;
  hover effects gated behind `(hover: hover) and (pointer: fine)`; transitions off under
  `prefers-reduced-motion`.
- **GSAP:** `components/HeroEnter.tsx` plays the hero entrance once (staggered rise, `power3.out`)
  and loops the shooting star on a slow repeat. Uses `gsap.matchMedia()`, so reduced-motion users
  get none of it, and reverts on unmount.
- **Course page:** a step tracker (Search → Outline → Write) replaces the plain loading text;
  modules are collapsible (`<details>`, first one open) with a status label; capstone checklist
  ticks are now saved in localStorage (`inlearn:checks`) and cleared when a new journey starts.

## 4. Landing intro: the alley (`components/HeroEnter.tsx`, `HeroScene.tsx`, `globals.css`)
Reworked from the first "lamp on a hill" version. The hero is now a dark brick alley.
1. **Black.** The lamp post (just right of centre) sputters smoothly and stays dark.
2. **The boy** walks in from the right corner holding a lit lantern; the lantern lights the wall around him.
3. He stops, **looks up at the lamp**, looks at the post, and **kicks it**; the post shakes.
4. The lamp flickers (smooth sine ramps, no hard strobe), then **slowly glows**. Its light grows across the wall
   and lights the **3D block headline**; then the header, sections below and footer fade in.
- **Alley:** brick wall and wet floor are CSS (`.alley-wall`, `.alley-floor`). `.intro-dark` is a black layer with two
  radial-mask holes (lamp + lantern, combined with `mask-composite: intersect`); HeroEnter animates the holes.
- **3D block letters** (`.block3d`): stacked `text-shadow` extrusion (down-left, away from the lamp), a long soft cast
  shadow, a floor reflection (`-webkit-box-reflect`, Chromium/Safari only) and a slight perspective turn. Brightness and
  extrusion length grow with the light.
- **Mobile:** the illustration is a fixed-height strip centred on the lamp; the headline sits above it on the wall.
- **Reduced motion:** the intro **ignores the OS "reduce animations" setting on purpose** (many Windows machines
  report it on, which hid the intro). A **Skip intro** button is shown while it plays. No JS shows the finished scene.
- Plays on a full page load only; coming back to `/` inside the app does not replay it. Scroll is locked while it plays
  (about 17 s; Skip ends it at once).
- Mechanism: `html[data-intro="run"]` hides the page; an inline script in `app/page.tsx` sets it before first paint;
  the GSAP timeline ends by setting `data-intro="done"`.
- Dev note: if styles look stale after big CSS edits, restart `npm run dev` (Turbopack served an old stylesheet once).

## 5. Alignment fixes and design direction (taste pass)
**Design style: night-alley noir.** Near-black warm neutrals; the lamp's amber (`--lamp`) is the key light
(eyebrows, glow); teal is the rim light (buttons, focus, 3D letter edges). No violet anywhere.

Fixes from review:
- **Headline misaligned:** the perspective tilt and 14px extrusion pushed the 3D letters past the content edge. Tilt removed,
  extrusion depth reduced; face now aligns with the eyebrow, paragraph and header on one left edge.
- **Headline collided with the lamp / buttons cut off at the floor:** font size is now `clamp(2.8rem, 7vw, 6.8rem)` so it
  stays left of the lamp at every width; the text block has bottom padding equal to the floor height, so the hero grows
  with its content and nothing sits on the floor line.
- **Hero fills the first screen alone** (`min-h: 100svh`) with the main button inside it; no next section peeks in.
- **Header** now floats over the wall (hero slides under it, soft top gradient) instead of a flat navy band.
  Cause of a vanished header along the way: the unlayered `body > * { z-index: 1 }` beat Tailwind's `z-20`; moved into
  `@layer base`.
- **One story, not two:** removed the starfield and cursor parallax (`StarParallax` deleted), replaced the space planet +
  astronaut with a lit alley window (`WindowScene`), and made the page ground continuous with the hero's floor.
- **Copy per the taste rules** (headings name a thing, buttons are verb + object, one hard fact up top): eyebrow "AI course
  builder · any subject, any level"; paragraph states the 6-question quiz; "Learn more" -> "See how it works";
  "Experience the extraordinary" -> "From quiz to finished course"; "See more than a syllabus shows" -> "A capstone in every part".
- Warmer ink/muted colours (the old blue-grey read periwinkle).

## 6. Street under the buttons, mobile scene, walk fix
- **Street raised:** the ground now starts just below the "Build my course" / "See how it works" buttons (the wall is the
  text block's own background; the floor fills the rest). The lamp moved right (x 560 -> 650 in the drawing) so the raised
  pole clears the headline.
- **Mobile (<640px):** smaller scene (`--sh: 340px`), buttons stacked, paragraph narrowed to 14rem, so the pole and boy sit
  to the right of the text and never cross it.
- **Walk fix:** the boy kept stepping after he slowed. The leg swing is now driven by distance walked (not time) over a whole
  number of strides, so his legs are together exactly when he reaches the pole. Verified in Chrome by sampling his position
  and leg angle every 80 ms: legs = 0 deg at the same moment x stops, desktop and phone.
- The intro's "hide the page" script moved from the page into the root layout `<head>` (home page only), which removes React's
  "script tag while rendering" dev warning.

## 7. Mobile: whole scene on the first screen
The hero text was tall enough on phones to push the street, pole and boy below the fold. Mobile spacing is now compact
(tighter top/bottom padding, `mb-12` under the headline, 14px paragraph in a 14.5rem column, small stacked buttons via
`.hero-actions`). Measured in Chrome at 360x640, 390x667, 390x844, 412x915, 640x900 and 734x885: the lamp's top and bottom
are inside the viewport and the paragraph stays clear of the pole. The boy walks in from the right and stops at the pole on
screen at those sizes.

## 8. The boy walks down the page as you scroll
New `components/ScrollBoy.tsx`, mounted in `app/page.tsx`.
- On the first scroll he hops off the street (crouch, spring with the lantern raised, squash on landing) and
  becomes a small fixed figure that follows the scroll.
- Scroll and he walks; stop and he eases to a standing pose and looks about; scroll up and he walks back,
  turning to face the way he goes. The walk cycle is driven by distance walked, so his legs stop when he does.
- His route changes down the page: a zigzag across the feature cards, an S-wave through the capstone section,
  three hops side to side, then he rests in the right gutter beside the form (`ROUTE` in the file).
- Back at the top he lands exactly on the street spot and the original boy takes over again.
- Click-through: the figure has `pointer-events: none`. He ignores the OS reduced-motion setting, like the intro.
- Checked in headless Chrome at 1440x900 and 390x844.

## Not done (suggested next)
- Rate limiting is still check-then-count (`lib/ratelimit.ts`) and trusts `x-forwarded-for`;
  switch to the already-installed `@upstash/ratelimit`.
- One retry with backoff for the Tavily search calls.
- Quiz explanations ("why this is right") need a new field in the quiz schema and prompt.
- Real icons for the feature cards (they are still text labels).

## Run it
```
npm install
npm run dev   # http://localhost:3000
npm test
```
