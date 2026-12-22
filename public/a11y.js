// ============================================================
// a11y.js — the floating accessibility control, bottom-right on
// every page. Holds the theme switch (moved here from the top
// toolbar), text zoom, and a manual phone/desktop layout preview
// toggle. Include once per page, anywhere:
//   <script src="/a11y.js"></script>
// ============================================================

(function () {
  const THEME_KEY = "clincog_theme";
  const ZOOM_KEY = "clincog_zoom";
  const LAYOUT_KEY = "clincog_layout";
  const ZOOM_STEPS = [0.85, 1, 1.15, 1.3, 1.45];

  // The chosen option takes --sun, as everywhere: yellow, or the patient's
  // colour on a case page.
  const css = `
  #ccg-fab-toggle{position:fixed;bottom:20px;right:20px;z-index:902;width:56px;height:56px;border-radius:50%;
    background:var(--ink,#1d1d1f);color:var(--ink-text,#fff);border:none;cursor:pointer;display:flex;align-items:center;justify-content:center;
    box-shadow:var(--shadow-md);transition:background .15s ease,color .15s ease;
    transform:translateZ(0);-webkit-transform:translateZ(0);-webkit-backface-visibility:hidden;backface-visibility:hidden;
    touch-action:manipulation;-webkit-tap-highlight-color:transparent;}
  #ccg-fab-toggle[aria-expanded="true"]{background:var(--sun,#ffc933);color:var(--sun-ink,#1d1d1f);}
  #ccg-fab-toggle:focus-visible{outline:3px solid var(--ink,#1d1d1f);outline-offset:3px;}
  #ccg-fab-toggle svg{width:26px;height:26px;}
  #ccg-fab-panel{position:fixed;bottom:90px;right:20px;z-index:901;width:min(360px,calc(100vw - 24px));box-sizing:border-box;background:var(--paper,#fff);
    color:var(--text-primary,#1d1d1f);border:3px solid var(--ink,#1d1d1f);border-radius:32px;padding:24px;
    box-shadow:var(--shadow-lg);display:none;font-family:var(--font-sans,Outfit,system-ui,sans-serif);
    transform:translateZ(0);-webkit-transform:translateZ(0);-webkit-backface-visibility:hidden;backface-visibility:hidden;
    max-height:calc(100dvh - 120px);overflow-y:auto;}
  #ccg-fab-panel.open{display:block;animation:ccg-fab-rise .18s ease both;}
  @keyframes ccg-fab-rise{from{opacity:0;transform:translateY(8px) translateZ(0)}to{opacity:1;transform:translateY(0) translateZ(0)}}
  @media (prefers-reduced-motion: reduce){#ccg-fab-panel.open{animation:none;}}
  .ccg-fab-row{margin-bottom:22px;}
  .ccg-fab-row:last-child{margin-bottom:0;}
  .ccg-fab-label{display:block;margin-bottom:10px;font-size:19px;font-weight:600;letter-spacing:-.02em;line-height:1.2;color:var(--text-primary,#1d1d1f);}
  .ccg-seg{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;}
  .ccg-seg button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;min-height:72px;padding:8px 4px;box-sizing:border-box;
    border:3px solid transparent;background:var(--mist,#f1f1f3);border-radius:18px;cursor:pointer;color:var(--text-primary,#1d1d1f);
    font:500 16px/1.1 var(--font-sans,Outfit,system-ui,sans-serif);transition:background .15s ease;touch-action:manipulation;}
  .ccg-seg button svg{width:22px;height:22px;}
  .ccg-seg button.active{background:var(--sun,#ffc933);color:var(--sun-ink,#1d1d1f);font-weight:600;}
  .ccg-seg button:focus-visible,.ccg-zoom-btn:focus-visible{outline:3px solid var(--ink,#1d1d1f);outline-offset:2px;}
  .ccg-zoom-row{display:grid;grid-template-columns:72px 1fr 72px;align-items:center;gap:8px;}
  .ccg-zoom-btn{height:56px;border-radius:18px;border:3px solid transparent;background:var(--mist,#f1f1f3);
    color:var(--text-primary,#1d1d1f);cursor:pointer;font:600 26px/1 var(--font-sans,Outfit,system-ui,sans-serif);display:flex;align-items:center;justify-content:center;
    touch-action:manipulation;}
  @media (hover:hover) and (pointer:fine){
    .ccg-seg button:hover,.ccg-zoom-btn:hover:not(:disabled){border-color:var(--ink,#1d1d1f);}
  }
  .ccg-zoom-btn:disabled{opacity:.4;cursor:not-allowed;}
  .ccg-zoom-val{font-size:24px;font-weight:600;letter-spacing:-.02em;text-align:center;}
  #ccg-fab-backdrop{position:fixed;inset:0;z-index:899;display:none;transform:translateZ(0);-webkit-transform:translateZ(0);
    touch-action:manipulation;}
  #ccg-fab-backdrop.open{display:block;}
  `;
  document.head.appendChild(Object.assign(document.createElement("style"), { textContent: css }));

  const backdrop = document.createElement("div");
  backdrop.id = "ccg-fab-backdrop";
  document.body.appendChild(backdrop);

  const toggle = document.createElement("button");
  toggle.id = "ccg-fab-toggle";
  toggle.type = "button";
  toggle.setAttribute("aria-label", "Accessibility and display options");
  toggle.setAttribute("aria-expanded", "false");
  toggle.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="8" r="1.4" fill="currentColor" stroke="none"/><path d="M7 11.5c1.5.7 3.2 1 5 1s3.5-.3 5-1M12 12.5V17M9.5 17l-1 3M14.5 17l1 3"/></svg>`;
  document.body.appendChild(toggle);

  const panel = document.createElement("div");
  panel.id = "ccg-fab-panel";
  panel.innerHTML = `
    <div class="ccg-fab-row">
      <span class="ccg-fab-label">Theme</span>
      <div class="ccg-seg" id="ccg-fab-theme" role="group" aria-label="Theme">
        <button type="button" data-mode="light" aria-label="Light theme">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>
          Light
        </button>
        <button type="button" data-mode="system" aria-label="System theme">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="14" rx="2"/><path d="M8 21h8M12 18v3"/></svg>
          Auto
        </button>
        <button type="button" data-mode="dark" aria-label="Dark theme">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8Z"/></svg>
          Dark
        </button>
      </div>
    </div>
    <div class="ccg-fab-row">
      <span class="ccg-fab-label">Text size</span>
      <div class="ccg-zoom-row">
        <button type="button" class="ccg-zoom-btn" id="ccg-zoom-out" aria-label="Decrease text size">−</button>
        <span class="ccg-zoom-val" id="ccg-zoom-val">100%</span>
        <button type="button" class="ccg-zoom-btn" id="ccg-zoom-in" aria-label="Increase text size">+</button>
      </div>
    </div>
    <div class="ccg-fab-row">
      <span class="ccg-fab-label">Layout preview</span>
      <div class="ccg-seg" id="ccg-fab-layout" role="group" aria-label="Layout">
        <button type="button" data-layout="auto" aria-label="Automatic layout">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18M3 12h18"/></svg>
          Auto
        </button>
        <button type="button" data-layout="desktop" aria-label="Desktop layout">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="14" rx="2"/><path d="M8 21h8M12 18v3"/></svg>
          Desktop
        </button>
        <button type="button" data-layout="phone" aria-label="Phone layout">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/></svg>
          Phone
        </button>
      </div>
    </div>
  `;
  document.body.appendChild(panel);

  // ---- open / close ----
  // Locking background scroll while the panel is open sidesteps the whole
  // class of mobile-browser rendering glitches that position:fixed panels
  // are prone to during scroll (the panel visually "cutting" and only
  // catching up once scrolling stops) - if the page can't scroll, there's
  // nothing for it to glitch against.
  let savedScrollY = 0;
  function closePanel() {
    if (!panel.classList.contains("open")) return; // Escape is pressed for other reasons too
    toggle.setAttribute("aria-expanded", "false");
    panel.classList.remove("open");
    backdrop.classList.remove("open");
    document.body.style.position = "";
    document.body.style.top = "";
    document.body.style.left = "";
    document.body.style.right = "";
    document.body.style.width = "";
    window.scrollTo({ top: savedScrollY, left: 0, behavior: "instant" });
  }
  function openPanel() {
    savedScrollY = window.scrollY;
    toggle.setAttribute("aria-expanded", "true");
    panel.classList.add("open");
    backdrop.classList.add("open");
    document.body.style.position = "fixed";
    document.body.style.top = `-${savedScrollY}px`;
    document.body.style.left = "0";
    document.body.style.right = "0";
    document.body.style.width = "100%";
  }
  toggle.addEventListener("click", (e) => {
    e.stopPropagation();
    panel.classList.contains("open") ? closePanel() : openPanel();
  });
  backdrop.addEventListener("click", closePanel);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closePanel(); });

  // ---- theme segment ----
  const themeButtons = panel.querySelectorAll("#ccg-fab-theme button");
  function paintTheme() {
    const pref = document.documentElement.getAttribute("data-theme-pref") || "system";
    themeButtons.forEach((b) => b.classList.toggle("active", b.dataset.mode === pref) ? b.setAttribute("aria-pressed", "true") : b.setAttribute("aria-pressed", "false"));
  }
  function applyTheme(pref) {
    const resolved = pref === "system"
      ? (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light")
      : pref;
    document.documentElement.setAttribute("data-theme", resolved);
    document.documentElement.setAttribute("data-theme-pref", pref);
    document.documentElement.style.colorScheme = resolved;
  }
  themeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      localStorage.setItem(THEME_KEY, btn.dataset.mode);
      applyTheme(btn.dataset.mode);
      paintTheme();
    });
  });
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
    if ((localStorage.getItem(THEME_KEY) || "system") === "system") applyTheme("system");
  });
  paintTheme();

  // ---- zoom ----
  const zoomVal = document.getElementById("ccg-zoom-val");
  const zoomOut = document.getElementById("ccg-zoom-out");
  const zoomIn = document.getElementById("ccg-zoom-in");
  function currentZoomIndex() {
    const saved = parseFloat(localStorage.getItem(ZOOM_KEY)) || 1;
    const idx = ZOOM_STEPS.indexOf(saved);
    return idx === -1 ? 1 : idx;
  }
  function paintZoom(idx) {
    zoomVal.textContent = Math.round(ZOOM_STEPS[idx] * 100) + "%";
    zoomOut.disabled = idx === 0;
    zoomIn.disabled = idx === ZOOM_STEPS.length - 1;
  }
  function setZoom(idx) {
    idx = Math.max(0, Math.min(ZOOM_STEPS.length - 1, idx));
    const value = ZOOM_STEPS[idx];
    document.documentElement.style.zoom = value;
    localStorage.setItem(ZOOM_KEY, value);
    paintZoom(idx);
  }
  zoomOut.addEventListener("click", () => setZoom(currentZoomIndex() - 1));
  zoomIn.addEventListener("click", () => setZoom(currentZoomIndex() + 1));
  paintZoom(currentZoomIndex());

  // ---- layout preview ----
  const layoutButtons = panel.querySelectorAll("#ccg-fab-layout button");
  function paintLayout() {
    const current = document.documentElement.getAttribute("data-force-layout") || "auto";
    layoutButtons.forEach((b) => b.classList.toggle("active", b.dataset.layout === current) ? b.setAttribute("aria-pressed", "true") : b.setAttribute("aria-pressed", "false"));
  }
  layoutButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const mode = btn.dataset.layout;
      localStorage.setItem(LAYOUT_KEY, mode);
      document.documentElement.setAttribute("data-force-layout", mode);
      paintLayout();
      window.dispatchEvent(new Event("ccg-layout-change"));
    });
  });
  paintLayout();
})();
