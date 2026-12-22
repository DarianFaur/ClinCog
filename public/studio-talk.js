// ============================================================
// studio-talk.js - the parts of the interview page around the chat:
// the case dialog, the full-window view, the ICD-11 step that takes the
// conversation's place, and the room's height when the page is zoomed.
// The conversation itself is chat.js, unchanged.
// ============================================================
(function () {
  const $ = (id) => document.getElementById(id);
  const talk = $("chat-card"), chat = $("chat"), full = $("chat-fullscreen-btn"), dialog = $("case-dialog");

  // icd-select.js puts its card at the end of the page; it belongs here.
  const room = $("st-room"), picker = document.querySelector(".icd-picker");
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

  // The small print ("For educational use only") belongs to the column beside
  // the patient, so the patient's panel runs to the bottom of the window. On a
  // phone it opens the conversation instead of taking room under the field.
  const footer = document.querySelector(".shell-footer"), phone = matchMedia("(max-width: 900px)");
  function placeFooter() {
    if (!footer) return;
    if (room.classList.contains("is-dx")) $("st-next").append(footer);
    else if (phone.matches) chat.prepend(footer);
    else document.querySelector(".st-ask").append(footer);
  }
  phone.addEventListener("change", placeFooter);

  // Conversation or diagnosis. The address carries the choice, so the
  // browser's Back button returns to the conversation.
  function show(dx, focus) {
    if (!picker) return;
    if (dx) setFull(false);
    room.classList.toggle("is-dx", dx);
    placeFooter();
    if (dx && phone.matches) scrollTo(0, 0);
    if (!dx) chat.scrollTop = chat.scrollHeight;
    if (!focus) return;
    if (!dx) { $("st-ready").focus({ preventScroll: true }); return; }
    // The WHO widget disables its field when it cannot sign in; a keyboard
    // user should still land on this step.
    const input = picker.querySelector(".ctw-input");
    picker.tabIndex = -1;
    (input && !input.disabled && input.offsetParent ? input : picker).focus({ preventScroll: true });
  }
  $("st-ready").addEventListener("click", () => { history.pushState(null, "", "#diagnosis"); show(true, true); });
  $("st-back").addEventListener("click", () => { history.replaceState(null, "", location.pathname + location.search); show(false, true); });
  window.addEventListener("popstate", () => show(location.hash === "#diagnosis", true));
  show(location.hash === "#diagnosis", false);

  // Page zoom multiplies 100dvh as well; the room divides it back out so the
  // question field stays on screen.
  const html = document.documentElement;
  const zoom = () => room.style.setProperty("--st-zoom", parseFloat(html.style.zoom) || 1);
  zoom();
  new MutationObserver(zoom).observe(html, { attributes: true, attributeFilter: ["style"] });
})();
