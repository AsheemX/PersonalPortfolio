/* Public projects loader for both the Projects page and the Home preview.
 * Published rows and their gallery images are rendered with DOM APIs, so
 * database text is never interpreted as HTML. */
(function () {
  var projects = [];
  var imagesByProject = {};
  var loaded = false;
  var requestSerial = 0;

  function c() { return window.portfolioContent; }
  function lang() { return c() ? c().lang() : (document.documentElement.lang === 'ar' ? 'ar' : 'en'); }
  function el(tag, className, text) { return c().el(tag, className, text); }
  function pick(project, prefix, l) { return c().pick({ en: project[prefix + '_en'], ar: project[prefix + '_ar'] }, l); }
  function url(value) { return c().safeUrl(value); }
  function targets() {
    return [
      { node: document.getElementById('projectsGrid'), preview: false },
      { node: document.getElementById('projectsPreviewGrid'), preview: true }
    ].filter(function (target) { return !!target.node; });
  }

  function imageNode(src, alt, className) {
    var safe = url(src);
    if (!safe) return null;
    var img = el('img', className || 'project-cover');
    img.src = safe;
    img.alt = alt || '';
    img.loading = 'lazy';
    img.decoding = 'async';
    return img;
  }

  function card(project, l, preview) {
    var article = el('article', 'project-card');
    var title = pick(project, 'title', l) || project.slug || '';
    article.id = 'project-' + String(project.slug || project.id).replace(/[^a-zA-Z0-9_-]/g, '-');
    var cover = project.cover_image_url ? imageNode(project.cover_image_url, title) : null;
    if (cover) article.appendChild(cover);
    else {
      var thumb = el('div', 'placeholder-thumb');
      thumb.appendChild(el('span', '', title));
      article.appendChild(thumb);
    }
    article.appendChild(el('h3', '', title));
    var summary = pick(project, 'summary', l) || pick(project, 'description', l);
    if (summary) article.appendChild(el('p', '', summary));
    var chips = el('div', 'chip-row small');
    (project.technologies || []).forEach(function (tech) { chips.appendChild(el('span', 'chip', tech)); });
    var category = c().projectCategory(project.category, l);
    if (category) chips.appendChild(el('span', 'chip', category));
    var status = c().status(project.status, l);
    if (status) chips.appendChild(el('span', 'chip', status));
    if (chips.childNodes.length) article.appendChild(chips);

    var gallery = imagesByProject[project.id] || [];
    var description = pick(project, 'description', l);
    if (description || gallery.length) {
      var details = el('details', 'project-details');
      details.appendChild(el('summary', 'link-more', l === 'ar' ? 'تفاصيل المشروع' : 'Project details'));
      if (description && description !== summary) details.appendChild(el('p', '', description));
      if (gallery.length) {
        var galleryWrap = el('div', 'project-gallery');
        gallery.forEach(function (image, index) {
          var galleryImage = imageNode(image.image_url, title + (l === 'ar' ? ' — صورة ' : ' — image ') + (index + 1), 'project-gallery-image');
          if (galleryImage) galleryWrap.appendChild(galleryImage);
        });
        if (galleryWrap.childNodes.length) details.appendChild(galleryWrap);
      }
      article.appendChild(details);
    }

    var links = el('div', 'project-links');
    var github = url(project.github_url);
    var demo = url(project.demo_url);
    if (github) {
      var gh = el('a', 'link-more', 'GitHub');
      gh.href = github;
      gh.target = '_blank';
      gh.rel = 'noopener';
      links.appendChild(gh);
    }
    if (demo) {
      var live = el('a', 'link-more', l === 'ar' ? 'عرض مباشر' : 'Live demo');
      live.href = demo;
      live.target = '_blank';
      live.rel = 'noopener';
      links.appendChild(live);
    }
    if (preview && !links.childNodes.length) {
      var more = el('a', 'link-more', l === 'ar' ? 'عرض المشروع' : 'View project');
      more.href = 'projects.html#' + article.id;
      links.appendChild(more);
    }
    if (links.childNodes.length) article.appendChild(links);
    return article;
  }

  function render() {
    if (!loaded || !c()) return;
    var l = lang();
    targets().forEach(function (target) {
      var rows = target.preview ? projects.slice(0, 3) : projects;
      if (!rows.length) {
        c().emptyState(target.node, l === 'ar' ? 'لا توجد مشاريع منشورة بعد.' : 'No published projects yet.');
        return;
      }
      target.node.replaceChildren.apply(target.node, rows.map(function (project) { return card(project, l, target.preview); }));
    });
  }

  async function load() {
    var helper = c();
    var visibleTargets = targets();
    if (!helper || !window.portfolioSupabase || !visibleTargets.length) return;
    var serial = ++requestSerial;
    visibleTargets.forEach(function (target) { helper.setBusy(target.node, true); });
    try {
      var result = await window.portfolioSupabase.from('projects').select('*').eq('is_published', true)
        .order('sort_order', { ascending: true }).order('created_at', { ascending: false });
      if (result.error) throw result.error;
      var nextProjects = result.data || [];
      if (nextProjects.length && window.portfolioMedia) {
        nextProjects = await window.portfolioMedia.hydrate(nextProjects, 'projects', [['cover_image_path', 'cover_image_url']]);
      }
      var nextImages = {};
      if (nextProjects.length) {
        var ids = nextProjects.map(function (project) { return project.id; });
        try {
          var imageResult = await window.portfolioSupabase.from('project_images').select('*').in('project_id', ids)
            .order('sort_order', { ascending: true });
          if (imageResult.error) throw imageResult.error;
          var imageRows = imageResult.data || [];
          if (imageRows.length && window.portfolioMedia) {
            imageRows = await window.portfolioMedia.hydrate(imageRows, 'projects', [['image_path', 'image_url']]);
          }
          imageRows.forEach(function (image) {
            if (!nextImages[image.project_id]) nextImages[image.project_id] = [];
            nextImages[image.project_id].push(image);
          });
        } catch (imageError) {
          /* Galleries are optional; project cards must still render. */
          console.warn('Project galleries could not be loaded.', imageError);
        }
      }
      if (serial !== requestSerial) return;
      projects = nextProjects;
      imagesByProject = nextImages;
      loaded = true;
      render();
    } catch (err) {
      if (serial !== requestSerial) return;
      loaded = false;
      visibleTargets.forEach(function (target) {
        helper.errorState(target.node, helper.lang() === 'ar' ? 'تعذّر تحميل المشاريع. حاول مرة أخرى.' : 'Could not load projects. Please try again.', load, helper.lang() === 'ar' ? 'إعادة المحاولة' : 'Retry');
      });
      console.warn('Projects could not be loaded from Supabase.', err);
    } finally {
      visibleTargets.forEach(function (target) { helper.setBusy(target.node, false); });
    }
  }

  document.addEventListener('DOMContentLoaded', load);
  if (window.portfolioContent) window.portfolioContent.onLanguageChange(render);
})();
