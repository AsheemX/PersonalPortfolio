/* Article detail page: reads ?id= from the URL, renders that article
   from data/articles.json in the current language, plus related posts. */
document.addEventListener("DOMContentLoaded", function () {
  const container = document.getElementById("articleContent");
  const relatedWrap = document.getElementById("relatedArticles");
  if (!container) return;

  function lang() { return localStorage.getItem("am-lang") || "en"; }
  function readLabel() { return lang() === "ar" ? "اقرأ المقال" : "Read article"; }

  const params = new URLSearchParams(window.location.search);
  const id = params.get("id");

  function render(data) {
    const l = lang();
    const article = data.find(function (a) { return a.id === id; }) || data[0];
    if (!article) {
      container.innerHTML = "<p>Article not found.</p>";
      return;
    }
    document.title = article.title[l] + " — Asheem Malek";
    container.innerHTML =
      '<span class="chip">' + article.category[l] + "</span>" +
      '<h1 style="margin-top:14px">' + article.title[l] + "</h1>" +
      '<p class="section-lead" style="margin-bottom:28px">' + article.date + " · " + article.readTime[l] + "</p>" +
      article.content[l].map(function (p) { return "<p>" + p + "</p>"; }).join("");

    let related = data.filter(function (a) { return a.id !== article.id && a.categoryKey === article.categoryKey; });
    if (related.length === 0) related = data.filter(function (a) { return a.id !== article.id; }).slice(0, 2);

    relatedWrap.innerHTML = related.length
      ? '<h2 style="margin-top:48px">' + (l === "ar" ? "مقالات ذات صلة" : "Related articles") + "</h2>" +
        '<div class="blog-grid">' +
        related.map(function (a) {
          return (
            '<article class="blog-card"><h3>' + a.title[l] + "</h3><p>" + a.excerpt[l] + "</p>" +
            '<a class="link-more" href="article.html?id=' + a.id + '">' + readLabel() + "</a></article>"
          );
        }).join("") +
        "</div>"
      : "";
  }

  function showError() {
    container.innerHTML =
      '<p class="form-note">Could not load this article — if you opened this file directly from disk, run a local server (see README) or view it on your deployed site.</p>';
  }

  (async function () {
    // Prefer Supabase when configured; fall back to the bundled JSON data.
    if (window.portfolioArticles) {
      var rows = await window.portfolioArticles.loadPublished();
      if (rows && rows.length) {
        render(rows);
        const langBtn = document.querySelector("[data-lang-toggle]");
        if (langBtn) langBtn.addEventListener("click", function () { render(rows); });
        return;
      }
    }
    try {
      var response = await fetch("data/articles.json");
      var data = await response.json();
      render(data);
      const langBtn = document.querySelector("[data-lang-toggle]");
      if (langBtn) langBtn.addEventListener("click", function () { render(data); });
    } catch (err) {
      showError();
    }
  })();
});
