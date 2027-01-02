/* Article detail page: renders the requested published article safely and
 * updates its canonical, Open Graph/Twitter metadata and BlogPosting JSON-LD. */
document.addEventListener('DOMContentLoaded', function () {
  const container = document.getElementById('articleContent');
  const relatedWrap = document.getElementById('relatedArticles');
  if (!container) return;

  const params = new URLSearchParams(window.location.search);
  const requestedId = params.get('id');
  let articles = [];
  let loaded = false;
  let currentArticle = null;

  function lang() { return document.documentElement.lang === 'ar' ? 'ar' : 'en'; }
  function value(pair, l) {
    if (pair === null || pair === undefined) return '';
    if (typeof pair === 'string') return pair;
    return l === 'ar' ? (pair.ar || pair.en || '') : (pair.en || pair.ar || '');
  }
  function node(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  }
  function safeUrl(value) {
    if (window.portfolioContent && window.portfolioContent.safeUrl) return window.portfolioContent.safeUrl(value);
    return typeof value === 'string' && /^https?:\/\//.test(value) ? value : '';
  }
  function absoluteUrl(path) {
    return new URL(path, window.location.href).href;
  }
  function setMeta(selector, attribute, content) {
    const element = document.head.querySelector(selector);
    if (element && content) element.setAttribute(attribute, content);
  }
  function readLabel() { return lang() === 'ar' ? 'اقرأ المقال' : 'Read article'; }

  function updateMetadata(article, l) {
    const title = value(article.metaTitle, l) || value(article.title, l) || 'Article';
    const description = value(article.metaDescription, l) || value(article.excerpt, l) || '';
    const pageUrl = absoluteUrl('article.html?id=' + encodeURIComponent(article.id));
    const image = safeUrl(article.cover_url) || absoluteUrl('assets/images/profile-photo.jpg');
    document.title = title + ' — Asheem Malek';
    setMeta('meta[name="description"]', 'content', description);
    setMeta('link[rel="canonical"]', 'href', pageUrl);
    setMeta('meta[property="og:title"]', 'content', title);
    setMeta('meta[property="og:description"]', 'content', description);
    setMeta('meta[property="og:type"]', 'content', 'article');
    setMeta('meta[property="og:url"]', 'content', pageUrl);
    setMeta('meta[property="og:image"]', 'content', image);
    setMeta('meta[name="twitter:card"]', 'content', 'summary_large_image');
    setMeta('meta[name="twitter:title"]', 'content', title);
    setMeta('meta[name="twitter:description"]', 'content', description);
    setMeta('meta[name="twitter:image"]', 'content', image);

    let jsonLd = document.head.querySelector('script[data-article-jsonld]');
    if (!jsonLd) {
      jsonLd = document.createElement('script');
      jsonLd.type = 'application/ld+json';
      jsonLd.setAttribute('data-article-jsonld', '');
      document.head.appendChild(jsonLd);
    }
    jsonLd.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: title,
      description: description,
      image: image,
      datePublished: article.date || undefined,
      mainEntityOfPage: pageUrl,
      author: { '@type': 'Person', name: 'Asheem Malek' },
      inLanguage: l
    }).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026');
  }

  function relatedCard(article, l) {
    const card = node('article', 'blog-card');
    card.appendChild(node('h3', '', value(article.title, l)));
    card.appendChild(node('p', '', value(article.excerpt, l)));
    const link = node('a', 'link-more', readLabel());
    link.href = 'article.html?id=' + encodeURIComponent(article.id);
    card.appendChild(link);
    return card;
  }

  function render(data) {
    const l = lang();
    let article;
    if (requestedId) article = data.find(function (a) { return a.id === requestedId; });
    else article = data[0];

    if (!article) {
      currentArticle = null;
      container.replaceChildren(node('p', 'form-note', l === 'ar' ? 'المقال غير موجود أو غير منشور.' : 'Article not found or not published.'));
      if (relatedWrap) relatedWrap.replaceChildren();
      return;
    }
    currentArticle = article;
    updateMetadata(article, l);

    const category = value(article.category, l);
    const title = value(article.title, l);
    const meta = [article.date, value(article.readTime, l)].filter(Boolean).join(' · ');
    const content = [
      node('span', 'chip', category),
      node('h1', '', title),
      node('p', 'section-lead', meta)
    ];
    content[1].style.marginTop = '14px';
    content[2].style.marginBottom = '28px';

    const cover = safeUrl(article.cover_url);
    if (cover) {
      const img = node('img', 'project-cover article-cover');
      img.src = cover;
      img.alt = title;
      img.loading = 'lazy';
      content.push(img);
    }
    (article.content[l] || article.content[l === 'ar' ? 'en' : 'ar'] || []).forEach(function (paragraph) {
      /* Article bodies are plain text in this CMS. textContent is deliberate:
       * it prevents stored markup from becoming executable HTML. */
      content.push(node('p', '', paragraph));
    });
    container.replaceChildren.apply(container, content);

    if (relatedWrap) {
      let related = data.filter(function (a) {
        return a.id !== article.id && a.categoryKey === article.categoryKey;
      });
      if (!related.length) related = data.filter(function (a) { return a.id !== article.id; }).slice(0, 2);
      if (!related.length) {
        relatedWrap.replaceChildren();
        return;
      }
      const heading = node('h2', '', l === 'ar' ? 'مقالات ذات صلة' : 'Related articles');
      heading.style.marginTop = '48px';
      const grid = node('div', 'blog-grid');
      grid.replaceChildren.apply(grid, related.map(function (a) { return relatedCard(a, l); }));
      relatedWrap.replaceChildren(heading, grid);
    }
  }

  function showError() {
    const message = node('p', 'form-note', lang() === 'ar'
      ? 'تعذّر تحميل هذا المقال. حاول مرة أخرى.'
      : 'Could not load this article. Please try again.');
    message.setAttribute('role', 'alert');
    const retry = node('button', 'secondary', lang() === 'ar' ? 'إعادة المحاولة' : 'Retry');
    retry.type = 'button';
    retry.addEventListener('click', init);
    container.replaceChildren(message, retry);
  }

  async function init() {
    if (window.portfolioArticles) {
      try {
        const rows = await window.portfolioArticles.loadPublished();
        if (rows !== null) {
          articles = rows;
          loaded = true;
          render(articles);
          return;
        }
      } catch (err) {
        showError();
        return;
      }
    }
    try {
      const response = await fetch('data/articles.json');
      if (!response.ok) throw new Error('Article request failed');
      articles = await response.json();
      loaded = true;
      render(articles);
    } catch (err) {
      showError();
    }
  }

  document.addEventListener('portfolio:langchange', function () {
    if (loaded) render(articles);
  });
  init();
});
