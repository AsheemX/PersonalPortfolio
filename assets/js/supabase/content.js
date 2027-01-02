/* Shared helpers for the public Supabase content readers.
 * Kept separate from config/client so every page reuses the same logic instead
 * of duplicating queries, language handling and DOM creation. */
(function () {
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

  /* Returns [] when the table is empty, or null when Supabase is not configured
   * or the read fails, so callers can keep their static fallback. */
  async function readPublished(table, options) {
    var client = window.portfolioSupabase;
    if (!client) return null;
    options = options || {};
    var query = client.from(table).select('*');
    (options.eq || []).forEach(function (filter) {
      query = query.eq(filter[0], filter[1]);
    });
    if (options.order) {
      query = query.order(options.order.column, { ascending: options.order.ascending !== false });
    }
    var result = await query;
    if (result.error) throw result.error;
    return result.data || [];
  }

  function formatDate(value, l) {
    if (!value) return '';
    var date = new Date(value);
    if (isNaN(date.getTime())) return String(value);
    try {
      return date.toLocaleDateString(l === 'ar' ? 'ar' : 'en', { year: 'numeric', month: 'long', day: 'numeric' });
    } catch (err) {
      return String(value);
    }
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
  window.portfolioContent.readPublished = readPublished;
  window.portfolioContent.formatDate = formatDate;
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
