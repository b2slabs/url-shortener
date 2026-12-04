# Project notes — URL Shortener with Analytics

## Purpose
Learning project. Goal is to understand how a full-stack web app fits together: frontend, REST API, ORM, database — not just to get a working app, but to understand each layer well enough to build the next one from scratch.

User explicitly wants to be walked through each step and understand it, not have it done silently in the background.

## Stack decisions (and why)
- **Next.js (App Router) + TypeScript** — chosen over plain React+Express because it's the more common "default" stack in real codebases today (sometimes called the "T3-style" stack: Next.js + TypeScript + Prisma + Postgres). Frontend and backend live in one project.
- **REST API** (plain HTTP routes, `app/api/.../route.ts`) — chosen deliberately over tRPC, because REST is the universal/transferable convention (used anywhere you'd expose an API to outside consumers), even though tRPC would've meant less boilerplate for this single project.
- **Prisma** — ORM; translates between TypeScript code and SQL, generates types from the schema.
- **Postgres**, hosted via **Neon or Supabase free tier** — chosen over local Docker Postgres to avoid local setup overhead. Moving between local and hosted Postgres later is easy: same schema/migrations, only the `DATABASE_URL` env var changes.
- **Not MERN** — considered MongoDB/Express but relational (Postgres) fits this data model (links + clicks, clearly tabular) and matches current industry default better than MERN did a few years ago.

## App architecture (request flow)
```
Browser (React via Next.js)
   ↓
REST API route handlers (Next.js, app/api/.../route.ts)
   ↓
Prisma Client
   ↓
Postgres (hosted on Neon/Supabase)
```

Routing convention to remember: in `src/app/`, folder structure = URL structure. A `route.ts` file in a folder = an API endpoint at that path. A `page.tsx` file = a visitable page.

## Data model (planned, not yet created)
`prisma/schema.prisma`:
- `Link`: `id`, `slug` (unique short code), `url` (destination), `createdAt`, relation to `clicks`
- `Click`: `id`, `linkId` (FK → Link), `createdAt`, `referrer` (optional), `userAgent` (optional)

## REST endpoints (planned)
- `POST /api/links` — body `{ url }` → creates a `Link` with a generated slug, returns `{ slug, url, createdAt }`
- `GET /api/links` — list all links with click counts (for dashboard)
- `GET /api/links/[slug]` — single link + its click history (for analytics page)
- `GET /[slug]` (NOT under `/api`) — looks up `Link` by slug, records a `Click` (referrer/user-agent from request headers), redirects to destination URL. 404 if slug not found.

## Frontend pages (planned)
- `/` — form to submit a long URL; list of previously created links (slug, destination, click count, copy button)
- `/links/[slug]` — analytics detail: total clicks, table of recent clicks (timestamp, referrer)

## Progress so far
- [x] Scaffolded Next.js project with `create-next-app` (TypeScript, App Router, ESLint, no Tailwind, `src/` dir, `@/*` import alias). Git repo auto-initialized by the scaffold tool.
- [ ] Create hosted Postgres DB (Neon or Supabase) — **user action, blocking next step.** User needs to sign up, create a project, and provide the `DATABASE_URL` connection string.
- [ ] Install Prisma (`npm install prisma @prisma/client`, `npx prisma init`)
- [ ] Write `prisma/schema.prisma` with `Link`/`Click` models above
- [ ] Run `npx prisma migrate dev --name init`
- [ ] Implement `app/api/links/route.ts` and `app/api/links/[slug]/route.ts`
- [ ] Implement redirect handler `app/[slug]/route.ts`
- [ ] Build `/` and `/links/[slug]` frontend pages, wire to REST endpoints via `fetch`
- [ ] Manual end-to-end test (see Verification below)

## Verification plan
- `npm run dev`, open `http://localhost:3000`
- Submit a URL via the form; confirm it appears in the list
- Visit `http://localhost:3000/<slug>` directly; confirm it redirects correctly
- Reload `/` or visit `/links/<slug>`; confirm click count incremented, click row shows up
- `npx prisma studio` to inspect tables directly if needed

## Working notes / gotchas
- There is an unrelated empty folder at `/home/b2slabs/Documents/mern-app` (just a bare `git init`, no files) — leftover from earlier discussion, not part of this project. Don't reuse it.
- The original plan file for this build lives at `/home/b2slabs/.claude/plans/is-that-mern-or-declarative-waffle.md` on the user's machine (outside this repo) if fuller planning context/rationale is needed.
- User's mode of working: wants explanations of *why*, not just *what* — prefer walking through steps together over batch-executing them silently.
