// ============================================================
// human-check.js - Cloudflare's invisible browser check (Turnstile),
// shared by the interviews and the contact form.
//
//   ClinCheck.token()    a fresh single-use token (a promise)
//   ClinCheck.prepare()  start the check ahead of time, so that the
//                        token is there when a form is sent
//
// The frame the check runs in must not be display:none or off screen:
// phone browsers pause such frames to save power, and the check then
// never finishes. It sits in the window's corner, one pixel large and
// see-through. A check that stalls is started again once before giving up.
// ============================================================
(function () {
  "use strict";
  // Public by design, unlike the secret key, which lives only on the Worker.
  const SITE_KEY = "0x4AAAAAAEnj-1VYzxHm_t9H";
  const FIRST_TRY = 15000, SECOND_TRY = 20000;
  const KEEP = 240000; // a token is valid for five minutes; use it within four

  let loading = null, widget = null, done = null, spare = null;

  function load() {
    if (window.turnstile) return Promise.resolve();
    if (!loading) {
      loading = new Promise((resolve, reject) => {
        const s = document.createElement("script");
        s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
        s.async = true;
        s.onload = () => resolve();
        // Tried afresh next time: a phone may only have been offline.
        s.onerror = () => { loading = null; s.remove(); reject(new Error("blocked")); };
        document.head.appendChild(s);
      });
    }
    return loading;
  }

  function mount() {
    if (widget !== null) return;
    const box = document.createElement("div");
    box.setAttribute("aria-hidden", "true");
    box.style.cssText = "position:fixed;right:0;bottom:0;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none";
    document.body.appendChild(box);
    widget = turnstile.render(box, {
      sitekey: SITE_KEY,
      size: "invisible",
      execution: "execute",
      retry: "never", // done here instead, see attempt()
      callback: (token) => { if (done) done.ok(token); },
      "error-callback": () => { if (done) done.fail(new Error("refused")); return true; },
      "timeout-callback": () => { if (done) done.fail(new Error("timeout")); },
    });
  }

  function attempt(limit) {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => finish(reject, new Error("timeout")), limit);
      function finish(how, value) { clearTimeout(timer); done = null; how(value); }
      done = { ok: (t) => finish(resolve, t), fail: (e) => finish(reject, e) };
      try { turnstile.reset(widget); turnstile.execute(widget); } catch (e) { finish(reject, e); }
    });
  }

  // One check at a time: they share the widget.
  let queue = Promise.resolve();
  function check() {
    const run = queue.then(load).then(() => { mount(); return attempt(FIRST_TRY).catch(() => attempt(SECOND_TRY)); });
    queue = run.catch(() => {});
    return run;
  }

  window.ClinCheck = {
    prepare() {
      if (spare && Date.now() - spare.at < KEEP) return;
      const mine = { at: Date.now(), token: check().then((t) => { mine.at = Date.now(); return t; }) };
      mine.token.catch(() => { if (spare === mine) spare = null; });
      spare = mine;
    },
    token() {
      const ready = spare && Date.now() - spare.at < KEEP ? spare.token : null;
      spare = null;
      return ready ? ready.catch(check) : check();
    },
  };
})();
