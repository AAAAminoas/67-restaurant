/**
 * 67餐厅 · 品牌文化页脚本 (js/about.js)
 * 从 site-info.json 加载品牌故事全文、发展历程时间轴与雅致环境画廊
 */

document.addEventListener("DOMContentLoaded", async () => {
  const info = await App67.loadJSON("data/site-info.json");
  if (!info) return;

  const storyEl = document.getElementById("about-story-paragraphs");
  if (storyEl && info.brand && Array.isArray(info.brand.storyFull)) {
    storyEl.innerHTML = info.brand.storyFull
      .map((p) => `<p>${App67.escapeHTML(p)}</p>`)
      .join("");
  }

  const timelineEl = document.getElementById("about-timeline");
  if (timelineEl && Array.isArray(info.milestones)) {
    timelineEl.innerHTML = info.milestones
      .map(
        (m) => `
        <div class="timeline-item">
          <div class="timeline-year">${App67.escapeHTML(m.year)}</div>
          <h4>${App67.escapeHTML(m.title)}</h4>
          <p>${App67.escapeHTML(m.desc)}</p>
        </div>
      `
      )
      .join("");
  }

  const galleryEl = document.getElementById("about-gallery");
  if (galleryEl && Array.isArray(info.gallery)) {
    galleryEl.innerHTML = info.gallery
      .map(
        (g) => `
        <article class="card gallery-card">
          <img src="${g.image}" alt="${App67.escapeHTML(g.title)}" loading="lazy">
          <div class="gallery-card-body">
            <h4>${App67.escapeHTML(g.title)}</h4>
            <p>${App67.escapeHTML(g.caption)}</p>
          </div>
        </article>
      `
      )
      .join("");
  }
});
