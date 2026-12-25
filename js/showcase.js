/**
 * 67餐厅 · 招牌菜品 3D 滚轮景深赏味展台 (js/showcase.js)
 * 交互说明：
 * - 鼠标悬停在展台区域时，每向下/向上滑动一次滚轮，即由远及近放出下一道/上一道招牌菜；
 * - 到达第一道继续上滑、或最后一道继续下滑时，自动放行页面正常滚动，不卡死浏览；
 * - 同时支持键盘方向键、左右切换按钮、底部菜名直达与触屏滑动。
 */

document.addEventListener("DOMContentLoaded", async () => {
  const stageRoot = document.getElementById("dish-depth-showcase");
  if (!stageRoot) return;

  const dishes = await App67.loadJSON("data/dishes.json");
  if (!Array.isArray(dishes) || !dishes.length) return;

  initDepthShowcase(stageRoot, dishes);
});

function initDepthShowcase(root, dishes) {
  const viewport = root.querySelector(".depth-stage-viewport");
  const dotsBar = document.getElementById("depth-dots-bar");
  const prevBtn = root.querySelector(".depth-nav-prev");
  const nextBtn = root.querySelector(".depth-nav-next");

  if (!viewport) return;

  let activeIndex = 0;
  let isLocked = false;
  const WHEEL_COOLDOWN = 560;

  // 1. 渲染全部招牌菜品 3D 卡片
  viewport.innerHTML = dishes
    .map((dish, idx) => {
      const numStr = String(idx + 1).padStart(2, "0");
      const totalStr = String(dishes.length).padStart(2, "0");
      const ingredientsHtml = (dish.ingredients || [])
        .map((ing) => `<span class="depth-ing-chip">${App67.escapeHTML(ing)}</span>`)
        .join("");

      return `
        <article class="depth-slide" data-index="${idx}" aria-hidden="${idx !== 0}">
          <div class="depth-dish-hero">
            <img src="${dish.image}" alt="${App67.escapeHTML(dish.name)}">
            <div class="depth-dish-vignette"></div>
            <div class="depth-dish-badges">
              <span class="depth-seal-badge">${App67.escapeHTML(dish.badge)}</span>
              <span class="depth-cat-badge">${App67.escapeHTML(dish.category)} · ${App67.formatSpicy(dish.spicy)}</span>
            </div>
            <div class="depth-index-watermark">${numStr} / ${totalStr}</div>
          </div>

          <div class="depth-dish-placard">
            <div class="depth-placard-top">
              <div class="depth-title-group">
                <h3>${App67.escapeHTML(dish.name)}</h3>
                <span class="depth-title-en">${App67.escapeHTML(dish.english)}</span>
              </div>
              <div class="depth-price-box">
                <span class="depth-price-num">¥${dish.price}</span>
                <span class="depth-price-unit">/ ${App67.escapeHTML(dish.unit)}</span>
              </div>
            </div>

            <div class="depth-ingredients-row">
              <span class="depth-ing-label">严选食材</span>
              ${ingredientsHtml}
            </div>

            <div class="depth-placard-bottom">
              <p class="depth-summary-text">${App67.escapeHTML(dish.summary)}</p>
              <a href="dish-detail.html?id=${encodeURIComponent(dish.id)}" class="btn btn-gold btn-sm">查看菜肴渊源 →</a>
            </div>
          </div>
        </article>
      `;
    })
    .join("");

  // 2. 渲染底部快速切换菜名条
  if (dotsBar) {
    dotsBar.innerHTML = dishes
      .map(
        (dish, idx) =>
          `<button type="button" class="depth-dot-btn ${idx === 0 ? "active" : ""}" data-goto="${idx}">${String(idx + 1).padStart(2, "0")} ${App67.escapeHTML(dish.name)}</button>`
      )
      .join("");

    dotsBar.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-goto]");
      if (!btn) return;
      goTo(Number(btn.dataset.goto));
    });
  }

  const slides = Array.from(viewport.querySelectorAll(".depth-slide"));
  const dotBtns = dotsBar ? Array.from(dotsBar.querySelectorAll(".depth-dot-btn")) : [];

  function updateSlides() {
    slides.forEach((slide, idx) => {
      slide.classList.remove("state-far-back", "state-next", "state-active", "state-passed");
      if (idx < activeIndex) {
        slide.classList.add("state-passed");
        slide.setAttribute("aria-hidden", "true");
      } else if (idx === activeIndex) {
        slide.classList.add("state-active");
        slide.setAttribute("aria-hidden", "false");
      } else if (idx === activeIndex + 1) {
        slide.classList.add("state-next");
        slide.setAttribute("aria-hidden", "true");
      } else {
        slide.classList.add("state-far-back");
        slide.setAttribute("aria-hidden", "true");
      }
    });

    dotBtns.forEach((btn, idx) => {
      btn.classList.toggle("active", idx === activeIndex);
    });

    if (prevBtn) prevBtn.disabled = activeIndex === 0;
    if (nextBtn) nextBtn.disabled = activeIndex === dishes.length - 1;
  }

  function goTo(nextIdx) {
    const clamped = Math.max(0, Math.min(dishes.length - 1, nextIdx));
    if (clamped === activeIndex) return;
    activeIndex = clamped;
    updateSlides();
  }

  function step(delta) {
    if (isLocked) return;
    const target = activeIndex + delta;
    if (target < 0 || target >= dishes.length) return;
    isLocked = true;
    goTo(target);
    setTimeout(() => {
      isLocked = false;
    }, WHEEL_COOLDOWN);
  }

  // 3. 核心：鼠标滚轮每滑一下，由远及近放出一道菜
  root.addEventListener(
    "wheel",
    (e) => {
      const dy = e.deltaY;
      if (Math.abs(dy) < 8) return;

      // 首道继续上滑 或 末道继续下滑 -> 放行整个页面滚动
      if (dy < 0 && activeIndex === 0) return;
      if (dy > 0 && activeIndex === dishes.length - 1) return;

      e.preventDefault();
      step(dy > 0 ? 1 : -1);
    },
    { passive: false }
  );

  // 4. 左右按钮与键盘支持
  if (prevBtn) prevBtn.addEventListener("click", () => step(-1));
  if (nextBtn) nextBtn.addEventListener("click", () => step(1));

  root.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown" || e.key === "ArrowRight") {
      e.preventDefault();
      step(1);
    } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
      e.preventDefault();
      step(-1);
    }
  });

  // 5. 触屏上下滑动支持
  let touchStartY = 0;
  root.addEventListener("touchstart", (e) => {
    touchStartY = e.touches[0].clientY;
  });
  root.addEventListener("touchend", (e) => {
    const diff = touchStartY - e.changedTouches[0].clientY;
    if (Math.abs(diff) > 40) {
      step(diff > 0 ? 1 : -1);
    }
  });

  updateSlides();
}
