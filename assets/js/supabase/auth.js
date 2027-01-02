/* Authentication and administrator checks shared by the public site and the
 * admin dashboard. All checks are enforced in Supabase by RLS; this module is
 * only a convenience layer on top of the API. */
(function () {
  function db() {
    return window.portfolioSupabase;
  }

  async function getSession() {
    const client = db();
    if (!client) return null;
    try {
      const { data, error } = await client.auth.getSession();
      if (error || !data) return null;
      return data.session;
    } catch (err) {
      return null;
    }
  }

  async function getUser() {
    const session = await getSession();
    return session ? session.user : null;
  }

  /* True only when the signed-in user is listed in public.admin_users. */
  async function isAdmin() {
    const client = db();
    if (!client) return false;
    const user = await getUser();
    if (!user) return false;
    const { data, error } = await client
      .from('admin_users')
      .select('user_id')
      .eq('user_id', user.id)
      .maybeSingle();
    return !error && !!data;
  }

  async function signIn(email, password) {
    const client = db();
    if (!client) throw new Error('Supabase is not configured yet.');
    return client.auth.signInWithPassword({ email: email.trim(), password: password });
  }

  async function signOut() {
    const client = db();
    if (!client) return { error: null };
    return client.auth.signOut();
  }

  window.portfolioAuth = {
    getSession: getSession,
    getUser: getUser,
    isAdmin: isAdmin,
    signIn: signIn,
    signOut: signOut
  };
})();
