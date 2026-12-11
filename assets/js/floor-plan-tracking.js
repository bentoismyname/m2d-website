(() => {
  if (navigator.globalPrivacyControl) return;
  const path = location.pathname.replace(/\/$/, "") || "/";
  const key = "m2d-landing-page";
  const sessionLength = 30 * 60 * 1000;
  let landing = path;
  function recordPage() {
    const now = Date.now();
    try {
      const previous = JSON.parse(sessionStorage.getItem(key) || "null");
      landing = previous && now - previous.lastPage < sessionLength ? previous.path : path;
      sessionStorage.setItem(key, JSON.stringify({ path: landing, lastPage: now }));
    } catch {
      landing = path;
    }
  }
  recordPage();
  addEventListener("pageshow", event => { if (event.persisted) recordPage(); });

  function track(event) {
    if (!event.isTrusted || !event.target.closest?.("a[data-floor-plan-whatsapp]")) return;
    if (event.type === "auxclick" && event.button !== 1) return;
    const payload = JSON.stringify({ landing, id: crypto.randomUUID() });
    const endpoint = "/api/analytics/floor-plan";
    if (!navigator.sendBeacon?.(endpoint, new Blob([payload], { type: "application/json" }))) {
      fetch(endpoint, { method: "POST", body: payload, headers: { "Content-Type": "application/json" }, keepalive: true }).catch(() => {});
    }
  }
  document.addEventListener("click", track, { capture: true });
  document.addEventListener("auxclick", track, { capture: true });
})();
