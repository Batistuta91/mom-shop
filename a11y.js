/* תפריט נגישות – משותף לכל עמודי האתר */
(function () {
  const KEY = "a11y";
  let s = {};
  try { s = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
  const root = document.documentElement;

  const css = `
  #a11yBtn{position:fixed;bottom:16px;left:16px;z-index:50;width:52px;height:52px;border-radius:50%;border:3px solid #fff;background:#0b3d6b;color:#fff;cursor:pointer;box-shadow:0 2px 8px #0005;display:grid;place-items:center}
  #a11yBtn svg{width:30px;height:30px}
  #a11yBtn:focus-visible,#a11yPanel button:focus-visible,#a11yPanel a:focus-visible{outline:3px solid #ffbf00;outline-offset:2px}
  #a11yPanel{position:fixed;bottom:78px;left:16px;z-index:50;width:min(300px,calc(100vw - 32px));background:#fff;color:#111;border:2px solid #0b3d6b;border-radius:14px;padding:14px;box-shadow:0 6px 24px #0004;font:16px/1.4 Assistant,Arial,sans-serif;direction:rtl}
  #a11yPanel[hidden]{display:none}
  #a11yPanel h2{font:700 20px Assistant,Arial,sans-serif;margin:0 0 10px}
  #a11yPanel .g{display:grid;grid-template-columns:1fr 1fr;gap:8px}
  #a11yPanel button{min-height:48px;border:1px solid #0b3d6b;background:#f1f6fb;color:#111;border-radius:10px;font:600 15px Assistant,Arial,sans-serif;cursor:pointer;padding:6px}
  #a11yPanel button[aria-pressed=true]{background:#0b3d6b;color:#fff}
  #a11yPanel .w{grid-column:1/-1}
  #a11yPanel a{display:block;margin-top:10px;color:#0b3d6b;font-weight:700}
  html.a11y-links a{text-decoration:underline!important;outline:1px dashed currentColor}
  html.a11y-font body,html.a11y-font body *{font-family:Arial,Helvetica,sans-serif!important;letter-spacing:.02em}
  html.a11y-still *,html.a11y-still *::before,html.a11y-still *::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}
  /* מצב כהה – אזור התמונות נשאר בהיר כדי שהתמונות ייראו בדיוק אותו דבר */
  html.a11y-dark{color-scheme:dark;--bg:#141a1a!important;--ink:#e6eeec!important;--soft:#1e2726!important;--line:#3a4847!important;
    --deep-ink:color-mix(in srgb,var(--deep) 30%,#fff)!important;--coral-ink:color-mix(in srgb,var(--coral) 45%,#fff)!important}
  html.a11y-dark body{background:var(--bg);color:var(--ink)}
  html.a11y-dark input,html.a11y-dark textarea,html.a11y-dark select{background:#1e2726!important;color:var(--ink)!important;border-color:var(--line)!important}
  html.a11y-dark .card.ed .abtns button,html.a11y-dark .stk button,html.a11y-dark .pal button,html.a11y-dark .qty button{background:#26302f!important;color:var(--ink)!important}
  html.a11y-dark :is(main,.panel) a:not(.cta):not(.wa):not(.missing){color:#8fd0ff}
  html.a11y-dark .missing{color:#b00020!important}
  html.a11y-dark .pic,html.a11y-dark .photo,html.a11y-dark .newcard{color-scheme:light}
  html.a11y-hc{--bg:#000!important;--ink:#fff!important;--soft:#000!important;--paper:#000!important;--deep:#000!important;--line:#fff!important;--coral:#ffe600!important;--gold:#ffe600!important}
  html.a11y-hc body,html.a11y-hc body *:not(svg):not(svg *):not(img){background-color:#000!important;color:#fff!important;border-color:#fff!important}
  html.a11y-hc a,html.a11y-hc a *{color:#ffe600!important}
  html.a11y-hc button{border:2px solid #fff!important}
  html.a11y-hc #a11yPanel button[aria-pressed=true]{background:#ffe600!important;color:#000!important}
  `;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  function apply() {
    root.classList.toggle("a11y-hc", !!s.hc);
    root.classList.toggle("a11y-dark", !!s.dark);
    root.classList.toggle("a11y-links", !!s.links);
    root.classList.toggle("a11y-font", !!s.font);
    root.classList.toggle("a11y-still", !!s.still);
    document.body.style.zoom = s.size ? String(1 + s.size * 0.15) : "";
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {}
    document.querySelectorAll("#a11yPanel [data-t]").forEach(b => b.setAttribute("aria-pressed", String(!!s[b.dataset.t])));
    const lbl = document.getElementById("a11ySize"); if (lbl) lbl.textContent = "גודל טקסט: " + (100 + (s.size || 0) * 15) + "%";
  }

  function build() {
    const btn = document.createElement("button");
    btn.id = "a11yBtn"; btn.type = "button";
    btn.setAttribute("aria-label", "תפריט נגישות"); btn.setAttribute("aria-expanded", "false"); btn.setAttribute("aria-controls", "a11yPanel");
    btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><circle cx="12" cy="4" r="2"/><path d="M20 8.5 14 9.4V13l2 7.5-1.9.5-2.1-6.6L9.9 21 8 20.5 10 13V9.4L4 8.5l.3-1.9 7.7 1 7.7-1z"/></svg>';
    const p = document.createElement("div");
    p.id = "a11yPanel"; p.hidden = true; p.setAttribute("role", "dialog"); p.setAttribute("aria-label", "תפריט נגישות");
    p.innerHTML = `<h2>נגישות</h2>
      <p id="a11ySize" aria-live="polite" style="margin:0 0 8px"></p>
      <div class="g">
        <button type="button" data-a="bigger">הגדלת טקסט</button>
        <button type="button" data-a="smaller">הקטנת טקסט</button>
        <button type="button" data-t="dark" aria-pressed="false">מצב כהה</button>
        <button type="button" data-t="hc" aria-pressed="false">ניגודיות גבוהה</button>
        <button type="button" data-t="links" aria-pressed="false">הדגשת קישורים</button>
        <button type="button" data-t="font" aria-pressed="false">גופן קריא</button>
        <button type="button" data-t="still" aria-pressed="false">עצירת אנימציות</button>
        <button type="button" data-a="reset" class="w">איפוס הגדרות</button>
      </div>
      <a href="accessibility.html">הצהרת נגישות</a>`;
    document.body.append(btn, p);

    const close = () => { p.hidden = true; btn.setAttribute("aria-expanded", "false"); };
    btn.addEventListener("click", () => { p.hidden = !p.hidden; btn.setAttribute("aria-expanded", String(!p.hidden)); if (!p.hidden) p.querySelector("button").focus(); });
    p.addEventListener("keydown", e => { if (e.key === "Escape") { close(); btn.focus(); } });
    p.addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.t) s[b.dataset.t] = !s[b.dataset.t];
      if (b.dataset.a === "bigger") s.size = Math.min(4, (s.size || 0) + 1);
      if (b.dataset.a === "smaller") s.size = Math.max(0, (s.size || 0) - 1);
      if (b.dataset.a === "reset") s = {};
      apply();
    });
    apply();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build); else build();
})();
