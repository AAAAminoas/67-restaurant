/**
 * 67餐厅 · 会员预约须知页脚本 (js/rules.js)
 * 从 data/rules.json 动态渲染会员制三条规约，并支持契约勾选签署与状态持久化
 */

document.addEventListener("DOMContentLoaded", async () => {
  const data = await App67.loadJSON("data/rules.json");
  if (!data) return;

  const leadEl = document.getElementById("rules-lead-text");
  if (leadEl && data.lead) {
    leadEl.textContent = data.lead;
  }

  const stackEl = document.getElementById("rules-stack");
  if (stackEl && Array.isArray(data.rules)) {
    stackEl.innerHTML = data.rules
      .map(
        (rule, index) => `
        <article class="rule-card" data-num="${App67.escapeHTML(rule.num)}">
          <div class="rule-num-column">
            <div class="rule-seal-num">${App67.escapeHTML(rule.num)}</div>
            <span class="rule-code">${App67.escapeHTML(rule.code)}</span>
          </div>
          <div class="rule-body">
            <div class="rule-head-row">
              <h2>${index + 1}. ${App67.escapeHTML(rule.title)}</h2>
              <span class="badge">${App67.escapeHTML(rule.tag)}</span>
            </div>
            <p class="rule-content">${App67.escapeHTML(rule.content)}</p>
            <div class="rule-highlight">✦ ${App67.escapeHTML(rule.highlight)}</div>
          </div>
        </article>
      `
      )
      .join("");
  }

  const pledgeCheckboxText = document.getElementById("pledge-checkbox-text");
  if (pledgeCheckboxText && data.pledgeCheckbox) {
    pledgeCheckboxText.textContent = data.pledgeCheckbox;
  }

  initPledgeInteraction();
});

function initPledgeInteraction() {
  const STORAGE_KEY = "r67_rules_agreed";
  const checkbox = document.getElementById("pledge-checkbox");
  const confirmBtn = document.getElementById("pledge-confirm-btn");
  const goReserveLink = document.getElementById("pledge-reserve-link");
  const stampEl = document.getElementById("pledge-stamp");
  const statusEl = document.getElementById("pledge-status-text");

  if (!checkbox || !confirmBtn) return;

  function applySignedState(signed) {
    if (signed) {
      checkbox.checked = true;
      if (stampEl) stampEl.classList.add("signed");
      if (goReserveLink) goReserveLink.style.display = "inline-flex";
      if (statusEl) statusEl.textContent = "您已签署 67餐厅 会员入席契约，请携带预算与忌口信息前往预约。";
      confirmBtn.textContent = "已签署入席契约";
    } else {
      if (stampEl) stampEl.classList.remove("signed");
      if (goReserveLink) goReserveLink.style.display = "none";
      if (statusEl) statusEl.textContent = "";
      confirmBtn.textContent = "签署契约并确认知悉";
    }
  }

  const alreadySigned = localStorage.getItem(STORAGE_KEY) === "true";
  applySignedState(alreadySigned);

  confirmBtn.addEventListener("click", () => {
    if (!checkbox.checked) {
      App67.showToast("请先勾选确认您已知悉并自愿遵守以上三条会员规约。");
      return;
    }
    localStorage.setItem(STORAGE_KEY, "true");
    applySignedState(true);
    App67.showToast("入席契约已生效！请前往预约页填写预算与忌口。");
  });

  checkbox.addEventListener("change", () => {
    if (!checkbox.checked) {
      localStorage.removeItem(STORAGE_KEY);
      applySignedState(false);
    }
  });
}
