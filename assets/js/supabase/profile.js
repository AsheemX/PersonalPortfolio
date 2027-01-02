/* Public profile loader. The same module is used on Home, About and Contact;
 * it updates every managed field again whenever the language changes. */
(function () {
  function currentLang() {
    return document.documentElement.lang === 'ar' ? 'ar' : 'en';
  }

  function safeUrl(value) {
    return window.portfolioContent && window.portfolioContent.safeUrl
      ? window.portfolioContent.safeUrl(value)
      : '';
  }

  function setText(selector, value) {
    if (!value) return;
    document.querySelectorAll(selector).forEach(function (node) {
      node.textContent = value;
    });
  }

  function setLink(selector, value) {
    var url = safeUrl(value);
    if (!url) return;
    document.querySelectorAll(selector).forEach(function (node) {
      node.href = url;
    });
  }

  function apply(profile) {
    var lang = currentLang();
    var title = lang === 'ar' ? profile.title_ar : profile.title_en;
    var tagline = lang === 'ar' ? profile.tagline_ar : profile.tagline_en;
    var shortBio = lang === 'ar' ? profile.bio_short_ar : profile.bio_short_en;
    var longBio = lang === 'ar' ? profile.bio_ar : profile.bio_en;
    var location = lang === 'ar' ? profile.location_ar : profile.location_en;

    setText('.hero-name', profile.full_name);
    setText('.hero-role', title);
    setText('.hero-tagline', tagline);

    var intro = document.querySelector('#about-preview .section-lead');
    if (intro && (shortBio || longBio)) intro.textContent = shortBio || longBio;

    /* The detailed biography may contain several paragraphs. Fill the three
     * existing About paragraphs in order, leaving any unused static paragraph
     * intact when the administrator has supplied only a short biography. */
    var detailedParagraphs = longBio ? longBio.split(/\n\s*\n/).map(function (text) {
      return text.trim();
    }).filter(Boolean) : [];
    if (!detailedParagraphs.length && shortBio) detailedParagraphs = [shortBio];
    document.querySelectorAll('[data-profile-bio]').forEach(function (node, index) {
      if (detailedParagraphs[index]) node.textContent = detailedParagraphs[index];
    });

    document.querySelectorAll('.hero-photo, .bio-photo img, [data-profile-photo]').forEach(function (photo) {
      var url = safeUrl(profile.photo_url);
      if (!url) return;
      photo.src = url;
      photo.alt = (lang === 'ar' ? 'صورة ' : 'Portrait of ') + (profile.full_name || 'Asheem Malek');
    });

    setLink('#heroLinkedin', profile.linkedin_url);
    setLink('#heroGithub', profile.github_url);
    setLink('#heroEmail', profile.email ? 'mailto:' + profile.email : '');

    var contactEmail = document.getElementById('contactEmail');
    if (contactEmail && profile.email) {
      contactEmail.href = 'mailto:' + profile.email;
      contactEmail.textContent = profile.email;
    }

    var contactPhone = document.getElementById('contactPhone');
    if (contactPhone && profile.phone) {
      contactPhone.textContent = profile.phone;
      contactPhone.href = 'tel:' + String(profile.phone).replace(/[^+\d]/g, '');
    }

    var contactLocation = document.getElementById('contactLocation');
    if (contactLocation && location) contactLocation.textContent = location;

    var contactLinkedin = document.getElementById('contactLinkedin');
    if (contactLinkedin && profile.linkedin_url) {
      var linkedinUrl = safeUrl(profile.linkedin_url);
      if (linkedinUrl) {
        contactLinkedin.href = linkedinUrl;
        contactLinkedin.textContent = profile.linkedin_url.replace(/^https?:\/\//, '');
      }
    }

    var contactGithub = document.getElementById('contactGithub');
    if (contactGithub && profile.github_url) {
      var githubUrl = safeUrl(profile.github_url);
      if (githubUrl) {
        contactGithub.href = githubUrl;
        contactGithub.textContent = profile.github_url.replace(/^https?:\/\//, '');
      }
    }

    /* Footer links are shared by all pages, but do not all have IDs. Update
     * them by their existing destination rather than adding duplicate IDs. */
    document.querySelectorAll('.site-footer a[href^="mailto:"]').forEach(function (link) {
      if (!profile.email) return;
      link.href = 'mailto:' + profile.email;
      link.textContent = profile.email;
    });
    document.querySelectorAll('.site-footer a[href*="linkedin.com"]').forEach(function (link) {
      var url = safeUrl(profile.linkedin_url);
      if (!url) return;
      link.href = url;
      link.textContent = profile.linkedin_url.replace(/^https?:\/\//, '');
    });
    document.querySelectorAll('.site-footer a[href*="github.com"]').forEach(function (link) {
      var url = safeUrl(profile.github_url);
      if (!url) return;
      link.href = url;
      link.textContent = profile.github_url.replace(/^https?:\/\//, '');
    });

    if (window.portfolioSettings && window.portfolioSettings.apply) window.portfolioSettings.apply();
  }

  document.addEventListener('DOMContentLoaded', async function () {
    var client = window.portfolioSupabase;
    if (!client) return;

    try {
      var { data, error } = await client
        .from('profiles')
        .select('*')
        .eq('id', true)
        .maybeSingle();
      if (error) throw error;
      if (!data) return;
      if (data.photo_path && window.portfolioMedia) {
        data = (await window.portfolioMedia.hydrate([data], 'profile', [['photo_path', 'photo_url']]))[0];
      }

      window.portfolioContent = window.portfolioContent || {};
      window.portfolioContent.profile = data;
      apply(data);

      document.addEventListener('portfolio:langchange', function () {
        apply(data);
      });
    } catch (err) {
      /* Static content remains usable when the network or Supabase is down. */
      console.warn('Profile content could not be loaded.', err);
    }
  });
})();
