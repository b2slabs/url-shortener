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
- [x] Created hosted Postgres DB on Neon (project `url-shortner`, branch `production`). `DATABASE_URL` lives in `.env.local` (gitignored).
- [x] Installed Prisma, pinned to `7.10.1` (npm's `latest` tag pointed at an unstable `8.0.0-rc` platform-migration release — avoid upgrading without checking `npm view prisma dist-tags` first).
- [x] Wrote `prisma/schema.prisma` with `Link`/`Click` models (see above), including `Click.link` relation.
- [x] Ran `npx prisma migrate dev --name init` — tables live in Neon.
- [x] Implemented `src/app/api/links/route.ts` (`GET`/`POST`) and `src/app/api/links/[slug]/route.ts` (`GET`).
- [x] Implemented redirect handler `src/app/[slug]/route.ts` — looks up slug, records a `Click` (referrer/user-agent), redirects.
- [x] Built `/` (form + link list + copy button) and `/links/[slug]` (analytics detail) frontend pages, wired via `fetch`.
- [x] Manual end-to-end test passed: create via UI, visit short link, redirect works, click count/history updates.

## Next possible steps (not started)
- [ ] Clean up leftover test scripts (`scripts/test_query.py`, `scripts/test_data_api.py`) and stray test rows created during development.
- [ ] Decide on hosting (Vercel is the natural fit for Next.js — zero-config deploys, runs the API routes as serverless functions).
- [ ] Polish: styling, slug-collision retry logic, loading/error states on the frontend.
- [ ] Clean up `.env`/`.env.local` — only `DATABASE_URL` is actually read by the app; everything else (`AWS_*`, `NEON_*`, `DB_USER_DATABASE_URL`) is unused, auto-injected by Neon's CLI/console integration.

## Feature ideas (brainstormed, not started)
Small, same-stack:
- QR code generation per short link
- Custom slugs (user-chosen instead of random, with uniqueness check)
- Link expiration (`expiresAt` field, redirect handler checks it)
- Click analytics charts (aggregate clicks per day via Prisma `groupBy`)

Medium, new concepts:
- Authentication (scope links to a user — best single next step, finally uses JWT/session concepts discussed earlier)
- Rate limiting on `POST /api/links`
- Geolocation on clicks (IP → country/city via a free geolocation API)

Bigger, new territory:
- Real-time dashboard (WebSockets/SSE, live click count updates)
- Public API with API keys for programmatic link creation
- Browser extension that shortens the current tab via the existing API

Recommended next scope: custom slugs + link expiration together — both touch the schema, both small enough for one sitting.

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
- User runs all CLI/shell commands themselves (installs, migrations, deploys, curl tests) — assistant writes code files but does not execute commands on the user's behalf. See memory `feedback_user_runs_commands`.
- This machine is NixOS (flake + home-manager at `~/.dotfiles`). Global npm installs (`npm install -g`) fail — the Nix store is read-only. Project deps are local only.
- Prisma's engine binaries have no NixOS build; precompiled-engine downloads 404. Fixed via a project-level `flake.nix` + `.envrc` (direnv) that provides `nixpkgs.prisma-engines` and sets `PRISMA_*_BINARY` env vars. Run `direnv allow` once per clone; `direnv reload` after editing `flake.nix`.
- Neon's Data API (PostgREST-based, auto-generated REST over Postgres) was explored as an alternative to Prisma but abandoned: it requires a signed JWT even for "anonymous" requests, and Neon's Managed Better Auth has no documented raw-REST path to mint one without pulling in their JS SDK — not worth it for a no-auth learning project. The app uses direct Postgres connections (via Prisma) instead.
- Several real Neon credentials got pasted into chat/terminal output during debugging and were rotated (`neon roles reset-password`). If continuing this project, double check no stale `.env.local` values trace back to credentials shown in old chat transcripts.
- A `test` role (console-created, broad createrole/createdb privileges) and a `db_user` role exist in Neon alongside `neondb_owner` — leftover from direct-connection experiments. Neither is scoped down; don't expose either publicly without first creating a properly least-privileged role.
- Added `.env.example` (committed) listing only `DATABASE_URL`, confirmed via grep to be the only env var the app code actually reads. `.env`/`.env.local` still carry extra unused Neon-auto-injected vars (`AWS_*`, `NEON_BRANCH*`, `NEON_REALTIME_*`, `DATABASE_URL_UNPOOLED`, `DB_USER_DATABASE_URL`) — safe to delete, not yet done (see checklist above).
- **`.env` vs `.env.local` load differently**: the Next.js dev server (`npm run dev`) follows Next's own precedence (`.env.local` overrides `.env`). But `prisma7.config.ts` just does `import "dotenv/config"`, and plain `dotenv` only loads `.env` by default — it does **not** pick up `.env.local`. So the running app and the Prisma CLI (`migrate`, `generate`) are currently reading `DATABASE_URL` from two different files. They happen to hold the same value right now, but this is a latent split-brain risk if they're ever edited independently and not kept in sync.
- `package.json`'s `build` script was fixed to `"prisma generate && next build"` (was just `"next build"`) — needed because `src/generated/prisma` is gitignored and nothing else would regenerate it on a fresh checkout (e.g. a Vercel deploy). Committed in `c64ccfa1`.
- No hosting/deploy has actually happened yet — everything has only ever run via `npm run dev` on localhost. Vercel is the recommended target when that's done, but nothing is connected or configured.
- See "Feature ideas" section above for brainstormed next-step features; no implementation started on any of them.
