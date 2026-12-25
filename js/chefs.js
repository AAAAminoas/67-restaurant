/**
 * 67餐厅 · 厨师品牌页脚本 (js/chefs.js)
 * 从 chefs.json 动态渲染名厨团队的经历、造诣、代表菜品与荣誉资质
 */

document.addEventListener("DOMContentLoaded", async () => {
  const chefs = await App67.loadJSON("data/chefs.json");
  const container = document.getElementById("chefs-grid");
  if (!container || !Array.isArray(chefs)) return;

  container.innerHTML = chefs
    .map(
      (chef) => `
      <article class="chef-card">
        <div class="chef-photo">
          <img src="${chef.image}" alt="${App67.escapeHTML(chef.name)}" loading="lazy">
        </div>
        <div class="chef-body">
          <div>
            <div class="chef-name-row">
              <h3>${App67.escapeHTML(chef.name)}</h3>
              <span class="badge badge-gold">${App67.escapeHTML(chef.experience)}</span>
            </div>
            <div class="chef-title">${App67.escapeHTML(chef.title)}</div>
            <p class="chef-bio">${App67.escapeHTML(chef.bio)}</p>
            <ul class="chef-meta-list">
              <li><strong>擅长流派：</strong>${App67.escapeHTML(chef.specialty)}</li>
              <li><strong>代表名肴：</strong>${(chef.signatureDishes || []).map(App67.escapeHTML).join("、")}</li>
            </ul>
          </div>
          <div class="chef-honors">
            ${(chef.honors || []).map((h) => `<span class="badge">${App67.escapeHTML(h)}</span>`).join("")}
          </div>
        </div>
      </article>
    `
    )
    .join("");
});
