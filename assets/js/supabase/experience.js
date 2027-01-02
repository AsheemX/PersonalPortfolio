/* Public experience loader. Only rows explicitly published in Supabase are
 * rendered; no default or invented experience entries are added here. */
(function () {
  var rows = null;

  function bullets(text) {
    return String(text || '').split(/\n+/).map(function (line) { return line.trim(); }).filter(Boolean);
  }

  function render() {
    var c = window.portfolioContent;
    var list = document.getElementById('experienceList');
    if (!c || !list || rows === null) return;
    var lang = c.lang();
    if (!rows.length) {
      c.emptyState(list, lang === 'ar' ? 'لا توجد خبرات منشورة بعد.' : 'No published experience entries yet.');
      return;
    }
    list.replaceChildren.apply(list, rows.map(function (row) {
      var card = c.el('div', 'detail-card');
      var end = row.is_current ? (lang === 'ar' ? 'الآن' : 'Present') : c.formatDate(row.end_date, lang);
      var dateLabel = c.pick({ en: row.date_label_en, ar: row.date_label_ar }, lang);
      var range = dateLabel || [c.formatDate(row.start_date, lang), end].filter(Boolean).join(' — ');
      if (range) card.appendChild(c.el('span', 'detail-date', range));
      var title = c.pick({ en: row.title_en, ar: row.title_ar }, lang);
      if (title) card.appendChild(c.el('h3', '', title));
      var org = c.pick({ en: row.org_en, ar: row.org_ar }, lang);
      if (org) card.appendChild(c.el('p', 'detail-org', org));
      var location = c.pick({ en: row.location_en, ar: row.location_ar }, lang);
      if (location) card.appendChild(c.el('p', 'detail-org', location));
      var points = bullets(c.pick({ en: row.description_en, ar: row.description_ar }, lang));
      if (points.length) {
        var ul = c.el('ul', 'points');
        points.forEach(function (point) { ul.appendChild(c.el('li', '', point)); });
        card.appendChild(ul);
      }
      if (row.skills && row.skills.length) {
        var chips = c.el('div', 'chip-row small');
        row.skills.forEach(function (skill) { chips.appendChild(c.el('span', 'chip', skill)); });
        card.appendChild(chips);
      }
      return card;
    }));
  }

  async function load() {
    var c = window.portfolioContent;
    var list = document.getElementById('experienceList');
    if (!c || !list || !window.portfolioSupabase) return;
    c.setBusy(list, true);
    try {
      rows = await c.readPublished('experiences', { order: [{ column: 'sort_order' }, { column: 'start_date', ascending: false }] });
      render();
    } catch (err) {
      rows = null;
      c.errorState(list, c.lang() === 'ar' ? 'تعذّر تحميل الخبرات. حاول مرة أخرى.' : 'Could not load experience entries. Please try again.', load, c.lang() === 'ar' ? 'إعادة المحاولة' : 'Retry');
      console.warn('Experience could not be loaded.', err);
    } finally {
      c.setBusy(list, false);
    }
  }

  document.addEventListener('DOMContentLoaded', load);
  if (window.portfolioContent) window.portfolioContent.onLanguageChange(render);
})();
