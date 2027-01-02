/* jsdom harness for the static portfolio.
 * Local scripts/styles are read from disk; CDN scripts return empty so the
 * pages also prove they degrade gracefully without the Supabase CDN.
 * fetch() is polyfilled to read data/*.json from disk. */
const fs = require('fs');
const path = require('path');
const { pathToFileURL, fileURLToPath } = require('url');
const { JSDOM, ResourceLoader, VirtualConsole } = require('jsdom');

const ROOT = path.resolve(__dirname, '..');

const ORIGIN = 'https://asheemx.github.io/PersonalPortfolio/';
function localFileFor(url) {
  if (!url.startsWith(ORIGIN)) return null;
  const rel = decodeURIComponent(url.slice(ORIGIN.length).split('?')[0].split('#')[0]);
  return path.join(ROOT, rel || 'index.html');
}
class LocalLoader extends ResourceLoader {
  fetch(url) {
    const file = localFileFor(url);
    if (file) {
      try { return Promise.resolve(fs.readFileSync(file)); }
      catch (e) { return Promise.resolve(Buffer.from('')); }
    }
    return Promise.resolve(Buffer.from('')); // external CDN: intentionally offline
  }
}

async function loadPage(page, options = {}) {
  const file = path.join(ROOT, page);
  const html = fs.readFileSync(file, 'utf8');
  const errors = [];
  const virtualConsole = new VirtualConsole();
  virtualConsole.on('jsdomError', e => errors.push(String(e && e.message || e)));
  virtualConsole.on('error', (...a) => errors.push(a.join(' ')));

  const dom = new JSDOM(html, {
    url: ORIGIN + page + (options.search || ''),
    runScripts: 'dangerously',
    resources: new LocalLoader(),
    pretendToBeVisual: true,
    virtualConsole,
    beforeParse(window) {
      window.addEventListener('error', e => errors.push('window.error: ' + (e.message || e.error)));
      window.fetch = async (input) => {
        const url = new URL(String(input), ORIGIN + page);
        const full = localFileFor(url.href);
        const notFound = () => ({ ok: false, status: 404, json: async () => ({}), text: async () => '' });
        if (!full) return notFound();
        let text;
        try { text = fs.readFileSync(full, 'utf8'); } catch (e) { return notFound(); }
        if (options.mockJson && url.pathname.indexOf(options.mockJson.file) !== -1) {
          return { ok: true, status: 200, json: async () => options.mockJson.data, text: async () => '' };
        }
        return { ok: true, status: 200, json: async () => JSON.parse(text), text: async () => text };
      };
      if (options.beforeParse) options.beforeParse(window);
    }
  });
  const { window } = dom;
  await new Promise(resolve => {
    if (window.document.readyState === 'complete') resolve();
    else window.addEventListener('load', resolve);
  });
  await new Promise(r => setTimeout(r, options.wait || 350));
  return { dom, window, document: window.document, errors };
}

const results = [];
function check(name, condition, detail) {
  results.push({ name, ok: !!condition, detail: detail || '' });
  console.log((condition ? 'PASS' : 'FAIL') + '  ' + name + (condition || !detail ? '' : '  -> ' + detail));
}
const arabic = /[\u0600-\u06FF]/;

