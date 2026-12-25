/**
 * 67餐厅 · 推荐主菜页脚本 (js/dishes.js)
 * 支持从 dishes.json 动态加载、菜系分类筛选、关键词搜索及赏味清单收藏
 */

document.addEventListener("DOMContentLoaded", async () => {
  const dishes = await App67.loadJSON("data/dishes.json");
  if (!Array.isArray(dishes)) return;

  let currentCategory = "全部";
  let currentKeyword = "";

  const tabsContainer = document.getElementById("dish-category-tabs");
  const searchInput = document.getElementById("dish-search-input");
  const listContainer = document.getElementById("dishes-list");
  const countEl = document.getElementById("dishes-count");

  // 动态提取所有菜系分类
  const categories = ["全部", ...new Set(dishes.map((d) => d.category)), "我的赏味清单"];
  if (tabsContainer) {
    tabsContainer.innerHTML = categories
      .map(
        (cat) =>
          `<button type="button" class="filter-btn ${cat === "全部" ? "active" : ""}" data-category="${App67.escapeHTML(cat)}">${App67.escapeHTML(cat)}</button>`
      )
      .join("");

    tabsContainer.addEventListener("click", (e) => {
      const btn = e.target.closest(".filter-btn");
      if (!btn) return;
      currentCategory = btn.dataset.category;
      tabsContainer.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      renderList();
    });
  }

  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      currentKeyword = e.target.value.trim().toLowerCase();
      renderList();
    });
  }

  function renderList() {
    const favorites = App67.getFavorites();
    const filtered = dishes.filter((dish) => {
      if (currentCategory === "我的赏味清单" && !favorites.includes(dish.id)) {
        return false;
      }
      if (currentCategory !== "全部" && currentCategory !== "我的赏味清单" && dish.category !== currentCategory) {
        return false;
      }
      if (currentKeyword) {
        const haystack = [dish.name, dish.category, dish.summary, dish.origin, ...(dish.ingredients || [])]
          .join(" ")
          .toLowerCase();
        return haystack.includes(currentKeyword);
      }
      return true;
    });

    if (countEl) {
      countEl.textContent = `当前共展示 ${filtered.length} 道招牌中式主菜`;
    }

    if (!filtered.length) {
      listContainer.innerHTML = `<div class="empty-state">暂未找到符合条件的菜肴，请尝试切换分类或清空搜索词。</div>`;
      return;
    }

    listContainer.innerHTML = filtered
      .map((dish) => {
        const isFav = favorites.includes(dish.id);
        const topIngredients = (dish.ingredients || []).slice(0, 3);
        return `
          <article class="dish-rich-card">
            <div class="dish-rich-media">
              <img src="${dish.image}" alt="${App67.escapeHTML(dish.name)}" loading="lazy">
              <span class="dish-card-badge">${App67.escapeHTML(dish.badge)}</span>
            </div>
            <div class="dish-rich-body">
              <div>
                <div class="dish-meta-row">
                  <span class="badge badge-gold">${App67.escapeHTML(dish.category)}</span>
                  <span class="badge">${App67.formatSpicy(dish.spicy)}</span>
                </div>
                <h3>${App67.escapeHTML(dish.name)}</h3>
                <p class="dish-origin-snippet">${App67.escapeHTML(dish.summary)}</p>
                <div class="ingredient-chips">
                  ${topIngredients.map((ing) => `<span class="ingredient-chip">${App67.escapeHTML(ing)}</span>`).join("")}
                </div>
              </div>
              <div class="dish-rich-actions">
                <div>
                  <span class="price-tag">¥${dish.price}</span>
                  <span class="price-unit">/ ${App67.escapeHTML(dish.unit)}</span>
                </div>
                <div style="display:flex;gap:8px;align-items:center;">
                  <button type="button" class="fav-btn ${isFav ? "active" : ""}" data-fav-id="${dish.id}" data-fav-name="${App67.escapeHTML(dish.name)}">
                    ${isFav ? "★ 已收藏" : "☆ 收藏"}
                  </button>
                  <a href="dish-detail.html?id=${encodeURIComponent(dish.id)}" class="btn btn-primary btn-sm">详情溯源</a>
                </div>
              </div>
            </div>
          </article>
        `;
      })
      .join("");
  }

  listContainer.addEventListener("click", (e) => {
    const favBtn = e.target.closest("[data-fav-id]");
    if (!favBtn) return;
    App67.toggleFavorite(favBtn.dataset.favId, favBtn.dataset.favName);
    renderList();
  });

  renderList();
});
