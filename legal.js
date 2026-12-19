/* ממלא את פרטי העסק מ-config.js בעמודים המשפטיים */
document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll("[data-c]").forEach(el => {
    const v = (CONFIG[el.dataset.c] || "").toString().trim();
    if (v) el.textContent = v;
    else { el.textContent = "להשלים"; el.className = "missing"; }
  });
  document.querySelectorAll("[data-wa]").forEach(a => { a.href = "https://wa.me/" + CONFIG.phone; a.textContent = CONFIG.phoneShown; });
  document.querySelectorAll("[data-mail]").forEach(a => {
    if (CONFIG.email) { a.href = "mailto:" + CONFIG.email; a.textContent = CONFIG.email; }
    else { a.removeAttribute("href"); a.textContent = "להשלים"; a.className = "missing"; }
  });
  document.title = document.title.replace("{shop}", CONFIG.shopName);
});
