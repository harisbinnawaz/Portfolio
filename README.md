# Engineering Portfolio

Executive dark-mode portfolio built with Next.js 16, TypeScript, Tailwind CSS v4, and Framer Motion.

Build spec: [`Claude.md`](./Claude.md)

## Getting started

```bash
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Populate your content

Sign in at `/login` and open **Profile & links** to edit the introduction, education, section headings, résumé URL, social profiles and public contact email. Blank optional links are hidden. The contact link opens the visitor’s email app. Use the other admin sections for roles, projects, achievements, technical skills and branding.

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
2. For a new database run `supabase/migrations/001_initial_schema.sql`, then `supabase/migrations/002_portfolio_profile.sql` in the SQL Editor. For existing databases check applied versions first.
3. Create Storage buckets: `videos`, `thumbnails`, `certificates`, `branding` (public read).
4. Run `supabase/storage_policies.sql` after buckets exist.
5. Enable Email auth, disable public signups, create an admin user.
6. In Database → Replication, enable realtime for `site_settings` (optional, for live theme updates).
7. Complete the administrator and Projects setup below before signing in at `/login`.

## Projects and administrator access

Use an isolated Supabase test project for write tests. The public client uses the URL and anonymous or publishable key in ignored `.env.local`. Never put a privileged key in the frontend.

1. Review `supabase/preflight_projects.sql` with database-owner access. Confirm the expected baseline, policies, grants, Storage buckets, and legacy row count. Check for extra policies granting access to all buckets. Back up the database and confirm recovery before any approved production rollout.
2. Assign the boolean `portfolio_admin` in the authorised user's server-managed Auth app_metadata, preserving other metadata. User-editable metadata does not confer access. Refresh the session after changes. Confirm that the owner has the claim before migration. Existing authenticated users without this claim lose CMS write access across all sections.
3. Apply `supabase/migrations/003_projects.sql` once after 001, 002 and the baseline Storage setup. It preserves existing public video rows and paths, adds unique slugs and case studies, and creates the private project-media bucket. Previously public legacy files remain public until separately moved. Deploy the corresponding app only after testing. Do not roll back to an unfiltered legacy gallery with unpublished rows.
4. Run `supabase/tests/projects.sql` only on a disposable database. Test with anonymous, ordinary and administrator sessions. Verify direct URLs, Storage permissions, allowed file sizes, MP4 range playback, PDF downloads, and draft visibility on the target staging service.
5. In `/admin/mechanics`, enter a title. The editor suggests a slug. Set an explicit slug for titles that cannot produce an ASCII slug. Lower order numbers come first within each featured group. Keep published slugs stable to preserve links. Public detail pages use `/projects/[slug]`.
6. Review every file and link before publishing. Upload only redacted material. Public GitHub repository links are checked without credentials. Keep private URLs out of copy and attachments. External videos are links. Replacing, removing or abandoning an upload leaves a private object for later owner review. Check references before cleanup.

Run `npm run lint`, `npx tsc --noEmit` and `npm run build` before release. Production migrations, publication, pushes and deployment require separate owner approval.
