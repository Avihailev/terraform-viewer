# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev       # start dev server at http://localhost:3000
npm run build     # production build (also type-checks all pages)
npx tsc --noEmit  # type-check only
```

## Architecture

**Stack:** Next.js 16 (App Router) + TypeScript + Tailwind v4 + better-sqlite3 + AWS SDK v3

**Two entities:**
- `Environment` — has a name and an AWS profile name (from `~/.aws/config`). One-to-many with projects.
- `Project` — belongs to an environment, points at a Terraform state file via S3 bucket + key + optional region.

### Key paths

| Path | Purpose |
|------|---------|
| `src/lib/db.ts` | SQLite singleton. Opens `data/terraform-viewer.db`, runs `CREATE TABLE IF NOT EXISTS` migration, sets `PRAGMA foreign_keys = ON` and `journal_mode = WAL`. Import anywhere on the server side. |
| `src/lib/s3.ts` | `fetchStateFile(profile, bucket, key, region?)` — uses `fromIni({ profile })` from AWS SDK v3. `mapAwsError(err)` maps SDK errors to `{ error, hint }`. |
| `src/lib/terraform.ts` | `parseState(json)` — validates state version (3 or 4), flattens `resources[].instances[]` into `TerraformResource[]` rows. |
| `src/lib/cache.ts` | In-memory `Map<projectId, CacheEntry>` with 5-minute TTL and 50-entry cap. `invalidate(id)` is called by the refresh API route. |
| `src/lib/types.ts` | Shared TypeScript interfaces. |

### API routes (all under `src/app/api/`)

- `environments/` — list + create
- `environments/[envId]/` — get, update, delete (cascade to projects via SQLite FK)
- `environments/[envId]/projects/` — list + create
- `environments/[envId]/projects/[projectId]/` — get, update, delete
- `environments/[envId]/projects/[projectId]/resources/` — fetch state from S3, parse, cache, return
- `environments/[envId]/projects/[projectId]/refresh/` — invalidate cache entry
- `environments/[envId]/resources/` — aggregate resources across all projects (reuses cache)

### Pages (all under `src/app/environments/`)

- `/` — dashboard with env/project counts
- `/environments` — table with edit/delete actions (`DeleteButton.tsx` is a client component)
- `/environments/[envId]` — detail with two tabs via `EnvTabs.tsx` (Projects list + All Resources)
- `/environments/[envId]/projects/[projectId]` — resource table via `ProjectResources.tsx` (client-side fetch + `RefreshButton`)

### Styling

Tailwind v4 — no `tailwind.config.ts`. Theme customizations go in `src/app/globals.css` via `@theme`. Uses emerald palette (`bg-emerald-600`, `bg-emerald-900`, etc.) throughout. All pages use the sidebar layout from `src/app/layout.tsx`.

### Important constraints

- `next.config.ts` must keep `serverExternalPackages: ["better-sqlite3"]` — it's a native module and cannot be bundled by Turbopack.
- SQLite only enforces foreign keys when `PRAGMA foreign_keys = ON` is explicitly set per-connection. This is done in `db.ts`.
- AWS SSO profiles require `aws sso login --profile <name>` before the state fetch will succeed. The API surfaces this as an actionable hint in the error response.
