/* Shared helpers for the public Supabase content readers.
 * Keeping DOM creation and language handling here avoids repeating the same
 * code (and, importantly, avoids inserting database text with innerHTML). */
(function () {
  var LANG_EVENT = 'portfolio:langchange';

  function lang() {
    return document.documentElement.lang === 'ar' ? 'ar' : 'en';
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function pick(pair, l) {
    if (pair === null || pair === undefined) return '';
    if (typeof pair === 'string') return pair;
    return l === 'ar' ? (pair.ar || pair.en || '') : (pair.en || pair.ar || '');
  }

  /* Database values are untrusted input. Only allow URLs that cannot execute
   * script when clicked; relative URLs remain available for local assets. */
  function safeUrl(value, fallback) {
    if (value === null || value === undefined) return fallback || '';
    var url = String(value).trim();
    if (!url) return fallback || '';
    if (/^(https?:\/\/|mailto:|tel:)/i.test(url)) return url;
    /* Relative asset paths are safe, but protocol-relative and script/data
     * URLs are not. */
    if (!/^[a-z][a-z0-9+.-]*:/i.test(url) && url.indexOf('//') !== 0) return url;
    return fallback || '';
  }

  /* Returns [] for a successful empty read, or null when Supabase is not
   * configured. A rejected read throws. Callers must not treat a successful
   * empty result as a request to show stale static content: an administrator
   * may have hidden or deleted every row. */
  async function readPublished(table, options) {
    var client = window.portfolioSupabase;
    if (!client) return null;
    options = options || {};
    var query = client.from(table).select(options.select || '*');
    /* All content tables read through this helper have a publication flag.
     * Keep the filter in the query as well as in RLS, so a reader cannot
     * accidentally expose a draft if a policy is later changed. */
    var filters = (options.eq || []).slice();
    if (options.published !== false && !filters.some(function (filter) { return filter[0] === 'is_published'; })) {
      filters.push(['is_published', true]);
    }
    filters.forEach(function (filter) {
      query = query.eq(filter[0], filter[1]);
    });
    var order = options.order || [];
    if (!Array.isArray(order)) order = [order];
    order.forEach(function (item) {
      query = query.order(item.column, { ascending: item.ascending !== false });
    });
    var result = await query;
    if (result.error) throw result.error;
    return result.data || [];
  }

  function formatDate(value, l) {
    if (!value) return '';
    var raw = String(value);
    /* Treat date-only values as UTC so a visitor in a negative timezone does
     * not see the previous day. */
    var date = /^\d{4}-\d{2}-\d{2}$/.test(raw)
      ? new Date(raw + 'T00:00:00Z')
      : new Date(raw);
    if (isNaN(date.getTime())) return raw;
    try {
      return date.toLocaleDateString(l === 'ar' ? 'ar' : 'en', {
        year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC'
      });
    } catch (err) {
      return raw;
    }
  }

  function onLanguageChange(callback) {
    document.addEventListener(LANG_EVENT, function (event) {
      callback((event && event.detail && event.detail.lang) || lang());
    });
  }

  function setBusy(node, busy) {
    if (!node) return;
    if (busy) node.setAttribute('aria-busy', 'true');
    else node.removeAttribute('aria-busy');
  }

  function emptyState(container, text) {
    if (!container) return;
    container.replaceChildren(el('p', 'form-note', text));
  }

  function errorState(container, text, retry, retryLabel) {
    if (!container) return;
    var message = el('p', 'form-note', text);
    message.setAttribute('role', 'alert');
    if (typeof retry !== 'function') {
      container.replaceChildren(message);
      return;
    }
    var button = el('button', 'btn btn-outline', retryLabel || 'Retry');
    button.type = 'button';
    button.addEventListener('click', retry);
    container.replaceChildren(message, button);
  }

  var PROJECT_CATEGORIES = {
    en: { web: 'Web', mobile: 'Mobile', ai: 'AI', desktop: 'Desktop', data: 'Data', other: 'Other' },
    ar: { web: 'ويب', mobile: 'موبايل', ai: 'ذكاء اصطناعي', desktop: 'سطح المكتب', data: 'بيانات', other: 'أخرى' }
  };

  var SKILL_CATEGORIES = {
    en: {
      languages: 'Programming Languages', web: 'Web Development', mobile: 'Mobile Development',
      databases: 'Databases', ai: 'Artificial Intelligence & Data', tools: 'Tools', additional: 'Additional Skills'
    },
    ar: {
      languages: 'لغات البرمجة', web: 'تطوير الويب', mobile: 'تطوير الموبايل',
      databases: 'قواعد البيانات', ai: 'الذكاء الاصطناعي والبيانات', tools: 'الأدوات', additional: 'مهارات إضافية'
    }
  };

  var STATUSES = {
    en: { completed: 'Completed', in_progress: 'In progress' },
    ar: { completed: 'مكتمل', in_progress: 'قيد التطوير' }
  };

  window.portfolioContent = window.portfolioContent || {};
  window.portfolioContent.lang = lang;
  window.portfolioContent.el = el;
  window.portfolioContent.pick = pick;
  window.portfolioContent.safeUrl = safeUrl;
  window.portfolioContent.readPublished = readPublished;
  window.portfolioContent.formatDate = formatDate;
  window.portfolioContent.onLanguageChange = onLanguageChange;
  window.portfolioContent.setBusy = setBusy;
  window.portfolioContent.emptyState = emptyState;
  window.portfolioContent.errorState = errorState;
  window.portfolioContent.projectCategory = function (key, l) {
    return (PROJECT_CATEGORIES[l] && PROJECT_CATEGORIES[l][key]) || key || '';
  };
  window.portfolioContent.skillCategory = function (key, l) {
    return (SKILL_CATEGORIES[l] && SKILL_CATEGORIES[l][key]) || key || '';
  };
  window.portfolioContent.status = function (key, l) {
    return (STATUSES[l] && STATUSES[l][key]) || '';
  };
})();
