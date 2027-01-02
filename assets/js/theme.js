/* Light/Dark theme toggle — persists via localStorage, applies on every page.
 * Storage can be unavailable (private mode, blocked cookies, file://), so all
 * reads and writes are guarded: the toggle must keep working either way. */
(function () {
  const STORAGE_KEY = "am-theme";
  const root = document.documentElement;

  function readStored(key) {
    try { return window.localStorage.getItem(key); } catch (e) { return null; }
  }
  function writeStored(key, value) {
    try { window.localStorage.setItem(key, value); } catch (e) { /* ignore */ }
  }

  function applyTheme(theme) {
    if (theme === "dark") {
      root.setAttribute("data-theme", "dark");
    } else {
      root.removeAttribute("data-theme");
    }
    const btn = document.querySelector("[data-theme-toggle]");
    if (btn) btn.setAttribute("aria-pressed", String(theme === "dark"));
  }

  applyTheme(readStored(STORAGE_KEY) || "light");

  document.addEventListener("DOMContentLoaded", function () {
    const btn = document.querySelector("[data-theme-toggle]");
    if (!btn) return;
    btn.addEventListener("click", function () {
      const current = root.getAttribute("data-theme") === "dark" ? "dark" : "light";
      const next = current === "dark" ? "light" : "dark";
      applyTheme(next);
      writeStored(STORAGE_KEY, next);
    });
  });
})();
