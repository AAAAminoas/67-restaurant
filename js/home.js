/**
 * 67餐厅 · 首页脚本 (js/home.js)
 * 动态加载 site-info.json、dishes.json、drinks.json、services.json 并渲染首页各板块
 */

document.addEventListener("DOMContentLoaded", async () => {
  const [siteInfo, dishes, drinks, services] = await Promise.all([
    App67.loadJSON("data/site-info.json"),
    App67.loadJSON("data/dishes.json"),
    App67.loadJSON("data/drinks.json"),
    App67.loadJSON("data/services.json")
  ]);

  if (siteInfo) {
    renderHighlights(siteInfo.highlights);
    renderBrandStory(siteInfo.brand);
    renderReviews(siteInfo.reviews);
  }

  if (Array.isArray(dishes)) {
    const featured = dishes.filter((d) => d.featured).slice(0, 6);
    renderFeaturedDishes(featured);
  }

  if (Array.isArray(drinks)) {
    renderMiniDrinks(drinks.slice(0, 3));
  }

  if (services && Array.isArray(services.desserts)) {
    renderMiniServices(services.desserts.slice(0, 2).concat(services.staples.slice(0, 1)));
  }
});

function renderHighlights(items) {
  const container = document.getElementById("home-stats");
  if (!container || !Array.isArray(items)) return;
  container.innerHTML = items
    .map(
      (item) => `
      <div class="stat-item">
        <div class="stat-number">${App67.escapeHTML(item.number)}</div>
        <div class="stat-label">${App67.escapeHTML(item.label)}</div>
      </div>
    `
    )
    .join("");
}

function renderBrandStory(brand) {
  const textEl = document.getElementById("home-story-short");
  if (textEl && brand && brand.storyShort) {
    textEl.textContent = brand.storyShort;
  }
}

function renderFeaturedDishes(dishes) {
  const container = document.getElementById("home-featured-dishes");
  if (!container) return;
  container.innerHTML = dishes
    .map(
      (dish) => `
      <article class="card">
        <div class="dish-card-img-wrap">
          <img src="${dish.image}" alt="${App67.escapeHTML(dish.name)}" loading="lazy">
          <span class="dish-card-badge">${App67.escapeHTML(dish.badge)}</span>
        </div>
        <div class="dish-card-body">
          <div class="dish-card-top">
            <h3 class="dish-card-title">${App67.escapeHTML(dish.name)}</h3>
            <span class="badge badge-gold">${App67.escapeHTML(dish.category)}</span>
          </div>
          <p class="dish-card-desc">${App67.escapeHTML(dish.summary)}</p>
          <div class="dish-card-footer">
            <div>
              <span class="price-tag">¥${dish.price}</span>
              <span class="price-unit">/ ${App67.escapeHTML(dish.unit)}</span>
            </div>
            <a href="dish-detail.html?id=${encodeURIComponent(dish.id)}" class="btn btn-outline btn-sm">查看渊源与原料</a>
          </div>
        </div>
      </article>
    `
    )
    .join("");
}

function renderMiniDrinks(drinks) {
  const container = document.getElementById("home-mini-drinks");
  if (!container) return;
  container.innerHTML = drinks
    .map(
      (d) => `
      <div class="mini-item">
        <img src="${d.image}" alt="${App67.escapeHTML(d.name)}" loading="lazy">
        <div class="mini-item-info">
          <h4>${App67.escapeHTML(d.name)}</h4>
          <p>${App67.escapeHTML(d.description)}</p>
        </div>
        <div class="price-tag">¥${d.price}</div>
      </div>
    `
    )
    .join("");
}

function renderMiniServices(items) {
  const container = document.getElementById("home-mini-services");
  if (!container) return;
  container.innerHTML = items
    .map(
      (item) => `
      <div class="mini-item">
        <img src="${item.image}" alt="${App67.escapeHTML(item.name)}" loading="lazy">
        <div class="mini-item-info">
          <h4>${App67.escapeHTML(item.name)}</h4>
          <p>${App67.escapeHTML(item.description)}</p>
        </div>
        <div class="price-tag">¥${item.price}</div>
      </div>
    `
    )
    .join("");
}

function renderReviews(reviews) {
  const container = document.getElementById("home-reviews");
  if (!container || !Array.isArray(reviews)) return;
  container.innerHTML = reviews
    .map(
      (r) => `
      <article class="review-card">
        <div class="review-stars">${"★".repeat(r.rating || 5)}</div>
        <p class="review-text">“${App67.escapeHTML(r.content)}”</p>
        <div class="review-author">—— ${App67.escapeHTML(r.author)}</div>
      </article>
    `
    )
    .join("");
}
