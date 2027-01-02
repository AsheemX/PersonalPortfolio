/* Public certificates loader. Keeps the static cards as a fallback when there
 * are no published certificates or Supabase is not configured. */
(function () {
  document.addEventListener('DOMContentLoaded', async function () {
    var c = window.portfolioContent;
    var grid = document.getElementById('certificatesGrid');
    var client = window.portfolioSupabase;
    if (!c || !grid || !client) return;

    try {
      var rows = await c.readPublished('certificates', { order: { column: 'sort_order' } });
      if (!rows || rows.length === 0) return;

      var lang = c.lang();
      grid.replaceChildren.apply(grid, rows.map(function (row) {
        var card = c.el('article', 'project-card');

        if (row.file_type && row.file_type.indexOf('image/') === 0 && row.file_url) {
          var img = c.el('img', 'project-cover');
          img.src = row.file_url;
          img.alt = row.title_en || row.title_ar || 'Certificate';
          img.loading = 'lazy';
          card.appendChild(img);
        } else {
          var thumb = c.el('div', 'placeholder-thumb');
          thumb.appendChild(c.el('span', '', 'PDF'));
          card.appendChild(thumb);
        }

        card.appendChild(c.el('h3', '', c.pick({ en: row.title_en, ar: row.title_ar }, lang)));

        var issuer = c.pick({ en: row.issuer_en, ar: row.issuer_ar }, lang);
        if (issuer) card.appendChild(c.el('p', 'detail-org', issuer));

        if (row.issue_date) card.appendChild(c.el('p', 'form-note', c.formatDate(row.issue_date, lang)));

        var summary = c.pick({ en: row.summary_en, ar: row.summary_ar }, lang);
        if (summary) card.appendChild(c.el('p', '', summary));

        var label = lang === 'ar' ? 'عرض الشهادة' : 'View certificate';
        var href = row.verify_url || row.file_url;
        if (href) {
          var link = c.el('a', 'link-more', label);
          link.href = href;
          link.target = '_blank';
          link.rel = 'noopener';
          card.appendChild(link);
        }
        return card;
      }));
    } catch (err) {
      console.warn('Certificates could not be loaded.', err);
    }
  });
})();
