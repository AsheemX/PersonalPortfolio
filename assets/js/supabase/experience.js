/* Public experience loader. Keeps the static cards as a fallback. */
(function () {
  function bullets(text) {
    return String(text || '')
      .split(/\n+/)
      .map(function (line) { return line.trim(); })
      .filter(Boolean);
  }

  document.addEventListener('DOMContentLoaded', async function () {
    var c = window.portfolioContent;
    var list = document.getElementById('experienceList');
    var client = window.portfolioSupabase;
    if (!c || !list || !client) return;

    try {
      var rows = await c.readPublished('experiences', { order: { column: 'sort_order' } });
      if (!rows || rows.length === 0) return;

      var lang = c.lang();
      list.replaceChildren.apply(list, rows.map(function (row) {
        var card = c.el('div', 'detail-card');

        var end = row.is_current ? (lang === 'ar' ? 'الآن' : 'Present') : c.formatDate(row.end_date, lang);
        var range = [c.formatDate(row.start_date, lang), end].filter(Boolean).join(' — ');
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
    } catch (err) {
      console.warn('Experience could not be loaded.', err);
    }
  });
})();
