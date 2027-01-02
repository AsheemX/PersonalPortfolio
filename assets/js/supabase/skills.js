/* Public skills loader, grouped by category. */
(function () {
  var rows = null;

  function render() {
    var c = window.portfolioContent;
    var list = document.getElementById('skillsList');
    if (!c || !list || rows === null) return;
    var lang = c.lang();
    if (!rows.length) {
      c.emptyState(list, lang === 'ar' ? 'لا توجد مهارات منشورة بعد.' : 'No published skills yet.');
      return;
    }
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
      var section = c.el('div', 'skills-category');
      section.appendChild(c.el('h3', '', c.skillCategory(group.key, lang)));
      var chips = c.el('div', 'chip-row');
      group.items.forEach(function (row) {
        var label = c.pick({ en: row.name_en, ar: row.name_ar }, lang) || row.name_en || '';
        if (!label) return;
        var chip = c.el('span', 'chip');
        var icon = c.safeUrl(row.icon);
        if (icon && /^https?:\/\//i.test(icon)) {
          var img = c.el('img', 'skill-icon');
          img.src = icon;
          img.alt = '';
          img.loading = 'lazy';
          chip.appendChild(img);
        }
        chip.appendChild(document.createTextNode(label));
        chips.appendChild(chip);
      });
      section.appendChild(chips);
      fragment.appendChild(section);
    });
    list.replaceChildren(fragment);
  }

  async function load() {
    var c = window.portfolioContent;
    var list = document.getElementById('skillsList');
    if (!c || !list || !window.portfolioSupabase) return;
    c.setBusy(list, true);
    try {
      rows = await c.readPublished('skills', { order: [{ column: 'sort_order' }, { column: 'name_en' }] });
      render();
    } catch (err) {
      rows = null;
      c.errorState(list, c.lang() === 'ar' ? 'تعذّر تحميل المهارات. حاول مرة أخرى.' : 'Could not load skills. Please try again.', load, c.lang() === 'ar' ? 'إعادة المحاولة' : 'Retry');
      console.warn('Skills could not be loaded.', err);
    } finally {
      c.setBusy(list, false);
    }
  }

  document.addEventListener('DOMContentLoaded', load);
  if (window.portfolioContent) window.portfolioContent.onLanguageChange(render);
})();
