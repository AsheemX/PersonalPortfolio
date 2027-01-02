/* Public skills loader, grouped by category. Keeps the static groups as a
 * fallback when there are no published skills. */
(function () {
  document.addEventListener('DOMContentLoaded', async function () {
    var c = window.portfolioContent;
    var list = document.getElementById('skillsList');
    var client = window.portfolioSupabase;
    if (!c || !list || !client) return;

    try {
      var rows = await c.readPublished('skills', { order: { column: 'sort_order' } });
      if (!rows || rows.length === 0) return;

      var lang = c.lang();
      var groups = [];
      var byKey = {};
      rows.forEach(function (row) {
        var key = row.category || 'additional';
        if (!byKey[key]) {
          byKey[key] = { key: key, items: [] };
          groups.push(byKey[key]);
        }
        byKey[key].items.push(row);
      });

      var fragment = document.createDocumentFragment();
      groups.forEach(function (group) {
        fragment.appendChild(c.el('h2', '', c.skillCategory(group.key, lang)));
        var chips = c.el('div', 'chip-row');
        group.items.forEach(function (row) {
          var label = c.pick({ en: row.name_en, ar: row.name_ar }, lang);
          var chip = c.el('span', 'chip', label);
          if (row.level) chip.title = row.level;
          chips.appendChild(chip);
        });
        fragment.appendChild(chips);
      });

      list.replaceChildren(fragment);
    } catch (err) {
      console.warn('Skills could not be loaded.', err);
    }
  });
})();
