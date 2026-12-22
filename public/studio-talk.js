// ============================================================
// studio-talk.js - the parts of the interview page around the chat:
// the case dialog, the full-window view, the way down to the ICD-11
// step, and the room's height when the accessibility menu zooms.
// The conversation itself is chat.js, unchanged.
// ============================================================
(function () {
  const $ = (id) => document.getElementById(id);
  const talk = $("chat-card"), chat = $("chat"), full = $("chat-fullscreen-btn"), dialog = $("case-dialog");

  // icd-select.js puts its card at the end of the page; give it its band.
  const picker = document.querySelector(".icd-picker");
  if (picker) $("st-next").append(picker);

  $("case-open").addEventListener("click", () => dialog.showModal());
  $("case-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });

  function setFull(on) {
    talk.classList.toggle("is-fullscreen", on);
    full.setAttribute("aria-pressed", String(on));
    document.body.style.overflow = on ? "hidden" : "";
    chat.scrollTop = chat.scrollHeight;
  }
  full.addEventListener("click", () => setFull(!talk.classList.contains("is-fullscreen")));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && talk.classList.contains("is-fullscreen")) setFull(false); });

  $("st-ready").addEventListener("click", () => {
    if (!picker) return;
    setFull(false);
    picker.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    // The WHO widget disables its field when it cannot sign in; a keyboard
    // user should still land on this step.
    const input = picker.querySelector(".ctw-input");
    picker.tabIndex = -1;
    (input && !input.disabled && input.offsetParent ? input : picker).focus({ preventScroll: true });
  });

  // Page zoom multiplies 100dvh as well; the room divides it back out so the
  // question field stays on screen.
  const html = document.documentElement, room = $("st-room");
  const zoom = () => room.style.setProperty("--st-zoom", parseFloat(html.style.zoom) || 1);
  zoom();
  new MutationObserver(zoom).observe(html, { attributes: true, attributeFilter: ["style"] });
})();
