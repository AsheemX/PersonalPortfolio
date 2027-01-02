/* Blog list page: fetches data/articles.json and renders searchable,
   filterable article cards in the current language. */
document.addEventListener("DOMContentLoaded", function () {
  const grid = document.getElementById("blogGrid");
  const catWrap = document.getElementById("blogCategories");
  const search = document.getElementById("blogSearch");
  const emptyMsg = document.getElementById("blogEmpty");
  if (!grid) return;

  let articles = [];
  let activeCategory = "all";

  function lang() { return localStorage.getItem("am-lang") || "en"; }
  function readLabel() { return lang() === "ar" ? "اقرأ المقال" : "Read article"; }

  function render() {
    const l = lang();
    const q = (search.value || "").trim().toLowerCase();
    const filtered = articles.filter(function (a) {
      const matchesCat = activeCategory === "all" || a.categoryKey === activeCategory;
      const matchesQ = !q || a.title[l].toLowerCase().indexOf(q) !== -1 || a.excerpt[l].toLowerCase().indexOf(q) !== -1;
      return matchesCat && matchesQ;
    });
    grid.innerHTML = filtered.map(function (a) {
      return (
        '<article class="blog-card">' +
        '<div class="placeholder-thumb"><span>' + a.category[l] + "</span></div>" +
        '<span class="blog-meta">' + a.date + " · " + a.readTime[l] + "</span>" +
        "<h3>" + a.title[l] + "</h3>" +
        "<p>" + a.excerpt[l] + "</p>" +
        '<a class="link-more" href="article.html?id=' + a.id + '">' + readLabel() + "</a>" +
        "</article>"
      );
    }).join("");
    if (emptyMsg) emptyMsg.hidden = filtered.length !== 0;
  }

  function renderCategories() {
    const l = lang();
    const seen = [];
    articles.forEach(function (a) { if (seen.indexOf(a.categoryKey) === -1) seen.push(a.categoryKey); });
    const cats = ["all"].concat(seen);
    catWrap.innerHTML = cats.map(function (key) {
      const match = articles.find(function (a) { return a.categoryKey === key; });
      const label = key === "all" ? (l === "ar" ? "الكل" : "All") : match.category[l];
      const active = key === activeCategory ? " is-active" : "";
      return '<button type="button" class="chip cat-chip' + active + '" data-cat="' + key + '">' + label + "</button>";
    }).join("");
    catWrap.querySelectorAll("[data-cat]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        activeCategory = btn.getAttribute("data-cat");
        renderCategories();
        render();
      });
    });
  }

  function start(data) {
    articles = data || [];
    renderCategories();
    render();
  }

  function showError() {
    grid.innerHTML =
      '<p class="form-note">Could not load articles — if you opened this file directly from disk, run a local server (see README) or view it on your deployed site.</p>';
  }

  (async function () {
    // Prefer Supabase when configured; fall back to the bundled JSON data.
    if (window.portfolioArticles) {
      var rows = await window.portfolioArticles.loadPublished();
      if (rows && rows.length) { start(rows); return; }
    }
    try {
      var response = await fetch("data/articles.json");
      start(await response.json());
    } catch (err) {
      showError();
    }
  })();

  if (search) search.addEventListener("input", render);

  const langBtn = document.querySelector("[data-lang-toggle]");
  if (langBtn) {
    langBtn.addEventListener("click", function () {
      if (articles.length) { renderCategories(); render(); }
    });
  }
});
