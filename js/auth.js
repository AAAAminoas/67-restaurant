/**
 * 67餐厅 · 会员登录与注册页脚本 (js/auth.js)
 * 支持登录/注册切换、表单校验与基于 localStorage 的会员持久化
 */

document.addEventListener("DOMContentLoaded", () => {
  const tabs = document.querySelectorAll(".auth-tab");
  const forms = document.querySelectorAll(".auth-form");
  const statusWrap = document.getElementById("auth-logged-in");
  const formsWrap = document.getElementById("auth-forms-wrap");

  function refreshView() {
    const user = App67.getCurrentUser();
    if (user && statusWrap && formsWrap) {
      formsWrap.style.display = "none";
      statusWrap.style.display = "block";
      document.getElementById("logged-username").textContent = user.username;
      document.getElementById("logged-phone").textContent = user.phone || "未绑定手机";
    } else if (statusWrap && formsWrap) {
      formsWrap.style.display = "block";
      statusWrap.style.display = "none";
    }
  }

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const target = tab.dataset.target;
      tabs.forEach((t) => t.classList.remove("active"));
      forms.forEach((f) => f.classList.remove("active"));
      tab.classList.add("active");
      const targetForm = document.getElementById(target);
      if (targetForm) targetForm.classList.add("active");
    });
  });

  const loginForm = document.getElementById("login-form");
  if (loginForm) {
    loginForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const username = document.getElementById("login-username").value.trim();
      const password = document.getElementById("login-password").value;
      const errEl = document.getElementById("login-error");

      if (!username || !password) {
        errEl.textContent = "请填写账号与密码。";
        return;
      }

      const users = JSON.parse(localStorage.getItem(App67.STORAGE_KEYS.USERS) || "[]");
      const matched = users.find((u) => u.username === username && u.password === password);
      if (!matched) {
        errEl.textContent = "账号或密码错误，请核对或先注册新会员。";
        return;
      }

      errEl.textContent = "";
      localStorage.setItem(
        App67.STORAGE_KEYS.CURRENT_USER,
        JSON.stringify({ username: matched.username, phone: matched.phone })
      );
      App67.renderAuthSlot();
      App67.showToast(`欢迎回到 67餐厅，${matched.username}！`);
      refreshView();
    });
  }

  const regForm = document.getElementById("register-form");
  if (regForm) {
    regForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const username = document.getElementById("reg-username").value.trim();
      const phone = document.getElementById("reg-phone").value.trim();
      const password = document.getElementById("reg-password").value;
      const confirm = document.getElementById("reg-confirm").value;
      const errEl = document.getElementById("reg-error");

      if (username.length < 2 || username.length > 16) {
        errEl.textContent = "会员昵称长度需在 2 至 16 个字符之间。";
        return;
      }
      if (!/^1\d{10}$/.test(phone)) {
        errEl.textContent = "请输入正确的 11 位手机号码。";
        return;
      }
      if (password.length < 6) {
        errEl.textContent = "登录密码长度不能少于 6 位。";
        return;
      }
      if (password !== confirm) {
        errEl.textContent = "两次输入的密码不一致，请重新确认。";
        return;
      }

      const users = JSON.parse(localStorage.getItem(App67.STORAGE_KEYS.USERS) || "[]");
      if (users.some((u) => u.username === username)) {
        errEl.textContent = "该会员昵称已被注册，请更换一个昵称。";
        return;
      }

      errEl.textContent = "";
      users.push({ username, phone, password, createdAt: new Date().toISOString() });
      localStorage.setItem(App67.STORAGE_KEYS.USERS, JSON.stringify(users));
      localStorage.setItem(App67.STORAGE_KEYS.CURRENT_USER, JSON.stringify({ username, phone }));

      App67.renderAuthSlot();
      App67.showToast(`注册成功！欢迎加入 67餐厅，${username}`);
      regForm.reset();
      refreshView();
    });
  }

  const pageLogoutBtn = document.getElementById("page-logout-btn");
  if (pageLogoutBtn) {
    pageLogoutBtn.addEventListener("click", () => {
      App67.logout();
      refreshView();
    });
  }

  refreshView();
});
