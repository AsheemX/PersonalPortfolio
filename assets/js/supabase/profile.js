/* Public profile loader.
 * Applies the Supabase profile row to the homepage hero and the contact page.
 * If Supabase is not configured or the row is empty, the existing static
 * content is left untouched. Re-applies on language changes so the database
 * values win over the translation dictionary for the fields it manages. */
(function () {
  function currentLang() {
    return document.documentElement.lang === 'ar' ? 'ar' : 'en';
  }

  function apply(profile) {
    var lang = currentLang();

    var name = document.querySelector('.hero-name');
    if (name && profile.full_name) name.textContent = profile.full_name;

    var role = document.querySelector('.hero-role');
    if (role) {
      var title = lang === 'ar' ? profile.title_ar : profile.title_en;
      if (title) role.textContent = title;
    }

    var photo = document.querySelector('.hero-photo');
    if (photo && profile.photo_url) photo.src = profile.photo_url;

    var heroLinkedin = document.getElementById('heroLinkedin');
    if (heroLinkedin && profile.linkedin_url) heroLinkedin.href = profile.linkedin_url;

    var heroGithub = document.getElementById('heroGithub');
    if (heroGithub && profile.github_url) heroGithub.href = profile.github_url;

    var heroEmail = document.getElementById('heroEmail');
    if (heroEmail && profile.email) heroEmail.href = 'mailto:' + profile.email;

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

    var contactLinkedin = document.getElementById('contactLinkedin');
    if (contactLinkedin && profile.linkedin_url) {
      contactLinkedin.href = profile.linkedin_url;
      contactLinkedin.textContent = profile.linkedin_url.replace(/^https?:\/\//, '');
    }

    var contactGithub = document.getElementById('contactGithub');
    if (contactGithub && profile.github_url) {
      contactGithub.href = profile.github_url;
      contactGithub.textContent = profile.github_url.replace(/^https?:\/\//, '');
    }

    var contactLocation = document.getElementById('contactLocation');
    if (contactLocation) {
      var location = lang === 'ar' ? profile.location_ar : profile.location_en;
      if (location) contactLocation.textContent = location;
    }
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

      window.portfolioContent = window.portfolioContent || {};
      window.portfolioContent.profile = data;

      apply(data);

      new MutationObserver(function () { apply(data); })
        .observe(document.documentElement, { attributes: true, attributeFilter: ['lang', 'dir'] });

      // Once the admin has entered a description in the database, show it on
      // the homepage instead of the bundled dictionary text.
      var isAr = currentLang() === 'ar';
      var short = isAr ? data.bio_short_ar : data.bio_short_en;
      var long = isAr ? data.bio_ar : data.bio_en;
      var tagline = isAr ? data.tagline_ar : data.tagline_en;
      if (short || long) {
        var intro = document.querySelector('#about-preview .section-lead');
        if (intro) intro.textContent = long || short;
      }
      if (tagline) {
        var heroTagline = document.querySelector('.hero-tagline');
        if (heroTagline) heroTagline.textContent = tagline;
      }
    } catch (err) {
      console.warn('Profile content could not be loaded.', err);
    }
  });
})();
