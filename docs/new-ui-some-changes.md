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

## 4. Landing intro: the lamp (`components/HeroEnter.tsx`, `components/HeroScene.tsx`)
The page starts dark. The moon and shooting star are gone; the lamp (now 1.8x bigger) is the only light.
1. A child silhouette walks in from the right edge (leg/arm swing, body bob).
2. It stops, winds up and kicks the lamp post; the post shakes.
3. The lamp flickers, then settles into a steady glow.
4. The light spreads out: a growing circle centred on the lamp lifts the darkness from the scene, reveals
   the headline and buttons, then the header, the sections below and the footer fade in.
- Works on phones: the scene is anchored to the right edge so the lamp stays in view, and sits under the
  text with a feathered top edge.
- Plays on a full page load; coming back to `/` inside the app does not replay it.
- Scroll is locked while it plays (about 9 s).
- `prefers-reduced-motion` (or no JS) shows the finished, lit scene instantly. On Windows, turning off
  "Animation effects" counts as reduced motion, so the intro will not play there.
- Mechanism: `html[data-intro="run"]` hides the page (rules in `globals.css`); the GSAP timeline runs
  and finishes by setting `data-intro="done"`. An inline script in `app/page.tsx` sets `run` before first paint.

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
