/* Public certificates loader. Static cards are used only when Supabase is not
 * configured; a configured empty/error response never reveals stale cards. */
(function () {
  var rows = null;

  function render() {
    var c = window.portfolioContent;
    var grid = document.getElementById('certificatesGrid');
    if (!c || !grid || rows === null) return;
    var lang = c.lang();
    if (!rows.length) {
      c.emptyState(grid, lang === 'ar' ? 'لا توجد شهادات منشورة بعد.' : 'No published certificates yet.');
      return;
    }
    grid.replaceChildren.apply(grid, rows.map(function (row) {
      var card = c.el('article', 'project-card');
      var title = c.pick({ en: row.title_en, ar: row.title_ar }, lang) || 'Certificate';
      var isImage = row.file_type && row.file_type.indexOf('image/') === 0;
      var fileUrl = c.safeUrl(row.file_url);
      if (isImage && fileUrl) {
        var img = c.el('img', 'project-cover');
        img.src = fileUrl;
        img.alt = title;
        img.loading = 'lazy';
        img.decoding = 'async';
        card.appendChild(img);
      } else {
        var thumb = c.el('div', 'placeholder-thumb');
        thumb.appendChild(c.el('span', '', 'PDF'));
        card.appendChild(thumb);
      }
      card.appendChild(c.el('h3', '', title));
      var issuer = c.pick({ en: row.issuer_en, ar: row.issuer_ar }, lang);
      if (issuer) card.appendChild(c.el('p', 'detail-org', issuer));
      var dateLabel = c.pick({ en: row.date_label_en, ar: row.date_label_ar }, lang) || c.formatDate(row.issue_date, lang);
      if (dateLabel) card.appendChild(c.el('p', 'form-note', dateLabel));
      if (row.category) card.appendChild(c.el('span', 'badge', row.category));
      var summary = c.pick({ en: row.summary_en, ar: row.summary_ar }, lang);
      if (summary) card.appendChild(c.el('p', '', summary));
      var href = c.safeUrl(row.verify_url) || fileUrl;
      if (href) {
        var link = c.el('a', 'link-more', lang === 'ar' ? 'عرض الشهادة' : 'View certificate');
        link.href = href;
        link.target = '_blank';
        link.rel = 'noopener';
        card.appendChild(link);
      }
      return card;
    }));
  }

  async function load() {
    var c = window.portfolioContent;
    var grid = document.getElementById('certificatesGrid');
    if (!c || !grid || !window.portfolioSupabase) return;
    c.setBusy(grid, true);
    try {
      rows = await c.readPublished('certificates', { order: { column: 'sort_order' } });
      if (rows.length && window.portfolioMedia) {
        rows = await window.portfolioMedia.hydrate(rows, 'certificates', [['file_path', 'file_url']]);
      }
      render();
    } catch (err) {
      rows = null;
      c.errorState(grid, c.lang() === 'ar' ? 'تعذّر تحميل الشهادات. حاول مرة أخرى.' : 'Could not load certificates. Please try again.', load, c.lang() === 'ar' ? 'إعادة المحاولة' : 'Retry');
      console.warn('Certificates could not be loaded.', err);
    } finally {
      c.setBusy(grid, false);
    }
  }

  document.addEventListener('DOMContentLoaded', load);
  if (window.portfolioContent) window.portfolioContent.onLanguageChange(render);
})();
