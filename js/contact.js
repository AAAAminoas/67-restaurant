/**
 * 67餐厅 · 联系方式与预订页脚本 (js/contact.js)
 * 负责：从 site-info.json 渲染门店名片与营业时间、处理在线订座表单与留言建议板
 */

document.addEventListener("DOMContentLoaded", async () => {
  const info = await App67.loadJSON("data/site-info.json");
  if (info && info.contact) {
    renderContactInfo(info.contact);
  }

  initReservationForm();
  initGuestbook();
});

function renderContactInfo(contact) {
  const cardList = document.getElementById("contact-card-list");
  if (cardList) {
    cardList.innerHTML = `
      <li><strong>门店地址</strong>${App67.escapeHTML(contact.address)}</li>
      <li><strong>预订座机</strong>${App67.escapeHTML(contact.phone)}</li>
      <li><strong>贵宾专线</strong>${App67.escapeHTML(contact.mobile)}</li>
      <li><strong>官方微信</strong>${App67.escapeHTML(contact.wechat)}</li>
      <li><strong>电子邮箱</strong>${App67.escapeHTML(contact.email)}</li>
    `;
  }

  const hoursList = document.getElementById("contact-hours-list");
  if (hoursList && Array.isArray(contact.hours)) {
    hoursList.innerHTML = contact.hours
      .map((h) => `<li><strong>${App67.escapeHTML(h.label)}：</strong>${App67.escapeHTML(h.time)}</li>`)
      .join("");
  }

  const transportList = document.getElementById("contact-transport-list");
  if (transportList && Array.isArray(contact.transport)) {
    transportList.innerHTML = contact.transport
      .map((t) => `<li>• ${App67.escapeHTML(t)}</li>`)
      .join("");
  }
}

function initReservationForm() {
  const form = document.getElementById("reservation-form");
  if (!form) return;

  const currentUser = App67.getCurrentUser();
  const nameInput = document.getElementById("res-name");
  if (currentUser && nameInput && !nameInput.value) {
    nameInput.value = currentUser.username;
  }

  const dateInput = document.getElementById("res-date");
  if (dateInput && !dateInput.value) {
    const today = new Date().toISOString().split("T")[0];
    dateInput.value = today;
    dateInput.min = today;
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("res-name").value.trim();
    const phone = document.getElementById("res-phone").value.trim();
    const date = document.getElementById("res-date").value;
    const period = document.getElementById("res-period").value;
    const guests = document.getElementById("res-guests").value;
    const budgetEl = document.getElementById("res-budget");
    const budget = budgetEl ? budgetEl.value : "未指定";
    const note = document.getElementById("res-note").value.trim();
    const errEl = document.getElementById("res-error");

    if (!name || name.length < 2) {
      errEl.textContent = "请输入您的真实称呼（至少 2 个字）。";
      return;
    }
    if (!/^1\d{10}$/.test(phone)) {
      errEl.textContent = "请输入有效的 11 位手机号码，便于门店确认席位。";
      return;
    }
    if (!date) {
      errEl.textContent = "请选择预计到店日期。";
      return;
    }
    if (!note) {
      errEl.textContent = "按会员预约须知，请明确填写食材忌口（如无忌口请填写“无”）。";
      return;
    }

    errEl.textContent = "";
    const record = {
      id: Date.now(),
      name,
      phone,
      date,
      period,
      guests,
      budget,
      note,
      createdAt: new Date().toLocaleString()
    };

    const existing = JSON.parse(localStorage.getItem(App67.STORAGE_KEYS.RESERVATIONS) || "[]");
    existing.unshift(record);
    localStorage.setItem(App67.STORAGE_KEYS.RESERVATIONS, JSON.stringify(existing.slice(0, 10)));

    App67.showToast(`预订提交成功！已记录 ${name}（${budget} / 忌口：${note}）`);
    form.reset();
    if (dateInput) dateInput.value = new Date().toISOString().split("T")[0];
  });
}

function initGuestbook() {
  const form = document.getElementById("guestbook-form");
  const listEl = document.getElementById("guestbook-list");
  if (!form || !listEl) return;

  const defaultMessages = [
    {
      author: "苏小姐",
      time: "2026-01-05 19:20",
      content: "上周末带父母来吃东坡肉和蟹粉狮子头，长辈非常满意，希望以后能推出更多季节限定汤品！"
    },
    {
      author: "赵同学",
      time: "2026-01-08 13:45",
      content: "67餐厅的古法酸梅汤和桂花拉糕太惊艳了，环境也很适合和朋友聊天小聚。"
    }
  ];

  function getMessages() {
    try {
      const saved = JSON.parse(localStorage.getItem(App67.STORAGE_KEYS.MESSAGES) || "null");
      return Array.isArray(saved) && saved.length ? saved : defaultMessages;
    } catch {
      return defaultMessages;
    }
  }

  function renderMessages() {
    const msgs = getMessages();
    listEl.innerHTML = msgs
      .map(
        (m) => `
        <div class="guestbook-item">
          <div class="guestbook-meta">
            <strong>${App67.escapeHTML(m.author)}</strong>
            <span>${App67.escapeHTML(m.time)}</span>
          </div>
          <p>${App67.escapeHTML(m.content)}</p>
        </div>
      `
      )
      .join("");
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const authorInput = document.getElementById("msg-author");
    const contentInput = document.getElementById("msg-content");
    const errEl = document.getElementById("msg-error");

    const author = authorInput.value.trim() || "匿名食客";
    const content = contentInput.value.trim();

    if (content.length < 5) {
      errEl.textContent = "留言建议内容请不少于 5 个字。";
      return;
    }

    errEl.textContent = "";
    const msgs = getMessages();
    msgs.unshift({
      author,
      time: new Date().toLocaleString(),
      content
    });
    localStorage.setItem(App67.STORAGE_KEYS.MESSAGES, JSON.stringify(msgs.slice(0, 20)));
    contentInput.value = "";
    renderMessages();
    App67.showToast("感谢您的宝贵留言，67餐厅将持续精进！");
  });

  renderMessages();
}
