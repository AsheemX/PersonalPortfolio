/* Public education loader. Keeps the static card as a fallback. */
(function () {
  document.addEventListener('DOMContentLoaded', async function () {
    var c = window.portfolioContent;
    var list = document.getElementById('educationList');
    var client = window.portfolioSupabase;
    if (!c || !list || !client) return;

    try {
      var rows = await c.readPublished('education', { order: { column: 'sort_order' } });
      if (!rows || rows.length === 0) return;

      var lang = c.lang();
      list.replaceChildren.apply(list, rows.map(function (row) {
        var card = c.el('div', 'detail-card');

        var range = [row.start_year, row.end_year].filter(Boolean).join(' — ');
        if (range) card.appendChild(c.el('span', 'detail-date', range));

        var degree = c.pick({ en: row.degree_en, ar: row.degree_ar }, lang);
        if (degree) card.appendChild(c.el('h3', '', degree));

        var faculty = c.pick({ en: row.faculty_en, ar: row.faculty_ar }, lang);
        if (faculty) card.appendChild(c.el('p', 'detail-org', faculty));

        var institution = c.pick({ en: row.institution_en, ar: row.institution_ar }, lang);
        if (institution) card.appendChild(c.el('p', 'detail-org', institution));

        var grade = c.pick({ en: row.grade_en, ar: row.grade_ar }, lang);
        if (grade) card.appendChild(c.el('span', 'badge-honours', grade));

        if (row.gpa) card.appendChild(c.el('p', 'form-note', 'GPA: ' + row.gpa));

        var description = c.pick({ en: row.description_en, ar: row.description_ar }, lang);
        if (description) card.appendChild(c.el('p', '', description));

        return card;
      }));
    } catch (err) {
      console.warn('Education could not be loaded.', err);
    }
  });
})();
