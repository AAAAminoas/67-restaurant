/**
 * 67餐厅 · 菜品详情页脚本 (js/dish-detail.js)
 * 解析 URL 参数 ?id=xxx，从 dishes.json 渲染菜肴文化渊源、主要原料与主厨建议
 */

document.addEventListener("DOMContentLoaded", async () => {
  const dishes = await App67.loadJSON("data/dishes.json");
  if (!Array.isArray(dishes) || !dishes.length) return;

  const params = new URLSearchParams(window.location.search);
  const dishId = params.get("id");
  const dish = dishes.find((item) => item.id === dishId) || dishes[0];

  document.title = `${dish.name} - 67餐厅`;
  const crumbEl = document.getElementById("detail-breadcrumb-name");
  if (crumbEl) crumbEl.textContent = dish.name;

  renderDishDetail(dish);
  renderRelatedDishes(dishes.filter((d) => d.id !== dish.id).slice(0, 3));
});

function renderDishDetail(dish) {
  const container = document.getElementById("dish-detail-container");
  if (!container) return;

  const isFav = App67.getFavorites().includes(dish.id);

  container.innerHTML = `
    <div class="detail-image-box">
      <img src="${dish.image}" alt="${App67.escapeHTML(dish.name)}">
    </div>
    <div class="detail-info">
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <span class="badge">${App67.escapeHTML(dish.badge)}</span>
        <span class="badge badge-gold">${App67.escapeHTML(dish.category)}</span>
        <span class="badge">${App67.formatSpicy(dish.spicy)}</span>
      </div>
      <h1>${App67.escapeHTML(dish.name)}</h1>
      <div class="detail-en">${App67.escapeHTML(dish.english)}</div>

      <div class="detail-price-bar">
        <div>
          <span class="price-tag">¥${dish.price}</span>
          <span class="price-unit">/ ${App67.escapeHTML(dish.unit)}</span>
        </div>
        <button type="button" id="detail-fav-btn" class="fav-btn ${isFav ? "active" : ""}">
          ${isFav ? "★ 已加入赏味清单" : "☆ 加入赏味清单"}
        </button>
      </div>

      <div class="detail-block">
        <h3>菜肴渊源与品牌传承</h3>
        <p>${App67.escapeHTML(dish.origin)}</p>
      </div>

      <div class="detail-block">
        <h3>严选主要原料</h3>
        <ul class="ingredients-list">
          ${(dish.ingredients || []).map((item) => `<li>• ${App67.escapeHTML(item)}</li>`).join("")}
        </ul>
      </div>

      <div class="chef-tip-box">
        <strong>主厨赏味建议：</strong>${App67.escapeHTML(dish.chefTip)}
      </div>
    </div>
  `;

  const favBtn = document.getElementById("detail-fav-btn");
  if (favBtn) {
    favBtn.addEventListener("click", () => {
      const added = App67.toggleFavorite(dish.id, dish.name);
      favBtn.classList.toggle("active", added);
      favBtn.textContent = added ? "★ 已加入赏味清单" : "☆ 加入赏味清单";
    });
  }
}

function renderRelatedDishes(list) {
  const container = document.getElementById("related-dishes-grid");
  if (!container) return;
  container.innerHTML = list
    .map(
      (dish) => `
      <article class="card">
        <div class="catalog-card-img">
          <img src="${dish.image}" alt="${App67.escapeHTML(dish.name)}" loading="lazy">
        </div>
        <div class="catalog-card-body">
          <span class="badge badge-gold">${App67.escapeHTML(dish.category)}</span>
          <h3>${App67.escapeHTML(dish.name)}</h3>
          <p>${App67.escapeHTML(dish.summary)}</p>
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span class="price-tag">¥${dish.price}</span>
            <a href="dish-detail.html?id=${encodeURIComponent(dish.id)}" class="btn btn-outline btn-sm">查看详情</a>
          </div>
        </div>
      </article>
    `
    )
    .join("");
}
