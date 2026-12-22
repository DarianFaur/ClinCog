// ============================================================
// studio-eval.js - "one job per screen" for the evaluation pages.
//
// Each step's questions are shown one at a time on a large stage:
//   - criteria (Present / Absent / Info lacking) are sorted into piles,
//   - scales are answered with big round buttons or number keys.
// The stage is a second view of the questions that are already in the
// page. It reads them through eval-focus.js and answers by clicking the
// real control, so every page keeps scoring, saving and reporting with
// its own code. "Show as a list" brings the original list back.
//
// Loaded last on the four *-eval.html pages.
// ============================================================
(function () {
  "use strict";
  const F = window.ClinCogEvalFocus;
  const caseId = (window.CLINCOG_SHELL || {}).activeCaseId;
  const me = ClinCog.MODULES.find((m) => m.id === caseId);
  if (!F || !me) return;
  const html = document.documentElement;
  const icon = (n, s) => ClinIcons.get(n, s || 22);
  const later = (fn, ms) => setTimeout(fn, ms || 0);
  const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
  const button = (cls, text) => { const b = el("button", cls, text); b.type = "button"; return b; };
  const viewNow = () => document.querySelector(".page.on, .page.active, .view.active");
  const LIST_KEY = "clincog_eval_list";   // "1" = this student prefers the list

  // Questions about suicide, self-harm or dying get a plain, quiet stage.
  const SENSITIVE = /suicid|self-?injur|self-?harm|better off dead|hurt(ing)? (my|your)self|kill(ed|ing)? (my|your)self|thoughts of death|end(ing)? (my|your) life|cut(ting)? (my|your)self|burn(ed|ing)? (my|your)self/i;

  // ---- the strip above every step ---------------------------------------
  // The page draws a side column per step: the step list, the live counts,
  // and cards with the case text and the interview. The column becomes a
  // strip, and the cards open as a sheet beside the questions.
  function strip(view) {
    const top = view.querySelector(".ctx-sticky-top");
    if (!top || top.querySelector(".se-id")) return;
    const id = el("div", "se-id");
    id.innerHTML = ClinPortrait.svg(me.id, { size: 64, decorative: true });
    id.append(el("strong", "", me.patient + ", " + me.age));
    top.prepend(id);
    top.querySelectorAll(".v-step").forEach((s) => {
      s.setAttribute("role", "button");
      s.tabIndex = 0;
      s.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); s.click(); } });
    });
    if (view.querySelector(".ctx-scroll-area")) {
      const b = button("btn btn-secondary btn-sm se-case");
      b.innerHTML = icon("book", 20) + "Case<span class=\"sr-only\"> text and your interview</span>";
      b.setAttribute("aria-expanded", "false");
      b.addEventListener("click", () => sheet(!html.classList.contains("se-sheet"), b));
      top.append(b);
      const area = view.querySelector(".ctx-scroll-area");
      const close = button("btn btn-primary btn-sm se-close", "Close");
      close.addEventListener("click", () => sheet(false));
      const head = el("div", "se-sheet-head");
      head.append(el("h2", "", me.patient + "’s case"), close);
      area.prepend(head);
      area.setAttribute("role", "region");
      area.setAttribute("aria-label", me.patient + "’s case and your interview");
    }
  }
  let opener = null;
  function sheet(on, from) {
    html.classList.toggle("se-sheet", on);
    document.querySelectorAll(".se-case").forEach((b) => b.setAttribute("aria-expanded", String(on)));
    if (on) { opener = from; const c = viewNow().querySelector(".se-close"); if (c) c.focus(); }
    else if (opener) { opener.focus(); opener = null; }
  }
  function markSteps(view) {
    view.querySelectorAll(".v-step").forEach((s) => {
      if (s.classList.contains("current")) s.setAttribute("aria-current", "step"); else s.removeAttribute("aria-current");
      s.setAttribute("aria-disabled", String(!s.classList.contains("current") && !s.classList.contains("done")));
    });
  }

  // ---- the stage -------------------------------------------------------------
  const KEEP = ".dx-options, .diag-section, #icd-specifier-box, .nav-row, .btn-row, h1, .score-preview, .btn-primary, .callout";
  const NAMES = ".sec-label, .hitop-scale-name, .subscale-name, .likert-group-label, .part-title, .sub-hdr h3, .eval-work > h3, #hitop-questions > div > div:first-child";
  const STEM = /how often|how true|significant times|Rate each (item|statement)|Answer as/i;
  const stages = new Map();

  function setUp(view) {
    const work = view.querySelector(".eval-work");
    const qs = F.describe(view);
    if (!work || !qs.length) return null;
    // The largest boxes that hold questions and nothing the student still
    // needs to see (conclusion, navigation, live totals, licence notes).
    const boxes = new Set();
    qs.forEach((q) => {
      let n = q.item;
      while (n.parentElement && n.parentElement !== work && !n.parentElement.querySelector(KEEP)) n = n.parentElement;
      boxes.add(n);
      n.classList.add("se-list");
    });
    const first = qs[0].item.closest(".se-list");
    let host = first;
    // Everything explanatory around the questions: shown on request.
    work.querySelectorAll(".eyebrow, .lead, .sub-hdr, .sec-hdr, .part-header, .sec-label, .page-tagline, .likert-legend, .likert-header, .tool-section-header, .callout, h3, p").forEach((n) => {
      if (n.closest(".se-list, .dx-options, .diag-section, #icd-specifier-box, .nav-row, .btn-row, .score-preview, #phq-sev")) return;
      if (/reproduced verbatim from: World Health|CC BY/i.test(n.textContent) && n.matches(".callout")) { n.classList.add("se-source"); return; }
      if (n.matches(".sec-label") && /conclusion/i.test(n.textContent)) return;
      n.classList.add("se-about");
    });
    const st = { view, work, wrap: el("section", "se-stage-wrap"), at: null, sort: false };
    st.wrap.setAttribute("aria-label", "Questions, one at a time");
    host.before(st.wrap);
    stages.set(view, st);
    return st;
  }

  const before = (a, b) => !!(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
  const tidy = (t) => t.replace(/\s*\u26a0\ufe0f?\s*/g, "").replace(/\s+/g, " ").trim();
  function sectionOf(st, q) {
    let hit = "";
    st.work.querySelectorAll(NAMES).forEach((n) => { if (before(n, q.item) && !n.contains(q.item)) hit = tidy(n.textContent); });
    return hit;
  }
  function stemOf(st, q) {
    let hit = "";
    st.work.querySelectorAll("p, .callout, .tool-section-header").forEach((n) => {
      if (!before(n, q.item) || n.closest(".se-list") || !STEM.test(n.textContent)) return;
      const s = (n.textContent.replace(/\s+/g, " ").match(/[^.?!]+[.?!]["”]?/g) || [n.textContent]).find((x) => STEM.test(x));
      if (s) hit = s.trim();
    });
    return hit.replace(/^.*Instructions:\s*/, "").replace(/^["“]|["”]$/g, "");
  }

  const isSort = (q) => q.options.length <= 3 && !q.options.some((o) => o.num);
  const face = (o) => o.text.replace(/^[+\u2212\u2013?-]\s*/, "");

  function draw(st, focus) {
    const qs = F.describe(st.view);
    if (!qs.length) return;
    st.qs = qs;
    const list = localStorage.getItem(LIST_KEY) === "1";
    st.view.classList.toggle("se-as-list", list);
    st.view.classList.toggle("se-as-stage", !list);
    const done = qs.filter((q) => q.selected >= 0).length;
    let i = qs.findIndex((q) => q.key === st.at);
    if (i < 0) i = qs.findIndex((q) => q.selected < 0);
    const wrap = st.wrap;
    wrap.textContent = "";

    // tools
    const tools = el("div", "se-tools");
    const count = el("p", "se-count");
    count.append(el("strong", "", done + " of " + qs.length), " answered");
    const about = button("se-tool", "About this step");
    about.setAttribute("aria-pressed", String(st.view.classList.contains("se-about-open")));
    about.addEventListener("click", () => about.setAttribute("aria-pressed", String(st.view.classList.toggle("se-about-open"))));
    const flip = button("se-tool", list ? "Show one at a time" : "Show as a list");
    flip.addEventListener("click", () => {
      try { localStorage.setItem(LIST_KEY, list ? "0" : "1"); } catch (e) {}
      draw(st); F.refresh();
      const again = [...st.wrap.querySelectorAll(".se-tool")].pop(); if (again) again.focus();
    });
    tools.append(count, about, flip);
    wrap.append(tools);
    const bar = el("div", "se-bar");
    bar.setAttribute("role", "img");
    bar.setAttribute("aria-label", done + " of " + qs.length + " answered");
    let prev = null, seg = null;
    qs.forEach((q, k) => {
      const name = sectionOf(st, q);
      if (name !== prev) { seg = el("span", "se-seg"); seg.style.flexGrow = 0; seg.n = 0; bar.append(seg); prev = name; }
      seg.n++; seg.style.flexGrow = seg.n;
      seg.append(el("i", (q.selected >= 0 ? "on" : "") + (k === i ? " now" : "")));
    });
    wrap.append(bar);
    if (list) return;

    if (i < 0) wrap.append(finished(st)); else wrap.append(question(st, qs, i));
    if (isSort(qs[0])) wrap.append(piles(st, qs));
    if (focus) { const h = wrap.querySelector(".se-q, .se-done h2"); if (h) h.focus({ preventScroll: true }); }
  }

  function question(st, qs, i) {
    const q = qs[i], sort = isSort(q), section = sectionOf(st, q);
    const quiet = SENSITIVE.test(q.text + " " + section);
    const card = el("article", "se-card " + (sort ? "is-sort" : "is-scale") + (quiet ? " is-quiet" : ""));
    const top = el("p", "se-kicker");
    const same = qs.filter((x) => sectionOf(st, x) === section);
    top.textContent = [q.label || section, same.length > 1 ? (same.findIndex((x) => x.key === q.key) + 1) + " of " + same.length : ""].filter(Boolean).join(", ");
    card.append(top);
    const stem = sort ? "" : stemOf(st, q);
    if (stem && !q.text.startsWith(stem)) card.append(el("p", "se-stem", stem));
    const h = el("h2", "se-q" + (q.text.length > 190 ? " is-long" : q.text.length > 80 ? " is-mid" : ""));
    h.tabIndex = -1;
    if (sort && q.code && !/✕/.test(q.code)) h.append(el("span", "se-code", q.code.replace(/\)$/, "")), " ");
    h.append(q.text);
    card.append(h);
    if (q.hint) card.append(el("p", "se-hint", q.hint));
    const box = el("div", "se-answers" + (sort ? "" : " n" + q.options.length));
    box.setAttribute("role", "group");
    box.setAttribute("aria-label", "Your answer");
    q.options.forEach((o, k) => {
      const b = button("se-a");
      b.setAttribute("aria-pressed", String(k === q.selected));
      if (sort) b.textContent = face(o);
      else { b.append(el("span", "se-num", o.num), el("span", "se-lbl", o.text)); b.style.setProperty("--k", k); }
      b.addEventListener("click", () => answer(st, q, k));
      box.append(b);
    });
    card.append(box);
    const nav = el("div", "se-nav");
    const back = button("btn btn-secondary btn-sm", "Back");
    back.disabled = i === 0;
    back.addEventListener("click", () => { st.at = qs[i - 1].key; draw(st, true); });
    const skip = button("btn btn-secondary btn-sm", q.selected >= 0 ? "Next" : "Skip for now");
    skip.addEventListener("click", () => { st.at = i + 1 < qs.length ? qs[i + 1].key : null; if (i + 1 >= qs.length) st.at = (qs.find((x) => x.selected < 0) || {}).key || null; draw(st, true); });
    nav.append(back, el("span", "se-keys", sort ? "Keys 1 to " + q.options.length : "Keys " + q.options[0].num + " to " + q.options[q.options.length - 1].num), skip);
    card.append(nav);
    return card;
  }

  let locked = false;
  function answer(st, q, k) {
    if (locked) return;
    locked = true;
    const order = st.qs.findIndex((x) => x.key === q.key);
    q.options[k].press();
    // Show the choice for a moment, then move on to the next open question.
    later(() => { st.at = q.key; draw(st); }, 0);
    later(() => {
      locked = false;
      const now = F.describe(st.view);
      const next = now.slice(order + 1).find((x) => x.selected < 0) || now.find((x) => x.selected < 0);
      st.at = next ? next.key : null;
      draw(st, true);
      F.refresh();
      say(now.filter((x) => x.selected >= 0).length + " of " + now.length + " answered");
      const top = st.wrap.getBoundingClientRect().top;
      if (top < 0) st.wrap.scrollIntoView({ block: "start", behavior: calm() ? "auto" : "smooth" });
    }, calm() ? 60 : 320);
  }

  // Criteria already judged, in piles. The full wording is always in the
  // card; long ones are only cut off on screen, and open on click.
  function piles(st, qs) {
    const names = qs[0].options.map(face);
    const wrap = el("div", "se-piles");
    names.forEach((n, k) => {
      const inPile = qs.filter((q) => q.selected === k && q.options.map(face).join() === names.join());
      const s = el("section", "se-pile p" + k), h = el("h3");
      h.append(el("span", "", n), el("span", "", String(inPile.length)));
      s.append(h);
      if (!inPile.length) s.append(el("p", "se-empty", "Nothing here yet"));
      inPile.forEach((q) => s.append(chip(st, q)));
      wrap.append(s);
    });
    const others = qs.filter((q) => q.selected >= 0 && q.options.map(face).join() !== names.join());
    if (others.length) {
      const s = el("section", "se-pile is-other"), h = el("h3");
      h.append(el("span", "", "Also rated"));
      s.append(h);
      others.forEach((q) => s.append(chip(st, q, face(q.options[q.selected]))));
      wrap.append(s);
    }
    return wrap;
  }
  function chip(st, q, answerText) {
    const b = button("se-chip");
    if (answerText) b.append(el("strong", "", answerText));
    b.append(el("span", "", (q.code && !/✕/.test(q.code) ? q.code.replace(/\)$/, "") + "  " : "") + (q.label || q.text)));
    b.title = q.text;
    b.setAttribute("aria-label", "Change: " + q.text);
    b.addEventListener("click", () => { st.at = q.key; draw(st, true); st.wrap.scrollIntoView({ block: "start", behavior: calm() ? "auto" : "smooth" }); });
    return b;
  }

  function finished(st) {
    const card = el("article", "se-card se-done");
    const end = st.work.querySelector(".dx-options, .diag-section, #icd-specifier-box");
    const open = end && !end.querySelector("input:checked, .selected, .selected-yes");
    const h = el("h2", "", end ? (open ? "All rated. What do you conclude?" : "All rated, and you have a conclusion.") : "All answered.");
    h.tabIndex = -1;
    card.append(h);
    const row = el("div", "se-nav");
    const again = button("btn btn-secondary btn-sm", "Look at them again");
    again.addEventListener("click", () => { st.at = st.qs[0].key; draw(st, true); });
    const on = button("btn btn-sun", open ? "Choose a conclusion" : "Next step");
    on.addEventListener("click", () => {
      if (open) { end.scrollIntoView({ block: "center", behavior: calm() ? "auto" : "smooth" }); const f = end.querySelector("input, button, label"); if (f) f.focus({ preventScroll: true }); return; }
      const go = [...st.work.querySelectorAll(".btn-primary")].pop();
      if (go) go.click();
    });
    row.append(again, on);
    card.append(row);
    return card;
  }

  const live = el("div", "sr-only");
  live.setAttribute("role", "status");
  document.body.append(live);
  const say = (t) => { live.textContent = t; };

  // ---- keys -----------------------------------------------------------------
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && html.classList.contains("se-sheet")) { sheet(false); return; }
    if (e.ctrlKey || e.metaKey || e.altKey || !/^\d$/.test(e.key)) return;
    if (e.target.closest("input, textarea, select, [contenteditable], dialog")) return;
    const st = stages.get(viewNow());
    const card = st && st.wrap.querySelector(".se-card:not(.se-done)");
    if (!card || card.getBoundingClientRect().bottom < 0) return;
    const q = st.qs.find((x) => x.key === st.at) || st.qs.find((x) => x.selected < 0);
    if (!q) return;
    const k = isSort(q) ? Number(e.key) - 1 : q.options.findIndex((o) => o.num === e.key);
    if (q.options[k]) { e.preventDefault(); answer(st, q, k); }
  });

  // ---- following the page ------------------------------------------------------
  let shown = null;
  function sync() {
    const view = viewNow();
    if (!view) return;
    strip(view);
    markSteps(view);
    const report = !!view.querySelector(".report-doc, #report-area, #report-content, .report-head");
    html.classList.toggle("se-report", report);
    if (window.ClinShell) ClinShell.setActive(report ? "report" : "assess");
    if (report) cover(view);
    if (view !== shown) { shown = view; sheet(false); }
    const st = stages.get(view) || setUp(view);
    if (st && !locked) draw(st);
  }
  function cover(view) {
    const head = view.querySelector(".report-head");
    if (head && !head.querySelector(".portrait")) head.insertAdjacentHTML("beforeend", ClinPortrait.svg(me.id, { size: 230, bare: true, decorative: true }));
    // Black headings for the results, yellow for the part the student writes.
    view.querySelectorAll(".rpt-section-head").forEach((h) => {
      const t = (h.querySelector(".rpt-section-title") || h).textContent;
      const band = h.closest(".report-tool-header") || h;
      band.classList.add("se-band");
      band.classList.toggle("c-you", /changed in your/i.test(t));
    });
  }

  let timer = 0;
  const soon = () => { clearTimeout(timer); timer = later(sync, 30); };
  document.addEventListener("change", soon);
  document.addEventListener("click", (e) => { if (!e.target.closest(".se-stage-wrap")) soon(); });
  new MutationObserver((recs) => {
    if (recs.some((r) => r.type === "attributes" ? r.target.matches(".page, .view") : r.target.closest && r.target.closest("#restricted-spin, .eval-context") && !r.target.closest(".se-id"))) soon();
  }).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["class"] });

  // ---- arriving from the menu ----------------------------------------------------
  // ?step=report opens the finished report, ?step=continue the step the
  // student had reached. The page's own functions do the moving.
  const go = window.go || window.goTo;
  function toStep(i) {   // i counts the strip's steps from 0
    const s = viewNow().querySelectorAll(".v-step")[i];
    if (s) s.click();
  }
  function openReport() {
    if (typeof window.buildReport === "function") window.buildReport();
    if (typeof window.generateReport === "function") window.generateReport();
    if (caseId === "addiction") window.showView("report");
    else go(caseId === "anxiety" ? 6 : 5);
  }
  function arrive() {
    const want = new URLSearchParams(location.search).get("step");
    const reached = ["report", "complete"].includes(ClinCog.getCaseStatus(caseId).stage);
    if (want === "report" && reached) openReport();
    else if (want === "report" || want === "continue") {
      const steps = [...viewNow().querySelectorAll(".v-step")];
      let far = 0;
      steps.forEach((s, i) => { if (s.matches(".done, .current")) far = i; });
      toStep(far);
      if (want === "report") note("The report opens once every step is answered. This is where you left off.");
    }
    sync();
  }
  function note(t) {
    const n = el("p", "se-note", t);
    n.setAttribute("role", "status");
    const v = viewNow().querySelector(".eval-work");
    if (v) v.prepend(n);
  }
  sync();
  // eval-memory.js puts saved answers back over the first moments; the
  // report must not be built before they are in.
  const start = () => { let last = -1, tries = 0; (function wait() { const n = document.querySelectorAll("input:checked, .likert-btn.selected").length; if ((n === last && tries > 4) || tries > 30) { arrive(); return; } last = n; tries++; later(wait, 70); })(); };
  if (document.readyState === "complete") start(); else window.addEventListener("load", start);
})();
