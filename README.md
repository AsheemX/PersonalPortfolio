# Asheem Malek — Personal Portfolio

A static, bilingual (English / Arabic) personal portfolio for Asheem Malek,
Software Engineer & Programming Instructor. Pure HTML5, CSS3, and vanilla
JavaScript (ES6+) with no build step. An optional **Supabase CMS** (Database +
Auth + Storage) lets the owner manage content from an admin dashboard without
editing files or pushing a commit for each change; the static site keeps
working on its own when Supabase is not configured.

Live site: <https://asheemx.github.io/PersonalPortfolio/>
Admin dashboard: <https://asheemx.github.io/PersonalPortfolio/admin/>

## Status

All pages are built: Home, About, Education, Experience, Skills, Projects,
Certificates, Blog, Article and Contact. Light/dark theme and EN/AR language
switching (including RTL) persist via `localStorage`.

The public content is sourced from Asheem's real CV
(`assets/documents/Asheem-Malek-CV.pdf`, two pages, Arabic): real contact
details, education (GPA 91.37%, Excellent with Honours), the five CV-listed
teaching/training roles, the CV skill set, five projects (including the
malicious-URL-detection stats: 38,800 URLs and 97%+ initial accuracy) and the
five CV-listed certificates/diplomas. Static fallbacks and the translation
dictionary are kept in sync, so the site renders real content even without
JavaScript translations or Supabase.

The Supabase CMS (admin dashboard, `supabase-schema.sql`, `supabase-seed.sql`)
is implemented. The live Supabase project was inspected **read-only**; the
schema and seed have **not** been applied to it yet, and no live CRUD or upload
was performed. See **Verification status** below.

## Folder structure

```
PersonalPortfolio/
├── index.html / about.html / education.html / experience.html
├── skills.html / projects.html / certificates.html
├── blog.html / article.html          ← article.html reads ?id= from the URL
├── contact.html
├── admin/                            ← CMS dashboard (index.html, admin.js, admin.css)
├── assets/
│   ├── css/ (themes.css, style.css, responsive.css)
│   ├── js/  (theme.js, translations.js, main.js, blog.js, article.js, contact.js)
│   ├── js/supabase/                  ← config, client, public readers, media, auth
│   ├── images/profile-photo.jpg
│   ├── icons/                        ← empty, add any extra icon assets here
│   └── documents/                    ← Asheem-Malek-CV.pdf (real Arabic CV)
├── data/ (projects.json, articles.json)  ← static fallbacks
├── supabase-schema.sql               ← tables, RLS, Storage buckets and policies
├── supabase-seed.sql                 ← initialization data from the current site
├── SUPABASE-SETUP.md                 ← setup and migration checklist
├── robots.txt, sitemap.xml
└── README.md
```

## Before you publish — what's left to fill in

- **CV files** — the real Arabic CV is already in place. An English CV can be
  uploaded through the admin dashboard (one PDF per language).
- **Project links** — the three GitHub links were checked and point to real
  repositories (`AsheemX/E-CommerceStore`, `AsheemX/ProjectYemenExam`,
  `AsheemX/PortfolioProject`); they are used both in Supabase and in the
  `data/projects.json` static fallback. No live-demo URLs were provided, so
  demo links stay empty until real ones are available. The malicious-URL and
  accounting projects have no public repository link yet.
- **Domain** — canonical/OG tags, `robots.txt` and `sitemap.xml` already use the
  GitHub Pages URL. Replace them when a custom domain is chosen.
- **Confirm with the owner** — these items come from the pre-existing site but
  are **not stated in the current CV**, so they were left unchanged rather than
  deleted: the "Faculty of Engineering and Information Technology" wording, the
  Education page research-interest list, and the two field-training roles
  (Taiz University Computer Center, Jul–Aug 2023; Al-Janad computer labs, 2025).
- **Repository name** — the requirements document names `AsheemX/personal`,
  which returns 404 on GitHub. The actual repository is
  `AsheemX/PersonalPortfolio`; confirm the intended target before any push or PR.

## Running it locally

You can open `index.html` directly by double-clicking it, but the **Blog**,
**Projects** and **Articles** pages load data via `fetch()` from the `data/`
folder, which most browsers block on the `file://` protocol (a CORS restriction,
not a bug). For those pages to work locally, serve the folder over HTTP:

```bash
cd PersonalPortfolio
python3 -m http.server 8080
# then open http://localhost:8080 in your browser
```

