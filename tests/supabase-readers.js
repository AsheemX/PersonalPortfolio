/* Integration tests for the public Supabase readers, using a chainable mock
 * PostgREST client. This verifies query filters (is_published), rendering,
 * language switching and signed-URL media handling without a live database. */
const fs = require('fs');
const path = require('path');
const { JSDOM, ResourceLoader, VirtualConsole } = require('jsdom');

const ROOT = path.resolve(__dirname, '..');
const ORIGIN = 'https://asheemx.github.io/PersonalPortfolio/';

function localFileFor(url) {
  if (!url.startsWith(ORIGIN)) return null;
  return path.join(ROOT, decodeURIComponent(url.slice(ORIGIN.length).split('?')[0]));
}
class Loader extends ResourceLoader {
  fetch(url) {
    const f = localFileFor(url);
    if (f) { try { return Promise.resolve(fs.readFileSync(f)); } catch (e) {} }
    return Promise.resolve(Buffer.from(''));
  }
}

function makeClient(tables, calls) {
  function from(table) {
    const state = { filters: [], single: false };
    const api = {
      select() { calls.push({ op: 'select', table }); return api; },
      eq(col, val) { state.filters.push([col, val]); calls.push({ op: 'eq', table, col, val }); return api; },
      in(col, vals) { state.filters.push([col, vals]); calls.push({ op: 'in', table, col, vals }); return api; },
      order(col) { calls.push({ op: 'order', table, col }); return api; },
      limit(n) { state.limit = n; return api; },
      single() { state.single = true; return api; },
      maybeSingle() { state.single = true; return api; },
      then(resolve, reject) {
        let rows = (tables[table] || []).slice();
        for (const [col, val] of state.filters) {
          rows = rows.filter(r => Array.isArray(val) ? val.indexOf(r[col]) !== -1 : r[col] === val);
        }
        if (state.limit) rows = rows.slice(0, state.limit);
        const data = state.single ? (rows[0] || null) : rows;
        return Promise.resolve({ data, error: null, count: rows.length }).then(resolve, reject);
      }
    };
    return api;
  }
  return {
    from,
    auth: {
      getSession: async () => ({ data: { session: null }, error: null }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } })
    },
    storage: {
      from: (bucket) => ({
        createSignedUrl: async (objectPath) => ({
          data: { signedUrl: `https://signed.example/${bucket}/${objectPath}?token=test` }, error: null
        })
      })
    }
  };
}

async function loadPage(page, tables, options = {}) {
  const calls = [];
  const client = makeClient(tables, calls);
  const errors = [];
  const vc = new VirtualConsole();
  vc.on('jsdomError', e => errors.push(String(e.message || e)));
  vc.on('error', () => {});
  const dom = new JSDOM(fs.readFileSync(path.join(ROOT, page), 'utf8'), {
    url: ORIGIN + page + (options.search || ''),
    runScripts: 'dangerously', resources: new Loader(), pretendToBeVisual: true, virtualConsole: vc,
    beforeParse(window) {
      window.addEventListener('error', e => errors.push('window.error: ' + e.message));
      window.supabase = { createClient: () => client };
      window.fetch = async () => ({ ok: false, status: 404, json: async () => ({}) });
    }
  });
  const { window } = dom;
  await new Promise(r => window.addEventListener('load', r));
  await new Promise(r => setTimeout(r, options.wait || 500));
  return { window, document: window.document, errors, calls, client };
}

const results = [];
function check(name, ok, detail) {
  results.push({ name, ok: !!ok, detail: detail || '' });
  console.log((ok ? 'PASS' : 'FAIL') + '  ' + name + (ok || !detail ? '' : '  -> ' + detail));
}
const arabic = /[\u0600-\u06FF]/;

