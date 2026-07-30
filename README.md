# Pulse — Personal Trend Analyser

A PERN-stack app that answers one question: *what's actually working for me?*
You log your Instagram posts (format, caption, hashtags, posting time), come
back after 24-48h and log likes/comments/reach, and the Insights page
aggregates that into real patterns — best format, best time window, best
hashtags, whether questions or emoji move the needle.

No Instagram API calls, no scraping. Everything is data you already have.

---

## Why it's built this way

| Decision | Reasoning |
|---|---|
| **PostgreSQL, not MongoDB** | The whole point of this app is `GROUP BY` + `AVG()` — average engagement by format, by time window, by hashtag. That's relational, aggregation-heavy work Postgres does natively and cleanly. Mongo's aggregation pipeline would fight you here. |
| **JWT auth, no sessions** | Matches what you already built in CommitMsg — same pattern, reusable mental model, and it's the standard for a stateless REST API like this. |
| **Insights computed server-side** | The frontend should stay dumb — it renders whatever the API sends. All the `AVG`/`GROUP BY` logic lives in one route (`insights.js`) so it's testable and the client isn't recalculating stats on every render. |
| **Caption pattern analysis in JS, not SQL** | Format/time/hashtag stats are clean SQL aggregations. But emoji detection and caption-length bucketing need string/regex logic that's painful in raw SQL — so those specific pieces are computed in Node after a single query, then aggregated the same way. Small, deliberate exception, not a lack of consistency. |
| **Dark, warm-charcoal UI (not cream/terracotta)** | Built to feel like a lightweight analytics tool a creator would actually keep open, not a marketing landing page. Format types (reel/carousel/single) get consistent color-coding throughout — coral, indigo, teal — so the eye starts pattern-matching before you even read the numbers. |

---

## Project structure

```
instagram-trend-analyser/
├── backend/
│   ├── src/
│   │   ├── server.js          Express app entry
│   │   ├── db.js               Postgres pool
│   │   ├── schema.sql           Table definitions
│   │   ├── middleware/auth.js   JWT verification
│   │   └── routes/
│   │       ├── auth.js          signup / login
│   │       ├── posts.js         log posts, log results
│   │       └── insights.js      the aggregation logic
│   └── .env.example
└── frontend/
    └── src/
        ├── pages/                Login, Signup, Dashboard, Insights
        ├── components/           Navbar, PostForm, PostList, StatCard
        ├── api.js                Axios instance + JWT header injection
        └── index.css             Design tokens (colors, type, layout)
```

---

## Step-by-step: getting it running

### 1. Install Postgres (if you don't have it)

On most machines the easiest path is Docker — one command, no local install mess:

```bash
docker run --name trend-analyser-db -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=trend_analyser -p 5432:5432 -d postgres:16
```

If you'd rather install Postgres natively, that's fine too — just create a
database called `trend_analyser`.

### 2. Load the schema

```bash
psql postgresql://postgres:postgres@localhost:5432/trend_analyser -f backend/src/schema.sql
```

(If you don't have `psql` installed locally, you can run this same file
through any Postgres GUI client like TablePlus or pgAdmin instead.)

### 3. Set up the backend

```bash
cd backend
cp .env.example .env
```

Open `.env` and set `JWT_SECRET` to any long random string (this signs your
login tokens — don't leave it as the placeholder). If your Postgres setup
differs from the Docker command above, update `DATABASE_URL` too.

```bash
npm install
npm run dev
```

You should see `Server running on port 4000`. Sanity check it:

```bash
curl http://localhost:4000/api/health
```

### 4. Set up the frontend

In a new terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the URL it prints (usually `http://localhost:5173`). The Vite dev
server proxies `/api` requests to your backend on port 4000, so you don't
need to configure CORS URLs manually — it's already wired in
`vite.config.js`.

### 5. Use it

1. Sign up with a username/email/password.
2. On the Dashboard, log a post — pick the format, paste the caption,
   comma-separate your hashtags, set when it went live.
3. 24-48h later, come back and fill in likes/comments/reach on that post
   (the inline form only shows up until results are logged).
4. Once you've logged results on a handful of posts, check the **Insights**
   tab — it needs at least a few posts with results to show meaningful
   patterns.

---

## What to say about it in an interview

The interesting engineering decision isn't the CRUD — it's in
`insights.js`: three of the five insight types are pure SQL aggregation
(cheap, fast, scales fine even with thousands of posts), while caption-tone
analysis is deliberately done in application code because regex-heavy
string analysis doesn't belong in the database layer. That's a real
tradeoff you made, not a default — worth having ready as a talking point.

## Extending it later

The README-level next step, if you want to build on this: add a route that
takes the same aggregated JSON `insights.js` already returns and pipes it
through an LLM call (reusing your ShortCircuit gateway code) to generate a
plain-English weekly summary. The data layer is already shaped for it —
you'd just be adding a `/api/insights/summary` route that wraps the
existing query results in a prompt.
