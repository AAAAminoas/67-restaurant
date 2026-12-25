/**
 * 67餐厅 · 其他服务页脚本 (js/services.js)
 * 从 services.json 渲染餐后甜点、经典主食供应与包厢宴席定制模块
 */

document.addEventListener("DOMContentLoaded", async () => {
  const data = await App67.loadJSON("data/services.json");
  if (!data) return;

  renderFoodCards("desserts-grid", data.desserts || [], "餐后甜点");
  renderFoodCards("staples-grid", data.staples || [], "经典主食");
  renderBanquets("banquets-grid", data.banquets || []);

  // 模块快捷切换 Tab
  const tabBtns = document.querySelectorAll("[data-service-tab]");
  const panels = {
    all: ["section-desserts", "section-staples", "section-banquets"],
    desserts: ["section-desserts"],
    staples: ["section-staples"],
    banquets: ["section-banquets"]
  };

  tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.serviceTab;
      tabBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      const visibleIds = panels[target] || panels.all;
      ["section-desserts", "section-staples", "section-banquets"].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.style.display = visibleIds.includes(id) ? "" : "none";
      });
    });
  });
});

function renderFoodCards(containerId, items, categoryLabel) {
  const container = document.getElementById(containerId);
  if (!container) return;

  container.innerHTML = items
    .map(
      (item) => `
      <article class="card">
        <div class="catalog-card-img">
          <img src="${item.image}" alt="${App67.escapeHTML(item.name)}" loading="lazy">
          <span class="temp-pill">${App67.escapeHTML(item.tag)}</span>
        </div>
        <div class="catalog-card-body">
          <span class="badge badge-gold">${categoryLabel}</span>
          <h3>${App67.escapeHTML(item.name)}</h3>
          <p>${App67.escapeHTML(item.description)}</p>
          <div style="display:flex;justify-content:space-between;align-items:baseline;">
            <div>
              <span class="price-tag">¥${item.price}</span>
              <span class="price-unit">/ ${App67.escapeHTML(item.unit)}</span>
            </div>
            <span class="badge">现做现供</span>
          </div>
        </div>
      </article>
    `
    )
    .join("");
}

function renderBanquets(containerId, list) {
  const container = document.getElementById(containerId);
  if (!container) return;

  container.innerHTML = list
    .map(
      (item) => `
      <article class="banquet-card">
        <h3>${App67.escapeHTML(item.name)}</h3>
        <div class="banquet-cap">${App67.escapeHTML(item.capacity)}</div>
        <p>${App67.escapeHTML(item.features)}</p>
        <p style="color:var(--text-muted);font-size:0.84rem;">${App67.escapeHTML(item.booking)}</p>
        <a href="contact.html#reservation" class="btn btn-outline btn-sm" style="margin-top:8px;">预约咨询</a>
      </article>
    `
    )
    .join("");
}
