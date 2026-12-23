# Pulse — Personal Trend Analyser

Pulse answers one question: *what's actually working for me?* You log your Instagram posts
(format, caption, hashtags, posting time), come back after 24-48h to add likes, comments and
reach, and the Insights page turns that into patterns: best format, best time of day, best
hashtags, and whether longer captions, questions or emoji help.

**Live:** https://pulse-trend-analyser.vercel.app

No Instagram API and no scraping. Everything is data you already have.

**Stack:** Next.js (App Router), TypeScript, Redux Toolkit, PostgreSQL, Recharts, Jest and
React Testing Library.

## Run it locally

You need Node 22+ and a Postgres database. With Docker:

```bash
docker run --name pulse-db -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=trend_analyser -p 5432:5432 -d postgres:16
```

Then:

```bash
npm install
cp .env.example .env.local    # then set JWT_SECRET, e.g. from: openssl rand -base64 32
npm run db:setup              # creates the tables, safe to re-run
npm run dev                   # http://localhost:3000
```

| Command | What it does |
|---|---|
| `npm test` | Runs the Jest and React Testing Library tests |
| `npm run typecheck` | Checks types |
| `npm run lint` | Runs ESLint |
| `npm run build` | Builds for production |

## Structure

```
db/schema.sql         Tables
src/
├── proxy.ts          Sends signed-out visitors to /login
├── app/
│   ├── (auth)/       Login and signup pages
│   ├── (app)/        Dashboard and Insights, behind login
│   └── api/          REST endpoints
├── components/       UI, with tests next to each component
├── store/            Redux Toolkit store: auth, posts and insights slices
├── lib/              Database, session and insight calculations
└── test/             Test setup and helpers
```

## Design decisions

- **One Next.js app.** The Express API became route handlers, so there is one thing to deploy
  and the API and UI share the same TypeScript types.
- **Redux holds server data; components hold form input.** Posts live in an entity adapter, so
  updating one is a direct lookup. Saving results marks the insights slice as out of date, and
  the Insights page refetches the next time it is opened.
- **One store per page load, not a global one.** A shared store on the server could leak one
  user's data into another user's page.
- **The session is an httpOnly cookie, not localStorage.** Page scripts can't read it, and the
  server can check it before rendering.
- **Averages in SQL, caption analysis in TypeScript.** `GROUP BY` handles formats, times and
  hashtags. Emoji detection and caption length need string work, so they run in
  `lib/caption-insights.ts`, which is a plain function and easy to test.
- **Posting times have no timezone.** "6:30 pm" means 6:30 pm where you posted it, whatever
  timezone the server runs in.
- **Charts load late.** Recharts is the heaviest dependency, so it is split out of the main
  bundle and each chart is drawn only when it is near the screen.

## Deploy to Vercel

1. Import the repository in Vercel. It detects Next.js, so no build settings are needed.
2. Add a Postgres database (Neon works) and set `DATABASE_URL` and `JWT_SECRET`.
3. Run `db/schema.sql` once against that database, for example with `npm run db:setup`.
