/* Reads published articles from Supabase and normalises them to the shape the
 * existing blog/article templates already use. Returns null when Supabase is
 * not configured or the read fails, so the templates can fall back to
 * data/articles.json. */
(function () {
  function paragraphs(value) {
    return String(value || '')
      .split(/\n+/)
      .map(function (line) { return line.trim(); })
      .filter(Boolean);
  }

  function normalise(row) {
    return {
      id: row.slug,
      categoryKey: row.category_key || '',
      category: { en: row.category_en || '', ar: row.category_ar || '' },
      date: row.published_at || '',
      readTime: { en: '', ar: '' },
      title: { en: row.title_en || '', ar: row.title_ar || '' },
      excerpt: { en: row.excerpt_en || '', ar: row.excerpt_ar || '' },
      content: { en: paragraphs(row.content_en), ar: paragraphs(row.content_ar) },
      cover_url: row.cover_url || '',
      tags: row.tags || []
    };
  }

  async function loadPublished() {
    var client = window.portfolioSupabase;
    if (!client) return null;
    try {
      var { data, error } = await client
        .from('articles')
        .select('*')
        .eq('is_published', true)
        .order('published_at', { ascending: false });
      if (error) throw error;
      return (data || []).map(normalise);
    } catch (err) {
      console.warn('Articles could not be loaded from Supabase.', err);
      return null;
    }
  }

  window.portfolioArticles = { loadPublished: loadPublished };
})();
