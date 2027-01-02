/* Optional global site settings. Page-specific titles and descriptions are
 * still owned by translations.js/article.js; settings only supplies the
 * bilingual defaults for the home page and the shared contact email. */
(function () {
  var settings = null;

  function isHome() {
    var path = window.location.pathname;
    return /(^|\/)index\.html?$/.test(path) || /\/$/.test(path) || /\/PersonalPortfolio$/i.test(path);
  }

  function value(row, prefix, lang) {
    return row[prefix + '_' + lang] || row[prefix] || '';
  }

  function setMeta(selector, content) {
    var element = document.head.querySelector(selector);
    if (element && content) element.setAttribute('content', content);
  }

  function apply() {
    if (!settings) return;
    var lang = document.documentElement.lang === 'ar' ? 'ar' : 'en';

    if (isHome()) {
      var brand = value(settings, 'site_title', lang);
      var description = value(settings, 'site_description', lang);
      var roleNode = document.querySelector('.hero-role');
      var profile = window.portfolioContent && window.portfolioContent.profile;
      var role = profile ? value(profile, 'title', lang) : '';
      if (!role && roleNode) role = roleNode.textContent.trim();
      if (brand) {
        var title = role ? brand + ' — ' + role : brand;
        document.title = title;
        setMeta('meta[property="og:title"]', title);
        setMeta('meta[name="twitter:title"]', title);
        var websiteJson = document.head.querySelector('script[type="application/ld+json"]');
        if (websiteJson) {
          try {
            var graph = JSON.parse(websiteJson.textContent);
            (graph['@graph'] || []).forEach(function (item) {
              if (item['@type'] === 'WebSite') item.name = brand;
            });
            websiteJson.textContent = JSON.stringify(graph);
          } catch (err) { /* Keep the original valid JSON-LD if it is custom. */ }
        }
      }
      if (description) {
        setMeta('meta[name="description"]', description);
        setMeta('meta[property="og:description"]', description);
        setMeta('meta[name="twitter:description"]', description);
      }
    }

    if (settings.contact_email) {
      document.querySelectorAll('.site-footer a[href^="mailto:"], #contactEmail, #heroEmail').forEach(function (link) {
        link.href = 'mailto:' + settings.contact_email;
        if (link.id === 'contactEmail' || link.closest('.site-footer')) link.textContent = settings.contact_email;
      });
    }
  }

  document.addEventListener('DOMContentLoaded', async function () {
    var client = window.portfolioSupabase;
    if (!client) return;
    try {
      var { data, error } = await client.from('site_settings').select('*').eq('id', true).maybeSingle();
      if (error) throw error;
      settings = data || null;
      window.portfolioContent = window.portfolioContent || {};
      window.portfolioContent.siteSettings = settings;
      apply();
    } catch (err) {
      console.warn('Site settings could not be loaded.', err);
    }
  });

  window.portfolioSettings = { apply: apply };
  document.addEventListener('portfolio:langchange', apply);
})();
