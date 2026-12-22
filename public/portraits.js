// ============================================================
// portraits.js - the four drawn patients of the Studio build.
//
//   ClinPortrait.svg("depression", { size: 300 })              on their colour, round
//   ClinPortrait.svg("depression", { size: 300, bare: true })  no background, bust only
//
// Simple shapes without facial features on purpose: a face with an
// expression would tell the student something the case does not say.
// Each has their own colour behind them (the --domain-* values in tokens.css)
// and wears one from the same set, so the four belong together.
// ============================================================
(function () {
  const P = {
    schizophrenia: { name: "Dennis", skin: "#f3cfae", hair: "#4a3226", top: "#ffc933", bg: "var(--domain-psychosis)",
      d: '<path d="M68 112C52 44 152 40 141 110l-5 4-4-28c-20 4-42 0-56-8l-4 36Z"/>' },
    depression: { name: "Darren", skin: "#eab892", hair: "#1d1d1f", top: "#2b68e0", bg: "var(--domain-mood)",
      d: '<path d="M64 96c-8-50 84-60 80 0l-4 20-6-34c-10-10-46-10-58 2l-6 32-6-20Z"/><path d="M72 128c4 40 60 40 64 0-8 14-22 12-32 12s-24 2-32-12Z"/>' },
    anxiety: { name: "Alex", skin: "#e6b591", hair: "#5a3322", top: "#ffffff", bg: "var(--domain-anxiety)",
      d: '<path d="M60 144C44 34 164 34 148 144c-3 6-13 7-17 3 7-22 8-42 3-60-16 3-40 0-54-9-7 16-9 42-3 66-4 5-14 5-17 0Z"/>' },
    addiction: { name: "Jordan", skin: "#bf8a63", hair: "#1d1d1f", top: "#f58a3c", bg: "var(--domain-substance)",
      d: '<path d="M66 88c0-34 76-38 76 2l-4 18-6-22H78l-8 22-4-20Z"/><path d="M80 142c10 10 38 10 48 0v10c-10 12-38 12-48 0Z"/>' },
  };
  window.ClinPortrait = {
    svg(id, opts) {
      const p = P[id], o = opts || {};
      if (!p) return "";
      const label = o.decorative ? 'aria-hidden="true"' : 'role="img" aria-label="Drawing of ' + p.name + '"';
      return '<svg class="portrait' + (o.bare ? " is-bare" : "") + '" ' + label + ' viewBox="0 ' + (o.bare ? "36 208 172" : "0 208 208") + '" width="' + (o.size || 200) + '">' +
        (o.bare ? "" : '<rect width="208" height="208" style="fill:' + p.bg + '"/>') +
        '<path d="M22 208c2-42 40-56 82-56s80 14 82 56Z" fill="' + p.top + '"/>' +
        '<path d="M88 132h32v28c0 12-32 12-32 0Z" fill="' + p.skin + '"/><path d="M88 146c10 8 22 8 32-2v10c-10 8-22 8-32 0Z" fill="#000" opacity=".14"/>' +
        '<ellipse cx="104" cy="99" rx="35" ry="34" fill="' + p.hair + '"/><ellipse cx="104" cy="108" rx="35" ry="42" fill="' + p.skin + '"/><g fill="' + p.hair + '">' + p.d + "</g></svg>";
    },
  };
  // <span data-portrait="depression" data-size="300" data-bare></span>
  const fill = () => document.querySelectorAll("[data-portrait]:empty").forEach((el) => {
    el.innerHTML = ClinPortrait.svg(el.dataset.portrait, { size: Number(el.dataset.size) || 200, bare: "bare" in el.dataset, decorative: "decorative" in el.dataset });
  });
  fill();
  document.addEventListener("DOMContentLoaded", fill);
})();
