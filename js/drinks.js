/**
 * 67餐厅 · 酒水饮料页脚本 (js/drinks.js)
 * 从 drinks.json 加载饮品供给与价格，支持分类筛选与价格排序
 */

document.addEventListener("DOMContentLoaded", async () => {
  const drinks = await App67.loadJSON("data/drinks.json");
  if (!Array.isArray(drinks)) return;

  let currentCat = "全部";
  let sortMode = "default";

  const tabsEl = document.getElementById("drink-category-tabs");
  const sortEl = document.getElementById("drink-sort-select");
  const gridEl = document.getElementById("drinks-grid");

  const categories = ["全部", ...new Set(drinks.map((d) => d.category))];
  if (tabsEl) {
    tabsEl.innerHTML = categories
      .map(
        (cat) =>
          `<button type="button" class="filter-btn ${cat === "全部" ? "active" : ""}" data-cat="${App67.escapeHTML(cat)}">${App67.escapeHTML(cat)}</button>`
      )
      .join("");

    tabsEl.addEventListener("click", (e) => {
      const btn = e.target.closest(".filter-btn");
      if (!btn) return;
      currentCat = btn.dataset.cat;
      tabsEl.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      render();
    });
  }

  if (sortEl) {
    sortEl.addEventListener("change", (e) => {
      sortMode = e.target.value;
      render();
    });
  }

  function render() {
    let list = drinks.filter((d) => currentCat === "全部" || d.category === currentCat);
    if (sortMode === "asc") {
      list = [...list].sort((a, b) => a.price - b.price);
    } else if (sortMode === "desc") {
      list = [...list].sort((a, b) => b.price - a.price);
    }

    gridEl.innerHTML = list
      .map(
        (item) => `
        <article class="card">
          <div class="catalog-card-img">
            <img src="${item.image}" alt="${App67.escapeHTML(item.name)}" loading="lazy">
            <span class="temp-pill">${App67.escapeHTML(item.temp)}</span>
          </div>
          <div class="catalog-card-body">
            <span class="badge badge-gold">${App67.escapeHTML(item.category)}</span>
            <h3>${App67.escapeHTML(item.name)}</h3>
            <p>${App67.escapeHTML(item.description)}</p>
            <div class="pairing-note"><strong>佐餐推荐：</strong>${App67.escapeHTML(item.pairing)}</div>
            <div style="display:flex;justify-content:space-between;align-items:baseline;">
              <div>
                <span class="price-tag">¥${item.price}</span>
                <span class="price-unit">/ ${App67.escapeHTML(item.unit)}</span>
              </div>
              <span class="badge">堂食供应</span>
            </div>
          </div>
        </article>
      `
      )
      .join("");
  }

  render();
});
