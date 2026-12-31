/**
 * 67餐厅 · 公共模块 (js/common.js)
 * 负责：JSON 数据加载、公共导航栏与页脚状态同步、会员登录状态、Toast 提示、收藏读写
 */

const App67 = (function () {
  const STORAGE_KEYS = {
    USERS: "r67_users",
    CURRENT_USER: "r67_current_user",
    FAVORITES: "r67_favorite_dishes",
    RESERVATIONS: "r67_reservations",
    MESSAGES: "r67_guestbook_messages"
  };

  /**
   * 异步读取独立 JSON 数据文件
   * 1. HTTP/HTTPS 环境下通过标准 fetch() 读取 data/*.json
   * 2. 若直接双击打开（file:// 协议）被浏览器 CORS 策略拦截，自动无缝降级到 js/data-fallback.js，
   *    确保任何电脑直接解压双击 index.html 都能 100% 正常显示与交互。
   * @param {string} path 相对路径，例如 'data/dishes.json'
   */
  async function loadJSON(path) {
    // 优先尝试标准 fetch 读取独立 JSON 文件（在 HTTP/Live Server 下直接成功）
    if (window.location.protocol !== "file:") {
      try {
        const response = await fetch(path);
        if (response.ok) {
          return await response.json();
        }
      } catch (error) {
        console.warn(`[67餐厅] fetch(${path}) 失败，尝试启用离线数据桥:`, error);
      }
    } else {
      // file:// 环境下仍先尝试 fetch（部分浏览器或配置允许），失败则静默使用离线兼容桥
      try {
        const response = await fetch(path);
        if (response.ok) {
          return await response.json();
        }
      } catch {
        // 浏览器拦截 file:// fetch，静默降级
      }
    }

    if (window.R67_OFFLINE_DATA && Object.prototype.hasOwnProperty.call(window.R67_OFFLINE_DATA, path)) {
      return window.R67_OFFLINE_DATA[path];
    }

    console.error(`[67餐厅] 无法加载数据 (${path})`);
    return null;
  }

  /**
   * 显示右下角轻提示 Toast
   */
  function showToast(message) {
    let toast = document.getElementById("app-toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "app-toast";
      toast.className = "toast";
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => {
      toast.classList.remove("show");
    }, 2800);
  }

  /**
   * 会员登录状态读写
   */
  function getCurrentUser() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function logout() {
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    renderAuthSlot();
    showToast("您已安全退出 67餐厅 会员账号");
  }

  /**
   * 心愿单收藏读写
   */
  function getFavorites() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.FAVORITES);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function toggleFavorite(dishId, dishName) {
    const list = getFavorites();
    const index = list.indexOf(dishId);
    let added = false;
    if (index === -1) {
      list.push(dishId);
      added = true;
      showToast(`已将「${dishName}」加入赏味清单`);
    } else {
      list.splice(index, 1);
      showToast(`已从赏味清单移除「${dishName}」`);
    }
    localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(list));
    return added;
  }

  /**
   * 生成辣度文字标识
   */
  function formatSpicy(level) {
    if (!level || level <= 0) return "不辣 · 清鲜";
    if (level === 1) return "微辣";
    if (level === 2) return "中辣 · 香辣";
    return "麻辣 · 川味";
  }

  /**
   * 初始化导航栏当前页高亮与移动端菜单展开
   */
  function initNavigation() {
    const currentPage = window.location.pathname.split("/").pop() || "index.html";
    document.querySelectorAll(".nav-links a").forEach((link) => {
      const href = link.getAttribute("href");
      if (href === currentPage || (currentPage === "dish-detail.html" && href === "dishes.html")) {
        link.classList.add("active");
      }
    });

    const toggleBtn = document.getElementById("nav-toggle");
    const navLinks = document.getElementById("nav-links");
    if (toggleBtn && navLinks) {
      toggleBtn.addEventListener("click", () => {
        navLinks.classList.toggle("open");
      });
    }
  }

  /**
   * 同步导航栏右侧的会员状态显示
   */
  function renderAuthSlot() {
    const slot = document.getElementById("auth-slot");
    if (!slot) return;
    const user = getCurrentUser();
    if (user) {
      slot.innerHTML = `
        <span class="user-pill">
          <span>尊享会员：${escapeHTML(user.username)}</span>
          <button type="button" class="logout-btn" id="header-logout-btn">退出</button>
        </span>
      `;
      const btn = document.getElementById("header-logout-btn");
      if (btn) btn.addEventListener("click", logout);
    } else {
      slot.innerHTML = `<a href="auth.html" class="user-pill">会员登录 / 注册</a>`;
    }
  }

  /**
   * 从 site-info.json 同步页脚联系信息
   */
  async function hydrateFooter() {
    const addrEl = document.getElementById("footer-address");
    const phoneEl = document.getElementById("footer-phone");
    const emailEl = document.getElementById("footer-email");
    if (!addrEl && !phoneEl) return;

    const info = await loadJSON("data/site-info.json");
    if (!info || !info.contact) return;
    if (addrEl) addrEl.textContent = info.contact.address;
    if (phoneEl) phoneEl.textContent = info.contact.phone;
    if (emailEl) emailEl.textContent = info.contact.email;
  }

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /**
   * 优雅的滚动渐现动效（宋韵慢、匀、柔入场）
   */
  function initScrollReveal() {
    const items = document.querySelectorAll(".reveal");
    if (!items.length) return;
    if (!("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    items.forEach((el) => observer.observe(el));
  }

  document.addEventListener("DOMContentLoaded", () => {
    initNavigation();
    renderAuthSlot();
    hydrateFooter();
    initScrollReveal();
  });

  return {
    STORAGE_KEYS,
    loadJSON,
    showToast,
    getCurrentUser,
    logout,
    getFavorites,
    toggleFavorite,
    formatSpicy,
    renderAuthSlot,
    escapeHTML
  };
})();
