/* Public education loader with language-aware re-rendering. */
(function () {
  var rows = null;

  function render() {
    var c = window.portfolioContent;
    var list = document.getElementById('educationList');
    if (!c || !list || rows === null) return;
    var lang = c.lang();
    if (!rows.length) {
      c.emptyState(list, lang === 'ar' ? 'لا توجد مؤهلات منشورة بعد.' : 'No published education entries yet.');
      return;
    }
    list.replaceChildren.apply(list, rows.map(function (row) {
      var card = c.el('div', 'detail-card');
      var range = [row.start_year, row.end_year].filter(Boolean).join(' — ');
      if (range) card.appendChild(c.el('span', 'detail-date', range));
      var degree = c.pick({ en: row.degree_en, ar: row.degree_ar }, lang);
      if (degree) card.appendChild(c.el('h3', '', degree));
      var field = c.pick({ en: row.field_en, ar: row.field_ar }, lang);
      if (field && field !== degree) card.appendChild(c.el('p', 'detail-org', field));
      var faculty = c.pick({ en: row.faculty_en, ar: row.faculty_ar }, lang);
      if (faculty) card.appendChild(c.el('p', 'detail-org', faculty));
      var institution = c.pick({ en: row.institution_en, ar: row.institution_ar }, lang);
      if (institution) card.appendChild(c.el('p', 'detail-org', institution));
      var grade = c.pick({ en: row.grade_en, ar: row.grade_ar }, lang);
      if (grade) card.appendChild(c.el('span', 'badge-honours', grade));
      if (row.gpa) card.appendChild(c.el('p', 'form-note', (lang === 'ar' ? 'المعدل: ' : 'GPA: ') + row.gpa));
      var description = c.pick({ en: row.description_en, ar: row.description_ar }, lang);
      if (description) card.appendChild(c.el('p', '', description));
      return card;
    }));
  }

  async function load() {
    var c = window.portfolioContent;
    var list = document.getElementById('educationList');
    if (!c || !list || !window.portfolioSupabase) return;
    c.setBusy(list, true);
    try {
      rows = await c.readPublished('education', { order: [{ column: 'sort_order' }, { column: 'start_year', ascending: false }] });
      render();
    } catch (err) {
      rows = null;
      c.errorState(list, c.lang() === 'ar' ? 'تعذّر تحميل المؤهلات. حاول مرة أخرى.' : 'Could not load education entries. Please try again.', load, c.lang() === 'ar' ? 'إعادة المحاولة' : 'Retry');
      console.warn('Education could not be loaded.', err);
    } finally {
      c.setBusy(list, false);
    }
  }

  document.addEventListener('DOMContentLoaded', load);
  if (window.portfolioContent) window.portfolioContent.onLanguageChange(render);
})();