(async () => {
  const projects = [
    { id: 'p1', slug: 'db-project', title_en: 'Database Project', title_ar: 'مشروع من قاعدة البيانات',
      summary_en: 'Published summary', summary_ar: 'ملخص منشور', description_en: 'Long description',
      description_ar: '', technologies: ['Python'], category: 'ai', status: 'completed',
      github_url: 'https://github.com/AsheemX/E-CommerceStore', demo_url: '', is_published: true,
      cover_image_path: 'covers/p1.webp', cover_image_url: '', sort_order: 1 },
    { id: 'p2', slug: 'draft-project', title_en: 'Secret Draft Project', title_ar: 'مسودة سرية',
      summary_en: 'draft', description_en: '', technologies: [], category: 'web', status: 'completed',
      github_url: '', demo_url: '', is_published: false, sort_order: 2 }
  ];
  const images = [{ id: 'i1', project_id: 'p1', image_path: 'gallery/p1-1.webp', image_url: '', sort_order: 1 }];

  // Projects page: published only, gallery + signed URL, Arabic re-render.
  {
    const { window, document, errors, calls } = await loadPage('projects.html', { projects, project_images: images });
    const grid = document.getElementById('projectsGrid');
    check('projects: only published DB rows rendered', grid.querySelectorAll('.project-card').length === 1 &&
      grid.textContent.indexOf('Database Project') !== -1 && grid.textContent.indexOf('Secret Draft Project') === -1,
      `cards=${grid.querySelectorAll('.project-card').length} text=${grid.textContent.slice(0, 140)}`);
    check('projects: is_published filter requested', calls.some(c => c.op === 'eq' && c.table === 'projects' && c.col === 'is_published' && c.val === true),
      JSON.stringify(calls.filter(c => c.op === 'eq')));
    const img = grid.querySelector('img.project-gallery-image') || grid.querySelector('img.project-cover');
    check('projects: media uses signed URL', img && img.src.indexOf('https://signed.example/') === 0, img ? img.src : 'no image');
    check('projects: DB title is not injected as HTML', grid.querySelectorAll('script, svg').length === 0);
    document.querySelector('[data-lang-toggle]').click();
    await new Promise(r => setTimeout(r, 150));
    check('projects: Arabic DB title after toggle', arabic.test(grid.textContent) && grid.textContent.indexOf('مشروع من قاعدة البيانات') !== -1,
      grid.textContent.slice(0, 140));
    check('projects: no script errors', errors.length === 0, errors.join(' | '));
    window.close();
  }

  // Home: profile + settings + project preview come from the database.
  {
    const tables = {
      projects, project_images: images,
      profiles: [{ id: true, full_name: 'Database Owner', title_en: 'DB Title', title_ar: 'عنوان',
        tagline_en: 'DB tagline', tagline_ar: '', bio_short_en: 'DB short bio', bio_short_ar: '',
        bio_en: '', bio_ar: '', location_en: 'Taiz', location_ar: '', email: 'db@example.com',
        phone: '', github_url: 'https://github.com/AsheemX', linkedin_url: '', website_url: '',
        photo_path: '', photo_url: '' }],
      site_settings: [{ id: true, site_title: 'DB Site', site_description: 'DB description',
        site_title_en: 'DB Site', site_title_ar: 'موقع', site_description_en: 'DB description',
        site_description_ar: '', contact_email: 'db@example.com' }],
      resumes: []
    };
    const { window, document, errors } = await loadPage('index.html', tables);
    const main = document.getElementById('main');
    check('home: DB profile tagline rendered', main.textContent.indexOf('DB tagline') !== -1,
      main.textContent.slice(0, 200));
    check('home: DB project preview rendered', document.getElementById('projectsPreviewGrid').textContent.indexOf('Database Project') !== -1);
    check('home: DB email link rendered', document.querySelector('#heroEmail') &&
      document.querySelector('#heroEmail').getAttribute('href') === 'mailto:db@example.com',
      document.querySelector('#heroEmail') ? document.querySelector('#heroEmail').getAttribute('href') : 'missing');
    check('home: no script errors', errors.length === 0, errors.join(' | '));
    window.close();
  }

  // Blog + article: drafts stay hidden even when requested directly.
  {
    const articles = [
      { id: 'a1', slug: 'published-post', title_en: 'Published Post', title_ar: 'مقال منشور',
        excerpt_en: 'excerpt', excerpt_ar: '', content_en: 'Body one\nBody two', content_ar: '',
        category_key: 'c', category_en: 'Cat', category_ar: '', tags: [], is_published: true,
        published_at: '2025-01-01', cover_url: '', cover_path: '' },
      { id: 'a2', slug: 'draft-post', title_en: 'Draft Post', title_ar: '', excerpt_en: 'draft',
        excerpt_ar: '', content_en: 'secret', content_ar: '', category_key: 'c', category_en: 'Cat',
        category_ar: '', tags: [], is_published: false, published_at: '2025-01-02' }
    ];
    const { window, document } = await loadPage('blog.html', { articles });
    const grid = document.getElementById('blogGrid');
    check('blog: only published DB articles', grid.textContent.indexOf('Published Post') !== -1 &&
      grid.textContent.indexOf('Draft Post') === -1, grid.textContent.slice(0, 140));
    window.close();

    const draft = await loadPage('article.html', { articles }, { search: '?id=draft-post' });
    check('article: draft id shows not-found, not content',
      draft.document.getElementById('articleContent').textContent.indexOf('secret') === -1 &&
      /not found|غير موجود/i.test(draft.document.getElementById('articleContent').textContent),
      draft.document.getElementById('articleContent').textContent.slice(0, 140));
    draft.window.close();

    const published = await loadPage('article.html', { articles }, { search: '?id=published-post' });
    check('article: published DB body rendered',
      published.document.getElementById('articleContent').textContent.indexOf('Body one') !== -1);
    published.window.close();
  }

  // Remaining content pages render DB rows and honour the publication flag.
  const pageCases = [
    ['education.html', 'education', 'educationList',
      { id: 'e1', institution_en: 'DB University', institution_ar: '', faculty_en: '', field_en: 'IT',
        degree_en: 'DB Degree', start_year: null, end_year: 2024, grade_en: 'Honours', gpa: '91.37%',
        description_en: '', is_published: true, sort_order: 1 },
      { id: 'e2', institution_en: 'Hidden College', degree_en: '', is_published: false, sort_order: 2 },
      'DB University', 'Hidden College'],
    ['experience.html', 'experiences', 'experienceList',
      { id: 'x1', title_en: 'DB Role', title_ar: '', org_en: 'DB Org', start_date: null, end_date: null,
        is_current: true, description_en: 'Did DB work', skills: [], is_published: true, sort_order: 1 },
      { id: 'x2', title_en: 'Hidden Role', org_en: '', is_published: false, sort_order: 2 },
      'DB Role', 'Hidden Role'],
    ['skills.html', 'skills', 'skillsList',
      { id: 's1', name_en: 'DBSkill', name_ar: '', category: 'languages', level: '', icon: '', is_published: true, sort_order: 1 },
      { id: 's2', name_en: 'HiddenSkill', category: 'languages', is_published: false, sort_order: 2 },
      'DBSkill', 'HiddenSkill'],
    ['certificates.html', 'certificates', 'certificatesGrid',
      { id: 'c1', title_en: 'DB Certificate', title_ar: '', issuer_en: 'DB Issuer', issue_date: null,
        date_label_en: '2025', summary_en: '', file_path: '', is_published: true, sort_order: 1 },
      { id: 'c2', title_en: 'Hidden Certificate', issuer_en: '', is_published: false, sort_order: 2 },
      'DB Certificate', 'Hidden Certificate']
  ];
  for (const [page, table, containerId, row, hiddenRow, visibleText, hiddenText] of pageCases) {
    const { window, document, errors, calls } = await loadPage(page, { [table]: [row, hiddenRow] });
    const container = document.getElementById(containerId);
    check(`${page}: DB row rendered, hidden row excluded`,
      container.textContent.indexOf(visibleText) !== -1 && container.textContent.indexOf(hiddenText) === -1,
      container.textContent.slice(0, 160));
    check(`${page}: publication filter requested`,
      calls.some(c => c.op === 'eq' && c.table === table && c.col === 'is_published' && c.val === true));
    check(`${page}: no script errors`, errors.length === 0, errors.join(' | '));
    window.close();
  }

  // Database text must never become markup.
  {
    const evil = [{ id: 'p9', slug: 'evil', title_en: '<img src=x onerror=window.__xss=9>', title_ar: '',
      summary_en: '<script>window.__xss=10</script>', description_en: '', technologies: [], category: 'web',
      status: 'completed', github_url: 'javascript:window.__xss=11', demo_url: '', is_published: true, sort_order: 1 }];
    const { window, document } = await loadPage('projects.html', { projects: evil, project_images: [] });
    const grid = document.getElementById('projectsGrid');
    check('projects XSS: title/summary inert', grid.querySelectorAll('script, svg, img').length === 0 &&
      typeof window.__xss === 'undefined', grid.innerHTML.slice(0, 200));
    const badLink = Array.from(grid.querySelectorAll('a')).find(a => a.textContent === 'GitHub');
    check('projects XSS: javascript: link dropped', !badLink, badLink ? badLink.href : 'no github link');
    window.close();
  }

  const failed = results.filter(r => !r.ok);
  console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
  if (failed.length) failed.forEach(f => console.log(' -', f.name, f.detail));
  process.exit(failed.length ? 1 : 0);
})().catch(e => { console.error('HARNESS ERROR', e); process.exit(2); });
