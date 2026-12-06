# IN-LEARN

Tell IN-LEARN what you want to learn, what you want to be able to do, and how much time you have. It gives you a short placement quiz, then builds a full course from live web search, with real resource links. You can read it on the page and download it as a PDF or a Word file.

Built with Next.js (App Router), React, TypeScript, Tailwind, Google Gemini (free tier) and Tavily search (free tier).

## How it works

1. **Intake** (`/`): the learner enters a topic, a goal, hours per week and number of weeks.
2. **Quiz** (`/quiz`): the server asks Gemini for 6 questions (2 basic, 2 intermediate, 2 advanced). The browser scores them and places the learner at level 0, 1 or 10. The learner can override the level.
3. **Course** (`/course`): the server searches the web (Tavily) for each part, asks Gemini for an outline, then fills in each part with modules. Everything is streamed to the browser as it is ready, so modules appear one by one.
4. **Parts**: Zero to One, One to Ten, Ten to Hundred. A learner starts at their level and gets that part and every part after it. Every part ends with one capstone chosen by the AI to fit the subject.
5. **Each module** has: why it is here, how to work through it (steps), topics, practice, a self-check task with a way to confirm the answer, and resource links.
6. **Download**: the buttons unlock only once every module is written. PDF and Word files are generated on the server from the course JSON.

Resource URLs are never invented by the model. The model only picks a source number from the search results, and the server turns that number back into the real URL.

No login and no database. The latest course is kept in the browser's localStorage only.

## Project layout

| Path | What it does |
| --- | --- |
| `app/page.tsx` | Landing page and intake form |
| `app/quiz`, `app/course` | Quiz and course pages (thin wrappers around components) |
| `app/api/quiz` | Generates the placement quiz |
| `app/api/course` | Streams the course (NDJSON) |
| `app/api/pdf`, `app/api/docx` | Turn the course JSON into a PDF / Word file |
| `components/` | UI: `IntakeForm`, `QuizView`, `CourseView`, `HeroScene`, `StarParallax` |
| `lib/schema.ts` | Zod schemas and types shared by client and server |
| `lib/prompts.ts` | The prompts sent to the model |
| `lib/ai/` | Model wrapper: fallback chain, quota handling, JSON validation and retry |
| `lib/search.ts` | Tavily web search |
| `lib/validate.ts` | Maps source numbers to real URLs |
| `lib/ratelimit.ts` | Optional daily limits using Upstash Redis |
| `lib/storage.ts` | localStorage helpers |
| `lib/pdf`, `lib/docx` | PDF and Word document builders |
| `tests/` | Vitest unit tests |

## Run it locally

```bash
npm install
cp .env.example .env.local   # then fill in the keys
npm run dev                  # http://localhost:3000
```

Keys (all free tiers): `GEMINI_API_KEY` (https://aistudio.google.com/apikey) and `TAVILY_API_KEY` (https://tavily.com). The Upstash keys are optional; without them rate limiting is off.

Other commands: `npm test`, `npm run lint`, `npm run build`.

## Deploy free on Render

1. Push this repo to GitHub.
2. On https://render.com choose **New + > Web Service** and connect the repo.
3. Settings: Runtime **Node**, Build Command `npm install && npm run build`, Start Command `npm start`, Instance type **Free**.
4. Add environment variables: `GEMINI_API_KEY`, `TAVILY_API_KEY` (optional: `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`).
5. Deploy. The site is live at `https://<your-service>.onrender.com`.

On the free plan the service sleeps after about 15 minutes without visitors, so the first visit after a pause takes around a minute to wake up.

## Limits to know about

The Gemini free tier allows only a few requests per minute and roughly 20 per day per model, so only a handful of courses can be built per day. The app tries a chain of models and shows a clear message when all of them are used up.
