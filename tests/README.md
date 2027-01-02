# Tests

Dev-only [jsdom](https://github.com/jsdom/jsdom) checks for the portfolio. They
run entirely offline: local scripts and `data/*.json` are read from disk, CDN
scripts are replaced with empty responses, and Supabase is replaced by a
chainable mock PostgREST client. Nothing is deployed and no live database is
touched.

## Run

```bash
npm install --prefix tests
npm test --prefix tests
```

Or individually:

```bash
node tests/page-behaviour.js     # pages, language/RTL, theme, blog, article,
                                 # contact form, blocked storage, admin gate
node tests/supabase-readers.js   # mocked Supabase reads: published-only
                                 # filters, rendering, signed URLs, XSS
```

## What `page-behaviour.js` covers

- Every page loads its local scripts without errors and keeps its static
  fallback when the Supabase CDN is unavailable.
- The language toggle switches text and direction (AR + RTL) and back on every
  content page, and persists the choice.
- The theme toggle changes and persists the theme.
- Blog rendering, search and category filters, and Arabic re-rendering.
- `article.html?id=` renders the requested article.
- Stored markup in article/blog/project data stays literal text: no injected
  elements, no script execution, and `javascript:` links are dropped.
- Contact form validation (empty fields, invalid email, valid submit).
- Language and theme toggles keep working when `localStorage` is blocked.
- The admin dashboard shows the login form and keeps the dashboard hidden when
  Supabase is not configured, and its language toggle works.

## What `supabase-readers.js` covers

- Only rows with `is_published = true` are rendered, and the query actually
  requests that filter.
- Profile, settings, project, education, experience, skill, certificate and
  article rows are rendered from the database instead of the static fallback.
- Draft articles cannot be opened directly by id.
- Stored media is read through signed URLs.
- Database text and URLs cannot inject HTML or script.

These are DOM-level checks, not a real browser: they do not replace manual
testing on phones/desktop browsers, accessibility auditing, or live Supabase
CRUD and upload tests.
