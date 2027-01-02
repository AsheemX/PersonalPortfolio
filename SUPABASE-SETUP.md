# Supabase setup — Asheem Malek Portfolio CMS

The public portfolio stays on GitHub Pages. Supabase provides authentication,
the database and file storage. There is no PHP/server required.

This document covers the whole CMS: profile, projects, certificates, CV files,
education, experience, skills, blog articles and site settings, all in one
Supabase project.

---

## 1. Create the Supabase project

1. Create a project at <https://supabase.com/dashboard>.
2. Choose a strong database password and keep it private.
3. Open **Project Settings → API** and copy:
   - the **Project URL** (`https://<project-ref>.supabase.co`)
   - the **anon / publishable key** (the public client key — never the `service_role` key)
4. Open `assets/js/supabase/config.js` and replace the two placeholders:

```js
window.SUPABASE_CONFIG = {
  url: 'https://<your-project-ref>.supabase.co',
  anonKey: '<your-anon-or-publishable-key>'
};
```

The anon/publishable key is intended for browser use. It is only safe to publish
because **Row Level Security** and the Storage policies in `supabase-schema.sql`
restrict what it can do. Never put a `service_role` or secret key in this file or
in the repository.

---

## 2. Create the database

1. In Supabase, open **Authentication → Users** and add a user manually with your
   private email and a strong password. Confirm the email if asked.
2. Copy that user's **UUID** from the Users table.
3. Open **SQL Editor → New query** and run `supabase-schema.sql` in full.
4. Then run this statement, replacing the UUID:

```sql
insert into public.admin_users (user_id)
values ('PASTE-YOUR-AUTH-USER-UUID-HERE');
```

5. (Optional) run `supabase-seed.sql` to copy the real content currently in the
   static site into Supabase (profile, projects, education, experience, skills,
   certificates, articles and site settings). It is an **initialization aid**:
   rows that already exist are left untouched (fixed IDs / unique slugs), and
   the profile and site-settings statements only fill fields that are still
   empty. Do **not** re-run it after editing or deleting content — deleted rows
   would be inserted again.
6. In **Authentication → Settings**, disable public sign-ups if this project is
   only for your own administration. Do not create an admin account through a
   public registration form.

The schema is idempotent. Re-running it is safe; policy statements are dropped
and recreated.

### Applying the schema to an existing Supabase project

`create table if not exists` does not add new columns to tables that already
exist, so the schema ends with an `alter table ... add column if not exists`
section. Running the full file on an existing project therefore:

- adds the missing columns (profile photo originals and timestamps,
  experience/certificate date labels, resume timestamps and file metadata,
  bilingual site settings, project image timestamps) without dropping data;
- recreates the table RLS policies with the same names as the current ones;
- replaces the Storage setup: the five buckets become **private**, the old
  "Public read media" policy is removed, and published objects become readable
  through `public.is_public_storage_object(...)`.

The browser code uses signed URLs for Storage, so private buckets are expected.
After applying it, open the public site and the admin dashboard and confirm that
images, certificate files and CV downloads still appear. If any media disappears,
check the browser console for signed-URL errors before changing bucket policies
back to public — public buckets bypass object-level RLS.

The seed is only needed for a new, empty project. A project that already contains
projects or profile data should be managed through the dashboard instead.

---

## 3. Open the admin dashboard

1. Deploy the site (push to GitHub and enable **Settings → Pages** on the branch).
2. Open `https://<your-site>/admin/` — the admin page is not linked in the public
   navigation and is marked `noindex,nofollow`.
3. Sign in with the Auth email and password created above.
4. Manage your profile (name, titles, tagline, bios, contact links, photo) and
   your projects (titles, descriptions, technologies, category, links, status,
   cover image, additional images, publish state and ordering).

For a GitHub Pages project site the admin path is normally
`/<repository>/admin/`; use your actual published URL.

---

## 4. What the dashboard manages

- **Profile:** name, bilingual titles, taglines, short and detailed bios, location,
  email, phone, GitHub / LinkedIn / website links and the profile photo.
- **Projects:** bilingual title and descriptions, technologies, category, links,
  date, status, publish state, order, cover image and several extra images.
- **Certificates:** bilingual title, issuer, date, summary, verification link and
  an optional PDF or image file. Unpublished items stay hidden.
- **CV files:** one PDF per language (Arabic, English). Uploading a new file
  replaces the previous one for that language.
- **Education / Experience / Skills:** bilingual entries with publish state and
  order. Experience can be marked as current. Skills are grouped by category.
  No proficiency percentages are shown unless you enter them.
- **Blog:** articles with bilingual title, excerpt and body (one paragraph per
  line), tags, publication date, optional cover and SEO meta fields. Only
  published articles appear on the blog.
- **Site settings:** site title, default description and contact email.

The existing static content is kept as a fallback: if Supabase is not configured,
or a section has no published records, the original content still shows.

---

## 5. Images and file limits

- Image uploads are limited to **15 MB** and accept JPG / JPEG / PNG / WebP.
- The original file is uploaded and retained; the browser also creates an
  optimised WebP copy (profile max 1000 px, project images max 1600 px, quality
  0.9). The public site uses the optimised copy.
- WebP conversion is lossy. The original is preserved, but the optimised copy is
  not guaranteed to be mathematically identical.
- Certificates and CVs are stored as their original files (PDF).

---

## 6. Security checklist

- Keep the `service_role` key private; it must never appear in browser code or
  in Git.
- Use a unique, strong administrator password; enable MFA in Supabase if
  available.
- Disable public user registration.
- Keep RLS enabled on all tables and keep the supplied Storage policies.
- Only add your own Auth UUID to `admin_users`.
- `noindex` on the admin page is not authentication. Supabase Auth + RLS provide
  the real protection.
- Test as a visitor and as an administrator: a visitor must be able to read
  published content but never write; only `admin_users` can write.

---

## 7. Troubleshooting

| Symptom | Likely cause |
|---|---|
| Admin shows "Supabase is not configured yet." | `config.js` still has placeholders. |
| Login succeeds but "not a portfolio administrator" | The Auth UUID is missing from `admin_users`. |
| A public page still shows the old static content | No published records in that section yet, or `config.js` is not set — the fallback is intentional. |
| Upload fails | File over 15 MB, or the Storage bucket/policy is missing. Re-run `supabase-schema.sql`. |
| Changes do not appear | Hard-refresh the browser; the pages fetch from Supabase on load. |

---

## 8. Current scope, verification and next phases

All sections listed above are implemented. Contact messages intentionally remain
a `mailto:` link. See `README.md` for the full project overview.

Verification status at the time of writing:

- The schema and seed were parsed as PostgreSQL and checked for column
  consistency; they have **not** been executed against a live database.
- The connected live project was inspected read-only (health, table columns,
  RLS policies, buckets, and the existing profile/projects rows). No row,
  policy, bucket or Auth setting was changed.
- Live admin login, CRUD and file-upload flows still need a real browser test
  after the schema is applied, together with a visitor check that unpublished
  content and draft articles stay hidden.
