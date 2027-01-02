/* Public projects loader.
 * Renders published projects from Supabase into #projectsGrid. The static
 * cards already present in the page are kept as a fallback: if Supabase is not
 * configured, or there are no published projects, nothing is replaced. */
(function () {
  var STATUS = {
    en: { completed: 'Completed', in_progress: 'In progress' },
    ar: { completed: 'مكتمل', in_progress: 'قيد التطوير' }
  };
  var CATEGORY = {
    en: { web: 'Web', mobile: 'Mobile', ai: 'AI', desktop: 'Desktop', data: 'Data', other: 'Other' },
    ar: { web: 'ويب', mobile: 'موبايل', ai: 'ذكاء اصطناعي', desktop: 'سطح المكتب', data: 'بيانات', other: 'أخرى' }
  };

  function lang() {
    return document.documentElement.lang === 'ar' ? 'ar' : 'en';
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function pick(obj, lang) {
    if (obj === null || obj === undefined) return '';
    return lang === 'ar' ? (obj.ar || obj.en || '') : (obj.en || obj.ar || '');
  }

  function card(project, lang) {
    var article = el('article', 'project-card');

    if (project.cover_image_url) {
      var cover = el('img', 'project-cover');
      cover.src = project.cover_image_url;
      cover.alt = project.title_en || project.title_ar || 'Project image';
      cover.loading = 'lazy';
      article.appendChild(cover);
    } else {
      var thumb = el('div', 'placeholder-thumb');
      thumb.appendChild(el('span', '', project.title_en || project.title_ar || 'Project'));
      article.appendChild(thumb);
    }

    article.appendChild(el('h3', '', pick({ en: project.title_en, ar: project.title_ar }, lang)));

    var summary = pick({ en: project.summary_en, ar: project.summary_ar }, lang)
      || pick({ en: project.description_en, ar: project.description_ar }, lang);
    if (summary) article.appendChild(el('p', '', summary));

    var chips = el('div', 'chip-row small');
    (project.technologies || []).forEach(function (tech) {
      chips.appendChild(el('span', 'chip', tech));
    });
    var cat = CATEGORY[lang][project.category] || project.category;
    if (cat) chips.appendChild(el('span', 'chip', cat));
    var status = STATUS[lang][project.status] || '';
    if (status) chips.appendChild(el('span', 'chip', status));
    article.appendChild(chips);

    var links = el('div', 'project-links');
    if (project.github_url) {
      var gh = el('a', 'link-more', lang === 'ar' ? 'GitHub' : 'GitHub');
      gh.href = project.github_url;
      gh.target = '_blank';
      gh.rel = 'noopener';
      links.appendChild(gh);
    }
    if (project.demo_url) {
      var demo = el('a', 'link-more', lang === 'ar' ? 'عرض مباشر' : 'Live demo');
      demo.href = project.demo_url;
      demo.target = '_blank';
      demo.rel = 'noopener';
      links.appendChild(demo);
    }
    if (links.childNodes.length) article.appendChild(links);

    return article;
  }

  document.addEventListener('DOMContentLoaded', async function () {
    var client = window.portfolioSupabase;
    var grid = document.getElementById('projectsGrid');
    if (!client || !grid) return;

    try {
      var { data: projects, error } = await client
        .from('projects')
        .select('*')
        .eq('is_published', true)
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: false });
      if (error) throw error;

      // Keep the static fallback when there is nothing published yet.
      if (!projects || projects.length === 0) return;

      var currentLang = lang();
      grid.replaceChildren.apply(grid, projects.map(function (project) {
        return card(project, currentLang);
      }));
    } catch (err) {
      console.warn('Projects could not be loaded from Supabase.', err);
    }
  });
})();
