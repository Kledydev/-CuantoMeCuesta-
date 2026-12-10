# ¿CuántoMeCuesta?

Marketplace where clients post the service they need and professionals send quotes.
Clients compare price, proposal and delivery time, then accept the best offer.

Built for **Builder Day Manta**.

## Stack

- Next.js 16 (App Router) + TypeScript
- Tailwind CSS v4
- Supabase (Postgres, Auth, Row Level Security)
- Zod for validation
- Bilingual UI (Spanish default / English)

## Features

- Email + password auth with persistent sessions and protected routes
- Role selection at sign-up (client / professional), role can never be escalated
- Clients: publish requests, track status, receive and compare quotes, accept one
- Professionals: browse open requests, send one quote per request, edit while pending
- Quote comparator highlighting best price and fastest delivery
- Row Level Security on every table, column-level grants and a `SECURITY DEFINER` accept flow
- ES / EN switch persisted in a cookie

## Project structure

```
src/app             routes (landing, auth, dashboard, explore, requests, quotes, profile)
src/components      UI primitives and app shell
src/features        auth / requests / quotes / profile / dashboard / landing
src/i18n            es.json, en.json, provider and formatters
src/lib             supabase clients, zod schemas, utils
src/types           shared domain types
supabase/migrations SQL migrations (schema, trigger, RLS, accept_quote)
```

## Local development

```bash
npm install
cp .env.example .env.local
# fill NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY
npm run dev
```

Apply the SQL files in `supabase/migrations/` in order (Supabase SQL Editor or `supabase db push`).

## Security notes

- `.env.local` is git-ignored. Only the anon key is used in the client.
- `profiles` exposes public columns only; `email` and `role` cannot be written by users.
- Clients can only accept quotes for their own requests through `accept_quote()`.
