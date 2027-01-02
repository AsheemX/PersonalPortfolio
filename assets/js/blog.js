/* Blog list page: renders Supabase or bundled JSON articles with DOM APIs.
 * Search, categories and language switching all reuse the already loaded data. */
document.addEventListener('DOMContentLoaded', function () {
  const grid = document.getElementById('blogGrid');
  const catWrap = document.getElementById('blogCategories');
  const search = document.getElementById('blogSearch');
  const emptyMsg = document.getElementById('blogEmpty');
  if (!grid) return;

  let articles = [];
  let activeCategory = 'all';
  let loaded = false;

  function lang() { return document.documentElement.lang === 'ar' ? 'ar' : 'en'; }
  function value(pair, l) {
    if (pair === null || pair === undefined) return '';
    if (typeof pair === 'string') return pair;
    return l === 'ar' ? (pair.ar || pair.en || '') : (pair.en || pair.ar || '');
  }
  function safeUrl(value) {
    if (window.portfolioContent && window.portfolioContent.safeUrl) return window.portfolioContent.safeUrl(value);
    return typeof value === 'string' && /^(https?:\/\/|\.?\/)/.test(value) ? value : '';
  }
  function node(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  }
  function readLabel() { return lang() === 'ar' ? 'اقرأ المقال' : 'Read article'; }

  function render() {
    const l = lang();
    const q = (search && search.value || '').trim().toLowerCase();
    const filtered = articles.filter(function (a) {
      const matchesCat = activeCategory === 'all' || a.categoryKey === activeCategory;
      const haystack = (value(a.title, l) + ' ' + value(a.excerpt, l)).toLowerCase();
      return matchesCat && (!q || haystack.indexOf(q) !== -1);
    });

    grid.replaceChildren.apply(grid, filtered.map(function (a) {
      const card = node('article', 'blog-card');
      const cover = safeUrl(a.cover_url);
      if (cover) {
        const img = node('img', 'project-cover');
        img.src = cover;
        img.alt = value(a.title, l);
        img.loading = 'lazy';
        card.appendChild(img);
      } else {
        const thumb = node('div', 'placeholder-thumb');
        thumb.appendChild(node('span', '', value(a.category, l) || 'Blog'));
        card.appendChild(thumb);
      }
      const meta = [value(a.date, l), value(a.readTime, l)].filter(Boolean).join(' · ');
      if (meta) card.appendChild(node('span', 'blog-meta', meta));
      card.appendChild(node('h3', '', value(a.title, l)));
      card.appendChild(node('p', '', value(a.excerpt, l)));
      const link = node('a', 'link-more', readLabel());
      link.href = 'article.html?id=' + encodeURIComponent(a.id);
      card.appendChild(link);
      return card;
    }));

    if (emptyMsg) {
      emptyMsg.hidden = filtered.length !== 0;
      emptyMsg.textContent = articles.length === 0
        ? (l === 'ar' ? 'لا توجد مقالات منشورة بعد.' : 'No published articles yet.')
        : (l === 'ar' ? 'لا توجد مقالات مطابقة لبحثك.' : 'No articles match your search.');
    }
  }

  function renderCategories() {
    if (!catWrap) return;
    const l = lang();
    const seen = [];
    articles.forEach(function (a) { if (seen.indexOf(a.categoryKey) === -1) seen.push(a.categoryKey); });
    const cats = ['all'].concat(seen);
    catWrap.replaceChildren.apply(catWrap, cats.map(function (key) {
      const match = articles.find(function (a) { return a.categoryKey === key; });
      const label = key === 'all' ? (l === 'ar' ? 'الكل' : 'All') : value(match && match.category, l);
      const button = node('button', 'chip cat-chip' + (key === activeCategory ? ' is-active' : ''), label);
      button.type = 'button';
      button.setAttribute('data-cat', key);
      button.addEventListener('click', function () {
        activeCategory = key;
        renderCategories();
        render();
      });
      return button;
    }));
  }

  function start(data) {
    articles = Array.isArray(data) ? data : [];
    loaded = true;
    renderCategories();
    render();
  }

  function showError() {
    const message = node('p', 'form-note', lang() === 'ar'
      ? 'تعذّر تحميل المقالات. حاول مرة أخرى.'
      : 'Could not load articles. Please try again.');
    message.setAttribute('role', 'alert');
    const retry = node('button', 'secondary', lang() === 'ar' ? 'إعادة المحاولة' : 'Retry');
    retry.type = 'button';
    retry.addEventListener('click', init);
    grid.replaceChildren(message, retry);
  }

  async function init() {
    if (window.portfolioArticles) {
      try {
        const rows = await window.portfolioArticles.loadPublished();
        /* null means that Supabase is not configured. An empty array is a
         * successful CMS response and must not fall back to stale JSON. */
        if (rows !== null) { start(rows); return; }
      } catch (err) {
        showError();
        return;
      }
    }
    try {
      const response = await fetch('data/articles.json');
      if (!response.ok) throw new Error('Article request failed');
      const data = await response.json();
      start(data);
    } catch (err) {
      showError();
    }
  }

  if (search) search.addEventListener('input', render);
  document.addEventListener('portfolio:langchange', function () {
    if (!loaded) return;
    renderCategories();
    render();
  });
  init();
});
