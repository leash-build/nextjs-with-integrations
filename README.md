# nextjs-with-integrations

> **Looking for the polished example?** See [**daypilot**](https://github.com/leash-build/daypilot) — a single-screen "your day, planned by Claude" app that demonstrates the Leash SDK + bound DB + AI integration end-to-end with screenshots and a curated README. This repo is the lower-level reference for wiring your own integrations.

Leash starter showing the integrations a real app uses end-to-end:

- **Gmail** integration call from a server-side API route (`src/app/api/issues/route.ts`)
- **Supabase** read + write from API routes (`src/app/api/notes/route.ts`), schema in `supabase/schema.sql`
- **Auth** via `useLeashAuth` on the client and `getLeashUser` on the server
- **`.env.example`** declaring the env keys Leash injects

> **Note on the example integration.** The `@leash/sdk` v0.3.x exposes typed
> clients for Gmail, Drive, and Calendar. This starter uses Gmail because it
> has the cleanest typed shape (`integrations.gmail.listMessages`). For
> integrations not yet first-class in the SDK, use the generic
> `integrations.integration('name').call(path, opts)` escape hatch or call
> `integrations.mcp(npmPackage, tool, args)` against an MCP server.

## Quickstart

```bash
gh repo clone leash-build/nextjs-with-integrations my-app
cd my-app
npm install
leash login
leash init --name my-app  # creates the app + .leash/config.json
# Visit https://leash.build/dashboard/apps/<id>/secrets to wire integrations
psql "$SUPABASE_URL" < supabase/schema.sql  # apply schema
leash dev  # run locally with secrets injected
```

## Project layout

| Path | Purpose |
|------|---------|
| `src/app/page.tsx` | Auth-gated home page that lists Gmail messages and Supabase notes |
| `src/app/api/issues/route.ts` | GET — fetches Gmail messages server-side via Leash SDK |
| `src/app/api/notes/route.ts` | GET/POST — reads/writes a `notes` table in Supabase |
| `supabase/schema.sql` | DDL for the `notes` table |
| `.env.example` | Declares **application** env keys (third-party API keys, integration tokens). Leash-managed vars like `SUPABASE_URL` are auto-injected and don't go here. |

## How the pieces connect

- The browser calls `LeashProvider` (in `src/app/providers.tsx`) which exposes
  `useLeashAuth()`. That hook reads the `leash-auth` cookie set by Leash.
- The page fetches `/api/issues` and `/api/notes` from the same origin. Those
  cookies travel with the request, so the API routes can call `getLeashUser(req)`
  to identify the caller.
- `getIntegrations(req)` forwards the same cookie to the Leash platform as a
  Bearer token. The platform resolves the user's provider tokens (e.g. their
  Gmail OAuth) and the SDK proxies the call.
- Supabase access uses the `SUPABASE_URL` / `SUPABASE_KEY` Leash injects when
  you provision a Supabase resource for the app.

## Deploy

```bash
leash deploy  # publishes to <your-app>.un.leash.build
```
