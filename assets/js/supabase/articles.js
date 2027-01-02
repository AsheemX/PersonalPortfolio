/* Reads published articles from Supabase and normalises them to the shape the
 * existing blog/article templates use. Returns null only when Supabase is not
 * configured; a configured read failure is thrown so stale JSON is not shown. */
(function () {
  function paragraphs(value) {
    if (Array.isArray(value)) return value.map(function (line) { return String(line); }).filter(Boolean);
    return String(value || '')
      .split(/\n+/)
      .map(function (line) { return line.trim(); })
      .filter(Boolean);
  }

  function pair(en, ar) { return { en: en || '', ar: ar || '' }; }

  function normalise(row) {
    return {
      id: row.slug,
      categoryKey: row.category_key || '',
      category: pair(row.category_en, row.category_ar),
      date: row.published_at || '',
      readTime: pair('', ''),
      title: pair(row.title_en, row.title_ar),
      excerpt: pair(row.excerpt_en, row.excerpt_ar),
      content: { en: paragraphs(row.content_en), ar: paragraphs(row.content_ar) },
      cover_url: row.cover_url || '',
      cover_path: row.cover_path || '',
      tags: row.tags || [],
      metaTitle: pair(row.meta_title_en, row.meta_title_ar),
      metaDescription: pair(row.meta_description_en, row.meta_description_ar),
      sortOrder: row.sort_order || 0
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
        .order('sort_order', { ascending: true })
        .order('published_at', { ascending: false });
      if (error) throw error;
      var rows = data || [];
      if (rows.length && window.portfolioMedia) {
        rows = await window.portfolioMedia.hydrate(rows, 'articles', [['cover_path', 'cover_url']]);
      }
      return rows.map(normalise);
    } catch (err) {
      console.warn('Articles could not be loaded from Supabase.', err);
      throw err;
    }
  }

  window.portfolioArticles = {
    loadPublished: loadPublished,
    normalise: normalise,
    paragraphs: paragraphs
  };
})();
