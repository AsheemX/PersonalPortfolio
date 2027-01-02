/* Points the "Download CV" links at the CV for the currently selected language.
 * The static PDF link is kept when no CV has been uploaded for that language. */
(function () {
  function apply(rows) {
    var lang = window.portfolioContent.lang();
    var selected = (rows || []).find(function (row) { return row.language === lang; });
    if (!selected) return;
    document.querySelectorAll('#cvDownload, [data-cv-download]').forEach(function (link) {
      link.setAttribute('href', selected.file_url);
      if (selected.file_name) link.setAttribute('download', selected.file_name);
    });
  }

  document.addEventListener('DOMContentLoaded', async function () {
    var client = window.portfolioSupabase;
    if (!client) return;
    try {
      var { data, error } = await client.from('resumes').select('*');
      if (error) throw error;
      apply(data || []);
    } catch (err) {
      console.warn('CV files could not be loaded.', err);
    }
  });
})();
