# Engineering Portfolio

Executive dark-mode portfolio built with Next.js 16, TypeScript, Tailwind CSS v4, and Framer Motion.

Build spec: [`Claude.md`](./Claude.md)

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Populate your content

Sign in at `/login` and open **Profile & links** to edit the introduction, education, section headings, résumé URL, social profiles and public contact email. Blank optional links are hidden. The contact link opens the visitor’s email app. Use the other admin sections for roles, videos, achievements, technical skills and branding.

## Scripts

| Command         | Description              |
|-----------------|--------------------------|
| `npm run dev`   | Development server       |
| `npm run build` | Production build         |
| `npm run start` | Serve production build   |

## Design system

Custom tokens live in `tailwind.config.ts` (charcoal, luxury gold/ivory/warm) and `src/app/globals.css`.

## Supabase CMS setup

1. Create a [Supabase](https://supabase.com) project and copy URL + anon key into `.env.local` (see `.env.example`).
2. For a new database run `supabase/migrations/001_initial_schema.sql`, then `supabase/migrations/002_portfolio_profile.sql` in the SQL Editor. For an existing CMS database apply only the new 002 migration once.
3. Create Storage buckets: `videos`, `thumbnails`, `certificates`, `branding` (public read).
4. Run `supabase/storage_policies.sql` after buckets exist.
5. Enable Email auth, disable public signups, create an admin user.
6. In Database → Replication, enable realtime for `site_settings` (optional, for live theme updates).
7. Sign in at `/login`, manage content at `/admin`.
