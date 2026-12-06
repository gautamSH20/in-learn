<div align="center">

# IN-LEARN

**Learn anything, from zero to expert.**
Tell IN-LEARN what you want to learn and it builds you a personal course from the live web, with real links, a self-check for every topic, and a PDF or Word copy to keep.

[![Live site](https://img.shields.io/badge/Try%20it-in--learn.onrender.com-7b6cf0?style=for-the-badge&logo=render&logoColor=white)](https://in-learn.onrender.com/)

![Next.js](https://img.shields.io/badge/Next.js_16-000000?style=flat-square&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React_19-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Zod](https://img.shields.io/badge/Zod-3E67B1?style=flat-square&logo=zod&logoColor=white)
![Google Gemini](https://img.shields.io/badge/Google_Gemini-8E75B2?style=flat-square&logo=googlegemini&logoColor=white)
![Tavily](https://img.shields.io/badge/Tavily_Search-0F172A?style=flat-square)
![Upstash](https://img.shields.io/badge/Upstash_Redis-00E9A3?style=flat-square&logo=upstash&logoColor=black)
![Vitest](https://img.shields.io/badge/Vitest-6E9F18?style=flat-square&logo=vitest&logoColor=white)
![Render](https://img.shields.io/badge/Deployed_on_Render-46E3B7?style=flat-square&logo=render&logoColor=black)

</div>

---

## Try the site

**https://in-learn.onrender.com/**

The site runs on Render's free plan, so if nobody has visited for about 15 minutes it goes to sleep. The first visit after a pause can take around a minute to wake up. It also runs on free AI quotas, so only a handful of courses can be built per day. If you see a "quota used up" message, please try again later.

## Why IN-LEARN exists

Most learning material is either too basic, too advanced, or already out of date. Searching for a good path through a new subject (a new technology, economics, biology, anything) takes hours before you even start.

IN-LEARN does that part for you:

- It checks **where you are** with a short quiz, so a beginner is not given expert material and an expert does not repeat the basics.
- It builds the course **from the live web at the moment you ask**, so brand new subjects are covered while they are still new.
- It tells you **what to learn, in what order, and why**, and gives you a **self-check task** for every topic so you can prove to yourself that you got it.
- Every part ends with a **capstone** (a project, case study, experiment or essay) so you finish with something you made.

## Features

- Works for any subject. Harmful requests are politely refused.
- Three stages: **Zero to One**, **One to Ten**, **Ten to Hundred**. You start at your level and continue to the end.
- Fits your time: you give hours per week and number of weeks.
- Placement quiz of 6 questions, and you can override the result.
- The course streams in module by module, so you can start reading while the rest is written.
- Every module has: why it is here, steps to work through it, topics, practice, a self-check with a way to confirm it, and resource links.
- Resource links are real. The AI never writes URLs; it only picks from web search results.
- Download as **PDF** or **Word (editable)** once the whole course is ready.
- No login and no database. Your latest course is kept only in your own browser.

## How it works

```
Landing page → Quiz → Level (0, 1 or 10) → Course (streamed) → PDF / Word
```

1. **Intake** (`/`): topic, goal, hours per week, weeks.
2. **Quiz** (`/quiz`): the server asks Gemini for 6 questions (2 basic, 2 intermediate, 2 advanced). The browser scores them and places you at level 0, 1 or 10.
3. **Course** (`/course`): the server searches the web with Tavily, asks Gemini for an outline, then writes each part in detail. Results are sent to the browser as a stream of JSON lines, so modules appear as they are finished.
4. **Safety nets**: every AI answer is validated with Zod and retried once if broken. If a part fails, the rest still arrives and you can click "Retry the rest".
5. **Download**: PDF and Word files are built on the server from the finished course.

## Tech stack

| Area | Technology |
| --- | --- |
| Framework | Next.js 16 (App Router), React 19, TypeScript |
| Styling | Tailwind CSS 4 and custom CSS |
| AI | Google Gemini (free tier) with an automatic fallback chain of models |
| Web search | Tavily |
| Validation | Zod |
| Rate limiting | Upstash Redis (optional) |
| Files | `@react-pdf/renderer` (PDF), `docx` (Word) |
| Tests | Vitest |
| Hosting | Render (free plan) |

## Project structure

```
app/
  page.tsx            Landing page and intake form
  quiz/, course/      Quiz and course pages
  api/quiz            Generates the placement quiz
  api/course          Streams the course (NDJSON)
  api/pdf, api/docx   Build the downloadable files
components/           IntakeForm, QuizView, CourseView, HeroScene, StarParallax
lib/
  schema.ts           Zod schemas and shared types
  prompts.ts          Prompts sent to the model
  ai/                 Model wrapper: fallback chain, quota handling, validate and retry
  search.ts           Tavily web search
  validate.ts         Turns source numbers into real URLs
  ratelimit.ts        Daily limits (Upstash)
  storage.ts          Browser localStorage helpers
  pdf/, docx/         Document builders
tests/                Unit tests
render.yaml           Render deploy blueprint
```

## Getting started

You need Node.js 20.9 or newer.

```bash
git clone https://github.com/gautamSH20/in-learn.git
cd in-learn
npm install
cp .env.example .env.local     # on Windows PowerShell: copy .env.example .env.local
```

Open `.env.local` and add your keys (both have free tiers):

| Variable | Where to get it | Required |
| --- | --- | --- |
| `GEMINI_API_KEY` | https://aistudio.google.com/apikey | Yes |
| `TAVILY_API_KEY` | https://tavily.com | Yes |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | https://upstash.com | No (rate limiting stays off without them) |

Then start it:

```bash
npm run dev
```

Open http://localhost:3000.

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Build for production |
| `npm start` | Run the production build |
| `npm test` | Run the unit tests |
| `npm run lint` | Check code style |

## Deploy to Render (free)

1. Push the repo to GitHub.
2. On https://render.com choose **New + > Blueprint** (it reads `render.yaml`) or **New + > Web Service** and set Build `npm install && npm run build`, Start `npm start`, plan **Free**.
3. Add `GEMINI_API_KEY` and `TAVILY_API_KEY` as environment variables (and the Upstash ones if you use them).
4. Deploy. Later pushes to `master` redeploy automatically.

## Contributing

Contributions are welcome, from typo fixes to new features.

1. **Fork** the repository and clone your fork.
2. Create a branch with a clear name: `git checkout -b fix-quiz-validation`
3. Make your change. Keep it focused on one thing.
4. Check it before you push:
   ```bash
   npm run lint
   npm test
   npm run build
   ```
5. Commit with a short message that says what changed, and push your branch.
6. Open a **pull request** against `master`. Say what you changed and why, and add screenshots for visual changes.

Please do not commit secrets. `.env.local` is ignored by git; only `.env.example` is tracked.

**Good first ideas:** more tests, accessibility improvements, saving progress per module, a better mobile layout, support for another AI provider (see `lib/ai/index.ts`; add a provider and switch it in one place).

**Found a bug?** Open an issue with the steps to reproduce, what you expected, and what happened.

## Known limits

- Free AI quotas (a few requests per minute, roughly 20 per day per model) cap how many courses can be built each day.
- Courses are generated by AI from web search results. Check important facts against the linked sources.
- The course lives in your browser only. Clearing site data removes it, so download a copy to keep it.
