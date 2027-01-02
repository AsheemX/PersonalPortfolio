/* Points CV download links at the PDF for the currently selected language.
 * With Supabase configured, the bundled PDF is not used as a substitute for a
 * missing database row: the link is hidden and a clear message is shown. The
 * bundled file remains available only for the static, no-Supabase fallback. */
(function () {
  function lang() {
    return document.documentElement.lang === 'ar' ? 'ar' : 'en';
  }

  function fileUrl(row) {
    var value = row.file_url || '';
    return window.portfolioContent && window.portfolioContent.safeUrl
      ? window.portfolioContent.safeUrl(value)
      : (/^https?:\/\//i.test(value) ? value : '');
  }

  function apply(rows) {
    var current = lang();
    var selected = (rows || []).find(function (row) { return row.language === current; });
    var url = selected ? fileUrl(selected) : '';

    document.querySelectorAll('#cvDownload, [data-cv-download]').forEach(function (link) {
      if (url) {
        link.hidden = false;
        link.href = url;
        link.removeAttribute('aria-disabled');
        link.removeAttribute('data-cv-missing');
        if (selected.file_name) link.setAttribute('download', selected.file_name);
        else link.removeAttribute('download');
        link.removeAttribute('title');
      } else {
        /* Do not leave a stale href pointing at another language's CV or at
         * the bundled fallback when the CMS is the configured source. */
        link.hidden = true;
        link.removeAttribute('href');
        link.removeAttribute('download');
        link.setAttribute('aria-disabled', 'true');
        link.setAttribute('data-cv-missing', 'true');
      }
    });

    var status = document.getElementById('cvStatus');
    if (status) {
      if (!url) {
        status.hidden = false;
        status.textContent = current === 'ar'
          ? 'لم تُرفع سيرة ذاتية PDF بهذه اللغة بعد.'
          : 'No PDF CV has been uploaded for this language yet.';
      } else {
        status.hidden = true;
        status.textContent = '';
      }
    }
  }

  function showError() {
    var status = document.getElementById('cvStatus');
    if (status) {
      status.hidden = false;
      status.textContent = lang() === 'ar'
        ? 'تعذّر تحميل رابط السيرة الذاتية. حاول مرة أخرى لاحقًا.'
        : 'Could not load the CV link. Please try again later.';
    }
    document.querySelectorAll('#cvDownload, [data-cv-download]').forEach(function (link) {
      link.hidden = true;
      link.removeAttribute('href');
      link.setAttribute('aria-disabled', 'true');
    });
  }

  document.addEventListener('DOMContentLoaded', async function () {
    var client = window.portfolioSupabase;
    /* No Supabase configuration: preserve the original static CV behavior. */
    if (!client) return;
    var rows = [];
    try {
      var { data, error } = await client.from('resumes').select('*');
      if (error) throw error;
      rows = data || [];
      if (rows.length && window.portfolioMedia) {
        rows = await window.portfolioMedia.hydrate(rows, 'resumes', [['file_path', 'file_url']]);
      }
    } catch (err) {
      console.warn('CV files could not be loaded.', err);
      showError();
      return;
    }
    apply(rows);
    document.addEventListener('portfolio:langchange', function () { apply(rows); });
  });
})();
