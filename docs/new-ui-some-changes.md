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

## 8. The boy visits checkpoints as you scroll (switched off for now)
Not mounted in `app/page.tsx` at the moment; the component is kept. To bring it back, add `<ScrollBoy />` again.
`components/ScrollBoy.tsx` (mounted in `app/page.tsx`). His size is unchanged (1.1 desktop, 0.8 mobile).
- On the first scroll he hops off the street (crouch, spring with the lantern raised, squash on landing).
- **Checkpoint 1, "How it works":** he floats to the left of the section, turns to face it, and stays while it is on screen.
- **Checkpoint 2, "What you finish with":** he glides there and hangs around, strolling slowly along the lower screen.
- **Checkpoint 3, "Start here":** he walks to the form card, sits on its top edge with his legs swinging, and stays on the card.
- Checkpoints are measured from the real sections (`#how`, `#finish`, `#start .glass`), so they hold at any size.
  Scroll back up and he retraces the path; at the top the original boy takes over again.
- The walk cycle is driven by distance walked, so his legs stop when he does. The seated pose blends in smoothly.
- `pointer-events: none`; ignores the OS reduced-motion setting, like the intro.
- Fixed while testing: GSAP measures `transformOrigin` on an SVG group from its bounding box, which shifted him
  sideways when he turned; the flip and squash use `svgOrigin: "0 0"` (his feet) instead.

## 9. Smooth scrolling (Lenis)
`components/SmoothScroll.tsx`, mounted on the home page. Lenis eases the wheel (`lerp: 0.1`) on top of native
scrolling, driven by `gsap.ticker` with `lagSmoothing(0)`, and `anchors: true` makes the in-page links glide.
It is paused during the intro, touch keeps native scrolling, and the form textarea has `data-lenis-prevent`.
Why: the boy is scroll-linked; a wheel moves the scroll in 100px steps, and an eased scroll keeps him continuous.
To remove it, delete the component and its line in `app/page.tsx`.

## 10. The door: "Continue to the level quiz" walks you through a door
A closed door stands beside the "Start here" form card (above it on phones). Files: `components/DoorScene.tsx`,
`components/DoorTransition.tsx`, `lib/door.ts`, wiring in `components/IntakeForm.tsx`, styles at the end of `globals.css`.
- Submit: the door swings open slowly (CSS 3D leaf, GSAP) and warm light spills out while the quiz is being written.
  If the answer is not back yet, the doorway holds and pulses.
- When the questions arrive, the doorway grows until its light fills the screen, the route changes to `/quiz`, and a
  page-wide light overlay (kept in the layout, so it survives the route change) fades away while the heading, topic
  line, question and each option rise in one after another (`html[data-door="in"] .q-rise`).
- If the request fails or the topic is refused, the door closes again and the error shows under the form.
- Scrolling is frozen while it plays (Lenis `stop`). A "Skip animation" button (or Esc) speeds the rest up; it cannot
  skip the wait for the questions. Going back does not replay it; the door is simply closed again.
- It ignores the OS reduced-motion setting, like the intro, and offers Skip instead.
- Tested in headless Chrome with `/api/quiz` stubbed (normal, slow and error cases) at 1440x900 and 390x844.
- Browser Back from the quiz: the door is shown open (as you left it) and swings shut after a short pause; the Skip button is hidden again.

## 11. Mobile and tap-target pass
Audited home, quiz and course in headless Chrome at 320, 360, 390, 412, 768, 1024 and 1440 wide: no horizontal overflow
anywhere. Fixed what the audit found:
- Tap targets under 44px: header logo and "How it works" link, and the compact hero buttons on phones, are now at least 44px tall.
- Quiz: a long question no longer runs over the card's top border (the legend is now a normal block inside the card).
- Course: the "Ready · tap to open" tag stacks under the module title on phones instead of squeezing into a sliver.
- Home hero at 320px wide: the paragraph is narrower so it stays clear of the lamp pole.
Known and left alone: on a 568px-tall phone the lamp base sits below the first screen (the hero is a minimum of 680px).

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
