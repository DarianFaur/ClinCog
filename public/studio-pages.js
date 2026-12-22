// ============================================================
// studio-pages.js - the list of sections beside a page one reads.
// Fills <nav class="rd-toc"> from the visible .rd-sec headings and
// marks the section being read. Loaded last on those pages, after
// any script that shows or hides a section.
// ============================================================
(function () {
  const toc = document.querySelector(".rd-toc"), secs = [...document.querySelectorAll(".rd-sec[id]")].filter((s) => s.offsetParent && s.querySelector("h2"));
  if (!toc) return;
  if (!toc.children.length) {
    if (secs.length < 2) { toc.hidden = true; return; }
    secs.forEach((s) => {
      const a = document.createElement("a"), t = document.createElement("span");
      a.href = "#" + s.id; t.textContent = s.dataset.short || s.querySelector("h2").textContent; a.append(t); toc.append(a);
    });
  }
  const links = new Map([...toc.querySelectorAll('a[href^="#"]')].map((a) => [a.hash.slice(1), a]));
  // The section being read is the last one whose heading has passed the
  // upper third of the window; at the very end of the page, the last one.
  let queued = false;
  function mark() {
    queued = false;
    // Looked up each time: the benchmarks page redraws a section on reset.
    const line = innerHeight / 3, seen = [...document.querySelectorAll(".rd-sec[id]")].filter((s) => s.offsetParent && s.querySelector("h2"));
    let now = seen[0];
    seen.forEach((s) => { if (s.getBoundingClientRect().top <= line) now = s; });
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) now = seen[seen.length - 1];
    links.forEach((a, id) => { if (now && id === now.id) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
  }
  addEventListener("scroll", () => { if (!queued) { queued = true; requestAnimationFrame(mark); } }, { passive: true });
  addEventListener("resize", mark);
  mark();
})();
