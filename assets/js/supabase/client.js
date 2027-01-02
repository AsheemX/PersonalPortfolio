/* Creates the shared Supabase client, or leaves it null when the project is
 * not configured yet. Public pages rely on the null case to keep showing the
 * static fallback content. */
(function () {
  const cfg = window.SUPABASE_CONFIG || {};
  const configured =
    typeof window.supabase !== 'undefined' &&
    !!cfg.url &&
    cfg.url.indexOf('YOUR-PROJECT') === -1 &&
    !!cfg.anonKey &&
    cfg.anonKey.indexOf('YOUR_SUPABASE') === -1;

  window.portfolioSupabase = configured
    ? window.supabase.createClient(cfg.url, cfg.anonKey)
    : null;
})();
