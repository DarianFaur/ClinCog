// ============================================================
// shell.js — the one application shell (sidebar + topbar +
// breadcrumb), shared across every page. Reads a small config
// object the page defines before this script loads:
//
//   window.CLINCOG_SHELL = {
//     activeNav: "dashboard",              // "dashboard" | "cases" | "progress" | "resources"
//     activeCaseId: "schizophrenia",        // optional, highlights one case in the sidebar
//     breadcrumb: [                         // rendered left-to-right in the topbar
//       { label: "Dashboard" }              // last item has no href - it's the current page
//     ],
//   };
//
// Requires storage.js to already be loaded (reads real case
// progress for the sidebar dots and the bottom progress badge -
// nothing here is invented).
// ============================================================

(function bootShell() {
  // ---- dependency guard ---------------------------------------------------
  // The sidebar is built from storage.js (the case list, the progress badge)
  // and icons.js (every nav glyph). Two pages shipped with those loaded late
  // or not at all, and the shell silently rendered an empty Cases list and a
  // sidebar with no icons. Pages should still load both BEFORE this file;
  // if one forgets, the shell now fetches what is missing and builds itself
  // once it arrives, instead of rendering half a sidebar.
  const missing = [];
  if (typeof ClinCog === "undefined") missing.push("/storage.js");
  if (typeof ClinIcons === "undefined") missing.push("/icons.js");
  if (missing.length && !window.__clincogShellDepsTried) {
    window.__clincogShellDepsTried = true;
    console.warn("shell.js: loaded before " + missing.join(", ") + " - fetching them now. Load them before shell.js on this page.");
    let i = 0;
    (function next() {
      if (i >= missing.length) { bootShell(); return; }
      const sc = document.createElement("script");
      sc.src = missing[i++];
      sc.onload = next; sc.onerror = next;
      document.head.appendChild(sc);
    })();
    return;
  }

  const cfg = window.CLINCOG_SHELL || {};
  const DOMAIN_CLASS = { schizophrenia: "psychosis", depression: "mood", anxiety: "anxiety", addiction: "substance" };

  // Which patient the Talk, Assess and Report buttons are about: the one on
  // this page, else the first case that is not finished, else the last.
  const modules = typeof ClinCog !== "undefined" ? ClinCog.MODULES : [];
  const here = modules.find((m) => m.id === cfg.activeCaseId) ||
    (typeof ClinCog !== "undefined" && ClinCog.getCurrentCase()) || modules[modules.length - 1];

  // On the admin address the front page is live monitoring; everything
  // else is the ordinary app.
  const isAdminHost = location.hostname === "admin.clincog.net";
  const homeHref = isAdminHost ? "/" : "/dashboard.html";

  // ---- the strip ------------------------------------------------------
  const RESOURCES = ["library", "icd-glossary", "cddr-guide", "cognitive-tests", "transdiagnostic"];
  const nav = cfg.activeNav || "";
  const onCase = !!cfg.activeCaseId;
  const onEval = onCase && /-eval(\.html)?$/.test(location.pathname);
  const active = nav === "dashboard" ? "patients"
    : onCase ? (onEval ? "assess" : "talk")
    : RESOURCES.includes(nav) || cfg.library ? "library"
    : /^(admin|monitor)/.test(nav) ? "console"
    : nav ? "help" : "";
  const tile = (key, icon, label, href, hint) =>
    `<a class="shell-tile${active === key ? " active" : ""}" data-tile="${key}" data-icon="${icon}" href="${href}"${hint ? ` title="${hint}"` : ""}${active === key ? ' aria-current="page"' : ""}><span class="shell-tile-icon"></span>${label}</a>`;
  const opener = (key, icon, label, cls) =>
    `<button type="button" class="shell-tile ${cls}${active === key ? " active" : ""}" data-menu="${key}" data-icon="${icon}" aria-expanded="false" aria-controls="shell-menu-${key}"><span class="shell-tile-icon"></span>${label}</button>`;
  const link = (key, label, href) => `<a href="${href}"${nav === key ? ' class="active" aria-current="page"' : ""}>${label}</a>`;

  const sidebarHtml = `
    <a href="${homeHref}" class="shell-brand" aria-label="ClinCog, home"><img src="/favicon.svg" alt="" /></a>
    ${isAdminHost ? opener("console", "activity", "Console", "") : ""}
    ${tile("patients", "users", "Patients", "/dashboard.html")}
    ${here ? tile("talk", "message-circle", "Talk", here.chat, "Interview " + here.patient) : ""}
    ${here ? tile("assess", "check-square", "Assess", here.eval, "Assess " + here.patient) : ""}
    ${here ? tile("report", "file-text", "Report", here.eval + "?step=report", here.patient + "'s report") : ""}
    ${tile("library", "book", "Library", "/library.html")}
    ${opener("help", "help", "Help", "shell-tile-more")}`;

  const menuHtml = `
    ${isAdminHost ? `<nav class="shell-menu is-top" id="shell-menu-console" aria-label="Admin console" hidden>
      ${link("monitor", "Live monitoring", "/")}${link("admin-course", "Course", "/admin/course")}${link("admin-students", "Students", "/admin/students")}
      ${link("admin-demo", "Demo", "/admin/demo")}${link("admin-provider", "AI models", "/admin/models")}
      ${link("admin-participants", "Participant data", "/admin/participants")}${link("admin-history", "History &amp; backup", "/admin/history")}
    </nav>` : ""}
    <nav class="shell-menu" id="shell-menu-help" aria-label="Help and more" hidden>
      ${link("help", "How to use ClinCog", "/help.html")}${link("progress", "My progress and backup", "/progress.html")}
      ${link("about", "About the course", "/about.html")}${link("contact", "Contact", "/contact.html")}
      <p class="shell-menu-note">For instructors</p>
      ${link("adopt", "Adopt with your own keys", "/adopt.html")}${link("benchmarks", "Assessment benchmarks", "/benchmarks.html")}
    </nav>`;

  // ---- topbar markup ----------------------------------------------------
  const crumbs = (cfg.breadcrumb || [{ label: "ClinCog" }]);
  // The last crumb is rendered again as the topbar title, so a single-crumb
  // page would otherwise show its own name twice. Drop the trail entirely
  // in that case and let the title stand alone.
  const trail = crumbs.length > 1 ? crumbs : [];
  const breadcrumbHtml = trail.map((c, i) => {
    const isLast = i === trail.length - 1;
    const sep = i > 0 ? `<span class="shell-crumb-sep">›</span>` : "";
    return c.href && !isLast
      ? `${sep}<a href="${c.href}" class="shell-crumb">${c.label}</a>`
      : `${sep}<span class="shell-crumb${isLast ? " current" : ""}">${c.label}</span>`;
    // note: the last crumb is also rendered as the topbar title underneath,
    // so .current is styled as part of the trail here, not as the heading.
  }).join("");

  const topbarHtml = `
    <nav class="shell-breadcrumb" aria-label="Breadcrumb">${breadcrumbHtml}</nav>
    <div class="shell-topbar-title" id="shell-topbar-title">${crumbs[crumbs.length - 1].label}</div>`;

  // The topbar title doubles as the page's <h1>, but the evaluation pages
  // supply their own heading per view, and two competing <h1>s on one page
  // is worse than none in the chrome. Promote only when the page has not
  // already declared one.
  function promoteTopbarTitle() {
    const el = document.getElementById("shell-topbar-title");
    if (!el) return;
    // The page has a headline of its own: the frame does not repeat it.
    if (document.querySelector("h1")) { el.remove(); return; }
    const h1 = document.createElement("h1");
    h1.className = el.className;
    h1.id = el.id;
    h1.textContent = el.textContent;
    el.replaceWith(h1);
  }

  // ---- assemble the frame ------------------------------------------------
  // Wraps whatever the page already put in <body> as the "content" region -
  // the page itself only needs a #shell-content marker around its real
  // markup; everything else (sidebar, topbar, backdrop) is injected here.
  const contentEl = document.getElementById("shell-content");
  if (!contentEl) {
    console.error("shell.js: no #shell-content element found on this page.");
    return;
  }

  const frame = document.createElement("div");
  frame.className = "shell-frame";
  // On a case's own pages (chat, evaluation) the chrome takes that case's
  // colours: the Cases icon, its row in the list. Pages that already set
  // --case-* themselves (the evaluation pages) keep their own values.
  if (cfg.activeCaseId && DOMAIN_CLASS[cfg.activeCaseId]) {
    const d = DOMAIN_CLASS[cfg.activeCaseId];
    frame.style.setProperty("--shell-case-soft", `var(--domain-${d}-soft)`);
    frame.style.setProperty("--shell-case-ink", `var(--domain-${d}-ink)`);
    frame.style.setProperty("--shell-case-line", `var(--domain-${d}-line)`);
  }
  frame.innerHTML = `
    <nav class="shell-sidebar" id="shell-sidebar" aria-label="Main menu">${sidebarHtml}</nav>
    ${menuHtml}
    <div class="shell-main">
      <header class="shell-topbar">${topbarHtml}</header>
      <div class="shell-body" id="shell-body"></div>
    </div>`;

  contentEl.parentNode.insertBefore(frame, contentEl);
  frame.querySelector("#shell-body").appendChild(contentEl);
  contentEl.style.display = "";
  contentEl.removeAttribute("id"); // avoid a duplicate #shell-content once moved
  contentEl.classList.add("shell-content-inner");

  // One line on every page. Placed after the content so it never shifts the
  // page on load, and kept in the shell so no page can forget it.
  const footer = document.createElement("footer");
  footer.className = "shell-footer";
  footer.innerHTML = 'For educational use only. Originally created at ' +
    '<a href="https://clincog.net">clincog.net</a>. <a href="/about.html">About ClinCog</a>';
  frame.querySelector("#shell-body").appendChild(footer);

  promoteTopbarTitle();

  // ---- the feasibility study (seminar instance and public site) -----------
  // Consent, active time and questionnaires: see study.js. Not on the
  // admin console, whose own use is not part of the study.
  if (!isAdminHost) {
    const st = document.createElement("script");
    st.src = "/study.js"; st.defer = true;
    document.body.appendChild(st);
  }

  // ---- announcements (seminar instance) -----------------------------------
  // Notes the seminar leader posts from the admin console (Course >
  // Announcements), shown above every page's content. A student can close one;
  // it stays closed in this browser, and a new announcement shows again.
  if (location.hostname === "uvt.clincog.net") {
    fetch("/api/announcements", { credentials: "same-origin", cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!d || !Array.isArray(d.announcements) || !d.announcements.length) return;
        let seen = [];
        try { seen = JSON.parse(localStorage.getItem("clincog_announce_seen") || "[]"); } catch (e) {}
        const list = d.announcements.filter((a) => !seen.includes(a.id));
        if (!list.length) return;
        const stack = document.createElement("div");
        stack.className = "announce-stack";
        stack.setAttribute("role", "region");
        stack.setAttribute("aria-label", "Announcements");
        list.forEach((a) => {
          const row = document.createElement("div");
          row.className = "announce" + (a.level === "important" ? " is-important" : "");
          row.innerHTML = '<span class="announce-icon"></span><div class="announce-text"></div>' +
            '<button type="button" class="announce-close" aria-label="Close this announcement"></button>';
          row.querySelector(".announce-text").textContent = a.text;
          if (typeof ClinIcons !== "undefined") {
            row.querySelector(".announce-icon").innerHTML = ClinIcons.get("info", 18);
            row.querySelector(".announce-close").innerHTML = ClinIcons.get("x", 16);
          } else {
            row.querySelector(".announce-close").textContent = "\u00d7";
          }
          row.querySelector(".announce-close").addEventListener("click", () => {
            try {
              const s2 = JSON.parse(localStorage.getItem("clincog_announce_seen") || "[]");
              s2.push(a.id);
              localStorage.setItem("clincog_announce_seen", JSON.stringify(s2.slice(-50)));
            } catch (e) {}
            row.remove();
            if (!stack.children.length) stack.remove();
          });
          stack.appendChild(row);
        });
        const body = frame.querySelector("#shell-body");
        body.insertBefore(stack, body.firstChild);
      })
      .catch(() => {});
  }

  // ---- icons --------------------------------------------------------------
  if (typeof ClinIcons !== "undefined") {
    frame.querySelectorAll(".shell-tile").forEach((el) => {
      el.querySelector(".shell-tile-icon").outerHTML = ClinIcons.get(el.dataset.icon, 28);
    });
  }
  document.documentElement.classList.add("shell-ready");

  // ---- the two menus ------------------------------------------------------
  const openers = [...frame.querySelectorAll("[data-menu]")];
  const menuOf = (b) => document.getElementById("shell-menu-" + b.dataset.menu);
  function toggle(b, on) {
    openers.forEach((o) => {
      const show = o === b && on;
      o.setAttribute("aria-expanded", String(show));
      menuOf(o).hidden = !show;
    });
  }
  openers.forEach((b) => b.addEventListener("click", () => {
    const on = b.getAttribute("aria-expanded") !== "true";
    toggle(b, on);
    if (on) menuOf(b).querySelector("a").focus();
  }));
  document.addEventListener("click", (e) => {
    if (!e.target.closest(".shell-menu, [data-menu]")) toggle(null, false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    const b = openers.find((o) => o.getAttribute("aria-expanded") === "true");
    if (b) { toggle(b, false); b.focus(); }
  });

  // The evaluation pages hold the report as their last step; studio-eval.js
  // calls this when the step changes so the right button is lit.
  window.ClinShell = {
    setActive(key) {
      frame.querySelectorAll(".shell-tile[data-tile]").forEach((t) => {
        const on = t.dataset.tile === key;
        t.classList.toggle("active", on);
        if (on) t.setAttribute("aria-current", "page"); else t.removeAttribute("aria-current");
      });
    },
  };
})();