(async () => {
  const pages = ['index.html', 'about.html', 'education.html', 'experience.html', 'skills.html',
    'projects.html', 'certificates.html', 'blog.html', 'contact.html', 'article.html?id=fundamentals-still-matter'];

  // 1. Every page loads its local scripts without errors and keeps fallbacks.
  for (const p of pages) {
    const page = p.split('?')[0];
    const { document, errors, window } = await loadPage(page, { search: p.includes('?') ? '?' + p.split('?')[1] : '' });
    const fatal = errors.filter(e => !/Could not load|Not implemented/.test(e));
    check(`load ${p}: no script errors`, fatal.length === 0, fatal.join(' | '));
    check(`load ${p}: supabase degrades to null client`, window.portfolioSupabase === null || typeof window.portfolioSupabase === 'object');
    if (page !== 'article.html') {
      const main = document.getElementById('main') || document.body;
      check(`load ${p}: main content present`, main.textContent.trim().length > 200, `chars=${main.textContent.trim().length}`);
    }
    window.close();
  }

  // 2. Language + direction toggle on every content page.
  for (const p of ['index.html', 'about.html', 'education.html', 'experience.html', 'skills.html',
    'projects.html', 'certificates.html', 'contact.html', 'blog.html']) {
    const { window, document } = await loadPage(p);
    const toggle = document.querySelector('[data-lang-toggle]');
    check(`${p}: language toggle exists`, !!toggle);
    if (toggle) {
      toggle.click();
      await new Promise(r => setTimeout(r, 120));
      const translated = Array.from(document.querySelectorAll('[data-i18n]'))
        .some(el => arabic.test(el.textContent));
      check(`${p}: switches to Arabic + RTL`, document.documentElement.lang === 'ar' &&
        document.documentElement.dir === 'rtl' && translated &&
        window.localStorage.getItem('am-lang') === 'ar',
        `lang=${document.documentElement.lang} dir=${document.documentElement.dir} translated=${translated} stored=${window.localStorage.getItem('am-lang')}`);
      toggle.click();
      await new Promise(r => setTimeout(r, 120));
      check(`${p}: switches back to English + LTR`, document.documentElement.lang === 'en' &&
        document.documentElement.dir !== 'rtl' && window.localStorage.getItem('am-lang') === 'en',
        `lang=${document.documentElement.lang} stored=${window.localStorage.getItem('am-lang')}`);
    }
    window.close();
  }

  // 3. Theme toggle persists.
  {
    const { window, document } = await loadPage('index.html');
    const before = document.documentElement.getAttribute('data-theme') || document.body.className;
    const toggle = document.querySelector('[data-theme-toggle]');
    toggle.click();
    await new Promise(r => setTimeout(r, 120));
    const after = document.documentElement.getAttribute('data-theme') || document.body.className;
    const stored = window.localStorage.getItem('am-theme') || window.localStorage.getItem('theme');
    check('theme toggle changes theme and persists', before !== after && !!stored, `before=${before} after=${after} stored=${stored}`);
    window.close();
  }

  // 4. Blog: rendering, search, categories, Arabic re-render.
  {
    const { window, document } = await loadPage('blog.html');
    const grid = document.getElementById('blogGrid');
    const cards = () => grid.querySelectorAll('.blog-card').length;
    check('blog: 5 fallback articles rendered', cards() === 5, `cards=${cards()} html=${grid.textContent.slice(0, 120)}`);
    const search = document.getElementById('blogSearch');
    search.value = 'python';
    search.dispatchEvent(new window.Event('input', { bubbles: true }));
    const filtered = cards();
    check('blog: search filters results', filtered >= 1 && filtered < 5, `filtered=${filtered}`);
    search.value = '';
    search.dispatchEvent(new window.Event('input', { bubbles: true }));
    const chip = document.querySelector('#blogCategories [data-cat]:not([data-cat="all"])');
    if (chip) {
      chip.click();
      await new Promise(r => setTimeout(r, 80));
      check('blog: category chip filters results', cards() >= 1 && cards() < 5, `cards=${cards()}`);
      document.querySelector('#blogCategories [data-cat="all"]').click();
    }
    document.querySelector('[data-lang-toggle]').click();
    await new Promise(r => setTimeout(r, 120));
    check('blog: Arabic re-render', arabic.test(grid.textContent), grid.textContent.slice(0, 120));
    window.close();
  }

  // 5. Article: correct article rendered from ?id=.
  {
    const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/articles.json'), 'utf8'));
    const target = data[1] || data[0];
    const { window, document } = await loadPage('article.html', { search: '?id=' + encodeURIComponent(target.id) });
    const h1 = document.querySelector('#articleContent h1');
    check('article: requested article title rendered', h1 && h1.textContent.includes(typeof target.title === 'string' ? target.title : target.title.en),
      h1 ? h1.textContent : 'no h1');
    check('article: body paragraphs rendered', document.querySelectorAll('#articleContent p').length >= 2,
      `paragraphs=${document.querySelectorAll('#articleContent p').length}`);
    window.close();
  }

  // 6. Stored markup must never become executable HTML (article body).
  {
    const payload = [{
      id: 'xss-test', slug: 'xss-test',
      title: { en: 'XSS <img src=x onerror=window.__xss=1>', ar: 'اختبار' },
      excerpt: { en: '<script>window.__xss=2</script>', ar: '' },
      content: { en: ['<img src=x onerror="window.__xss=3">', '<script>window.__xss=4</script>', 'plain text'], ar: ['نص'] },
      category: { en: 'Security', ar: 'أمن' }, categoryKey: 'security',
      date: '2025-01-01', isPublished: true
    }];
    const { window, document } = await loadPage('article.html', {
      search: '?id=xss-test', mockJson: { file: 'articles.json', data: payload }
    });
    const container = document.getElementById('articleContent');
    check('article XSS: no injected elements', container.querySelectorAll('script, img, iframe, object, embed').length === 0,
      container.innerHTML.slice(0, 200));
    check('article XSS: no script execution', typeof window.__xss === 'undefined', `window.__xss=${window.__xss}`);
    check('article XSS: payload kept as literal text', container.textContent.indexOf('<img src=x') !== -1,
      container.textContent.slice(0, 160));
    window.close();
  }

  // 7. Blog cards must not inject markup either.
  {
    const payload = [{
      id: 'xss-blog', title: { en: '<img src=x onerror=window.__xss=5>', ar: '' },
      excerpt: { en: '<svg onload=window.__xss=6>', ar: '' },
      content: { en: ['x'], ar: ['x'] }, category: { en: 'Cat', ar: '' }, categoryKey: 'cat'
    }];
    const { window, document } = await loadPage('blog.html', {
      mockJson: { file: 'articles.json', data: payload }
    });
    const grid = document.getElementById('blogGrid');
    check('blog XSS: no injected elements', grid.querySelectorAll('script, svg, iframe').length === 0 &&
      Array.from(grid.querySelectorAll('img')).every(i => !i.hasAttribute('onerror')),
      grid.innerHTML.slice(0, 200));
    check('blog XSS: no script execution', typeof window.__xss === 'undefined', `window.__xss=${window.__xss}`);
    window.close();
  }

  // 8. Contact form validation.
  {
    const { window, document } = await loadPage('contact.html');
    const form = document.getElementById('contactForm');
    const errorText = () => Array.from(form.querySelectorAll('[data-error-for]')).map(e => e.textContent.trim()).filter(Boolean);
    form.dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));
    check('contact: empty submit shows field errors', errorText().length >= 4, JSON.stringify(errorText()));
    form.elements.name.value = 'Test';
    form.elements.email.value = 'not-an-email';
    form.elements.subject.value = 'Hello';
    form.elements.message.value = 'Message body';
    form.dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));
    const emailError = form.querySelector('[data-error-for="email"]').textContent.trim();
    check('contact: invalid email rejected', emailError.length > 0, emailError);
    form.elements.email.value = 'visitor@example.com';
    form.dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));
    const status = document.getElementById('formStatus');
    check('contact: valid submit reaches success state', status && status.getAttribute('data-state') === 'success',
      status ? status.textContent : 'no status');
    window.close();
  }


  // 9. Blocked localStorage must not break language or theme switching.
  {
    const blockStorage = (window) => {
      Object.defineProperty(window, 'localStorage', {
        configurable: true,
        get() { throw new Error('storage blocked'); }
      });
    };
    const { window, document, errors } = await loadPage('index.html', { beforeParse: blockStorage });
    const fatal = errors.filter(e => !/Could not load|Not implemented/.test(e));
    check('blocked storage: page loads without script errors', fatal.length === 0, fatal.join(' | '));
    document.querySelector('[data-lang-toggle]').click();
    await new Promise(r => setTimeout(r, 120));
    check('blocked storage: language toggle still switches to Arabic/RTL',
      document.documentElement.lang === 'ar' && document.documentElement.dir === 'rtl' &&
      arabic.test(document.getElementById('main').textContent),
      `lang=${document.documentElement.lang} dir=${document.documentElement.dir}`);
    document.querySelector('[data-theme-toggle]').click();
    await new Promise(r => setTimeout(r, 120));
    check('blocked storage: theme toggle still works', document.documentElement.getAttribute('data-theme') === 'dark',
      `theme=${document.documentElement.getAttribute('data-theme')}`);
    window.close();
  }

  // 10. Admin dashboard never exposes content before authentication/configuration.
  {
    const { window, document, errors } = await loadPage('admin/index.html');
    const fatal = errors.filter(e => !/Could not load|Not implemented/.test(e));
    check('admin: loads without script errors when Supabase is absent', fatal.length === 0, fatal.join(' | '));
    const login = document.getElementById('loginForm');
    const dashboard = document.getElementById('dashboard');
    check('admin: login form visible, dashboard hidden', !!login && login.hidden === false &&
      !!dashboard && dashboard.hidden === true,
      `login=${login && login.hidden} dashboard=${dashboard && dashboard.hidden}`);
    const message = document.getElementById('loginMessage');
    check('admin: configuration/login message shown', !!message && message.textContent.trim().length > 0,
      message ? message.textContent.trim() : 'missing');
    const before = document.documentElement.lang + '|' + (login ? login.textContent : '');
    const langBtn = document.getElementById('langToggle');
    if (langBtn) {
      langBtn.click();
      await new Promise(r => setTimeout(r, 120));
      const after = document.documentElement.lang + '|' + (login ? login.textContent : '');
      check('admin: language toggle changes admin UI', before !== after,
        `before=${before.slice(0, 60)} after=${after.slice(0, 60)}`);
    }
    window.close();
  }

  const failed = results.filter(r => !r.ok);
  console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
  if (failed.length) { console.log('FAILURES:'); failed.forEach(f => console.log(' -', f.name, f.detail)); }
  process.exit(failed.length ? 1 : 0);
})().catch(e => { console.error('HARNESS ERROR', e); process.exit(2); });