(Any static server works — `npx serve`, VS Code's "Live Server", etc.)
Once deployed to GitHub Pages, Netlify, or Cloudflare Pages, everything works
automatically since those serve files over HTTPS.

## Deployment

**GitHub Pages:** push this folder to a GitHub repo, then in
*Settings → Pages* set the source to the branch root. Your site
will be live at `https://<username>.github.io/<repo>/`.

**Netlify:** drag-and-drop the folder into Netlify's dashboard, or connect the
GitHub repo for auto-deploys on push. No build command needed — publish
directory is the project root.

**Cloudflare Pages:** connect the repo, leave the build command empty, and set
the output directory to `/`.

For a custom domain on any of the three, add the domain in that platform's
dashboard and follow its DNS instructions (they each provision HTTPS
automatically).

## Notes on technical choices

- Page layouts use custom CSS Grid/Flexbox rather than a framework, which made
  it easier to hit the specific, non-generic visual design in the brief.
- **Blog articles** have a bundled fallback in `data/articles.json` (bilingual)
  and can be managed in Supabase from the dashboard. They are rendered
  client-side by `assets/js/blog.js` / `article.js`, using DOM `textContent`
  rather than HTML injection, so stored text cannot execute markup.
  `article.html` is a single template that renders whichever article matches
  `?id=`, which keeps the starter posts out of near-duplicate HTML files. For
  that reason article URLs are linked from the blog instead of being listed in
  the static `sitemap.xml`, which would otherwise go stale as articles change.
- **Contact form** has no backend by design: submitting it opens the visitor's
  email client with the message pre-filled via a `mailto:` link. Messages are
  not stored in Supabase.
- **Media** is read through short-lived signed URLs, so Storage buckets can
  stay private. The original uploads are retained when optimised WebP copies
  are created.

## Verification status

Verified in this workspace:

- `node --check` passes for every JavaScript file under `assets/` and `admin/`.
- All HTML pages parse, both JSON data files parse, and every `data-i18n` key
  exists in both the English and Arabic dictionaries; static fallback text
  matches the English dictionary.
- `supabase-schema.sql` and `supabase-seed.sql` parse as PostgreSQL statements
  (`pglast`), and the seed only references columns defined by the schema.
- Read-only inspection of the live Supabase project: it is healthy, RLS is
  enabled on the content tables, five Storage buckets exist, and the five
  existing projects/profile rows were read without modification.

- Every internal `href`/`src` on the 11 HTML pages resolves to an existing file,
  and both JSON data files parse.

Reproducible jsdom checks live in [`tests/`](tests/README.md) — run
`npm install --prefix tests && npm test --prefix tests`. All **105 checks
pass** (78 page/behaviour + 27 mocked-Supabase reader checks): language/RTL and
theme toggles (including when `localStorage` is blocked), published-only
rendering and draft hiding, signed-URL media, stored-markup/XSS handling,
contact-form validation, and the admin login gate.

Not covered: real desktop/mobile browsers, screen readers, Lighthouse,
performance auditing, and any live Supabase write (CRUD or file upload). Those
need a real browser session and an explicit decision to apply the schema to the
live project.

## Supabase CMS

The site keeps its static front-end on GitHub Pages, and all content is managed
through an admin dashboard backed by **Supabase** (Database + Auth + Storage).
The owner can update content from a phone or computer without editing
HTML/CSS/JS or pushing a commit for each content change.

- **Admin URL:** `/admin/` (not linked in the public navigation, `noindex`).
- **Setup guide (from scratch):** [`SUPABASE-SETUP.md`](SUPABASE-SETUP.md)
- **Database + RLS + Storage policies:** [`supabase-schema.sql`](supabase-schema.sql)
- **Seed of the current real content:** [`supabase-seed.sql`](supabase-seed.sql)
- **Public project settings (publishable key only):** [`assets/js/supabase/config.js`](assets/js/supabase/config.js)

**Managed from the dashboard:** profile and photo, education, work and training
experience, skills, projects (with cover and extra images), certificates and
course files, CV files (one Arabic and one English PDF), blog articles, and
global site settings. The overview panel shows counts for each section.

**Public pages read from Supabase when configured:** Home (hero, intro, CV
link), About, Education, Experience, Skills, Projects, Certificates, Blog,
Article and Contact (contact details). Every page keeps its original static
content as a fallback, so nothing disappears if Supabase is unreachable or a
section has no published records yet.

**Security:** only the anon/publishable key is in the browser. Row Level
Security and Storage policies enforce access, and administrators are listed in
`public.admin_users`. Never put a `service_role` or secret key in the repository
or in any README.

## License

Personal project — update this section with whatever license you'd like
(or remove it) before publishing.
