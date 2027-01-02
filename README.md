# Asheem Malek — Personal Portfolio

A static, bilingual (English / Arabic) personal portfolio for Asheem Malek,
Software Engineer & Programming Instructor. Pure HTML5, CSS3, and vanilla
JavaScript (ES6+) — no backend, no database, no build step required.

## Status

All 9 pages are built and working: Home, About, Education, Experience,
Skills, Projects, Certificates, Blog, and Contact. Theme (light/dark) and
language (EN/AR) switching work across every page and persist via
`localStorage`. Everything has been tested locally with a headless browser
— see **Testing notes** below for exactly what was checked.

Real content from Asheem's technical and academic CVs is now wired in
throughout: real email, phone, location (Taiz, Yemen), LinkedIn and GitHub
links; GPA (91.37%) and research interests on the Education page; the full
7-role academic + field-training history on the Experience page; the real,
CV-categorized skill set; 5 real projects (including updated stats for the
malicious-URL-detection project — 38,800 URLs, 97%+ accuracy); and all 5
real certificates/diplomas on the Certificates page (no more empty state).

## Folder structure

```
Personal-Portfolio/
├── index.html / about.html / education.html / experience.html
├── skills.html / projects.html / certificates.html
├── blog.html / article.html          ← article.html reads ?id= from the URL
├── assets/
│   ├── css/ (themes.css, style.css, responsive.css)
│   ├── js/  (theme.js, translations.js, main.js, blog.js, article.js, contact.js)
│   ├── images/profile-photo.jpg
│   ├── icons/                         ← empty, add any extra icon assets here
│   └── documents/                     ← put your real CV PDF here (see below)
├── data/ (projects.json, articles.json)
├── robots.txt, sitemap.xml
└── README.md
```

## Before you publish — what's left to fill in

Real contact details, education, experience, skills, projects, and
certificates are now all sourced from Asheem's CVs — nothing in those
sections is invented. Two things remain, since they weren't in any
document provided:

- **CV file** — add the real PDF at `assets/documents/Asheem-Malek-CV.pdf` (see the note in that folder) so the homepage's "Download CV" button works
- **Project links** — the GitHub/live-demo links on each project card (and in `data/projects.json`) are placeholders, since no repository or demo URLs were given; add the real ones when available
- **Domain** — replace `your-domain-here.com` in every page's canonical/OG tags, `robots.txt`, and `sitemap.xml` once a real domain is chosen

## Running it locally

You can open `index.html` directly by double-clicking it, but the **Blog**
and **Projects** pages load data via `fetch()` from the `data/` folder,
which most browsers block on the `file://` protocol (a CORS restriction,
not a bug). For those pages to work locally, serve the folder over HTTP:

```bash
cd Personal-Portfolio
python3 -m http.server 8080
# then open http://localhost:8080 in your browser
```

(Any static server works — `npx serve`, VS Code's "Live Server", etc.)
Once deployed to GitHub Pages, Netlify, or Cloudflare Pages, everything
works automatically since those serve files over HTTPS.

## Deployment

**GitHub Pages:** push this folder to a GitHub repo, then in
*Settings → Pages* set the source to the `main` branch root. Your site
will be live at `https://<username>.github.io/<repo>/`.

**Netlify:** drag-and-drop the folder into Netlify's dashboard, or connect
the GitHub repo for auto-deploys on push. No build command needed —
publish directory is the project root.

**Cloudflare Pages:** connect the repo, leave the build command empty, and
set the output directory to `/`.

For a custom domain on any of the three, add the domain in that platform's
dashboard and follow its DNS instructions (they each provision HTTPS
automatically).

## Notes on technical choices

- **Bootstrap 5** is linked (`bootstrap-grid.min.css` via jsDelivr) as
  requested, but the page layouts themselves use custom CSS Grid/Flexbox
  rather than Bootstrap's `row`/`col-*` classes — this made it easier to
  hit the specific, non-generic visual design in the brief. Bootstrap's
  grid classes are still available if you want to use them for new
  sections; the stylesheet link can be removed from the `<head>` of each
  page if you'd rather drop the dependency entirely.
- **Blog articles** are stored in `data/articles.json` (bilingual) and
  rendered client-side by `assets/js/blog.js` / `article.js`, per the
  brief's "no database" requirement. `article.html` is a single template
  that renders whichever article matches `?id=` — this keeps the 5 starter
  posts out of 5 separate near-duplicate HTML files, at the cost of
  slightly less SEO-friendly URLs than fully static pages; split them out
  later if that matters for your SEO strategy.
- **Contact form** has no backend by design (static site): submitting it
  opens the visitor's email client with the message pre-filled via a
  `mailto:` link. Swap in Formspree, EmailJS, or similar if you want
  messages delivered without opening a mail app.

## Testing notes (what was actually verified)

Using a headless Chromium session against a local server:
- All 9 pages return HTTP 200 and every internal `href`/`src` resolves to
  a real file (the one intentional exception is the CV PDF placeholder).
- No JavaScript console errors on any page (the only console output was
  expected DNS failures for Google Fonts/Bootstrap CDN inside the sandboxed
  build environment, which has no internet access — these resolve
  normally once the site is hosted anywhere with real internet access).
- Light/dark theme toggle and EN/AR language+direction toggle both work
  and persist via `localStorage`; RTL layout mirrors correctly (nav,
  hero, timelines).
- Blog search and category filters update the results live; article
  pages render the right content and related posts.
- Contact form correctly blocks submission with empty fields or an
  invalid email, and shows the right inline error messages.
- Mobile nav (hamburger menu) opens/closes correctly at a 390px viewport.

What this did **not** cover: real cross-browser testing (Safari, Firefox,
real mobile devices), Lighthouse/accessibility auditing, or load-time
optimization of the hero photo (consider compressing it before deploying).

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

**Contact form:** still uses `mailto:`. Messages are not stored in Supabase.

**Security:** only the anon/publishable key is in the browser. Row Level
Security and Storage policies enforce access, and administrators are listed in
`public.admin_users`. Never put a `service_role` or secret key in the repository
or in any README.

**Known limits:** the sandbox used to build this could not reach Supabase, so the
SQL and live read/write were not run against a real project (see the PR for the
test evidence and the manual checklist).

## License

Personal project — update this section with whatever license you'd like
(or remove it) before publishing.
