/* ממלא את פרטי העסק מ-config.js בעמודים המשפטיים */
try { Object.assign(CONFIG, Object.fromEntries(Object.entries(JSON.parse(localStorage.getItem("settings")) || {}).filter(([k, v]) => v !== ""))); } catch (e) {}
applyTheme(CONFIG);
function fillLegal() {
  document.querySelectorAll("[data-c]").forEach(el => {
    const v = (CONFIG[el.dataset.c] || "").toString().trim();
    if (v) { el.textContent = v; el.className = ""; }
    else { el.textContent = "להשלים"; el.className = "missing"; }
  });
  document.querySelectorAll("[data-wa]").forEach(a => { a.href = "https://wa.me/" + CONFIG.phone; a.textContent = CONFIG.phoneShown; });
  document.querySelectorAll("[data-mail]").forEach(a => {
    if (CONFIG.email) { a.href = "mailto:" + CONFIG.email; a.textContent = CONFIG.email; a.className = ""; }
    else { a.removeAttribute("href"); a.textContent = "להשלים"; a.className = "missing"; }
  });
  document.title = document.title.replace("{shop}", CONFIG.shopName);
}
document.addEventListener("DOMContentLoaded", () => {
  fillLegal();
  if (CONFIG.apiUrl) fetch(CONFIG.apiUrl).then(r => r.json()).then(d => {
    if (!d.settings) return;
    try { localStorage.setItem("settings", JSON.stringify(d.settings)); } catch (e) {}
    Object.entries(d.settings).forEach(([k, v]) => { if (v !== "") CONFIG[k] = v; });
    applyTheme(CONFIG); fillLegal();
  }).catch(() => {});
});
