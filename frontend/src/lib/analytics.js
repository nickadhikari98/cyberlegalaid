/**
 * Analytics: Google Tag Manager, Google Analytics 4, Meta Pixel.
 *
 * All IDs are pulled from environment variables so admins can plug them in
 * without redeploying. When an ID is empty, that provider is a no-op.
 */

const GTM_ID = process.env.REACT_APP_GTM_ID || "";
const GA4_ID = process.env.REACT_APP_GA4_ID || "";
const META_PIXEL_ID = process.env.REACT_APP_META_PIXEL_ID || "";

let initialised = false;

export function initAnalytics() {
  if (initialised || typeof window === "undefined") return;
  initialised = true;

  // dataLayer must exist even if GTM isn't loaded (helpers still push to it).
  window.dataLayer = window.dataLayer || [];

  // ---------- Google Tag Manager ----------
  if (GTM_ID) {
    const s = document.createElement("script");
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`;
    document.head.appendChild(s);
    window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });

    // noscript iframe for GTM
    const ns = document.createElement("noscript");
    ns.innerHTML = `<iframe src="https://www.googletagmanager.com/ns.html?id=${GTM_ID}" height="0" width="0" style="display:none;visibility:hidden"></iframe>`;
    document.body.prepend(ns);
  }

  // ---------- Google Analytics 4 (direct, in case GTM not used) ----------
  if (GA4_ID) {
    const s = document.createElement("script");
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${GA4_ID}`;
    document.head.appendChild(s);
    window.gtag = window.gtag || function () { (window.dataLayer = window.dataLayer || []).push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", GA4_ID, { send_page_view: false });
  }

  // ---------- Meta Pixel ----------
  if (META_PIXEL_ID) {
    // Standard Meta Pixel bootstrap
    /* eslint-disable */
    (function (f, b, e, v, n, t, s) {
      if (f.fbq) return;
      n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!f._fbq) f._fbq = n;
      n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = [];
      t = b.createElement(e); t.async = !0; t.src = v;
      s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
    })(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
    /* eslint-enable */
    window.fbq("init", META_PIXEL_ID);
    window.fbq("track", "PageView");
  }
}

export function trackPageview(path) {
  if (typeof window === "undefined") return;
  const p = path || window.location.pathname + window.location.search;
  if (window.dataLayer) window.dataLayer.push({ event: "page_view", page_path: p, page_title: document.title });
  if (window.gtag && GA4_ID) window.gtag("event", "page_view", { page_path: p, page_title: document.title });
  if (window.fbq && META_PIXEL_ID) window.fbq("track", "PageView");
}

/**
 * Fire a conversion / interaction event.
 *
 * Recognised events:
 *   - "lead_submitted"       — landing / ads / contact form
 *   - "complaint_submitted"  — /report save
 *   - "purchase"             — /payment success (pass amount, currency, transaction_id)
 *   - "sign_up"              — new user OTP verify
 *   - "consultation_request" — advocate consult modal YES
 *   - "support_ticket"       — dashboard raise ticket
 */
export function trackEvent(event, params = {}) {
  if (typeof window === "undefined") return;

  // GTM / GA4 dataLayer
  if (window.dataLayer) window.dataLayer.push({ event, ...params });

  // Direct gtag call for GA4 (works even without GTM)
  if (window.gtag && GA4_ID) window.gtag("event", event, params);

  // Meta Pixel — map to standard events where applicable
  if (window.fbq && META_PIXEL_ID) {
    const map = {
      lead_submitted: ["track", "Lead"],
      complaint_submitted: ["track", "SubmitApplication"],
      purchase: ["track", "Purchase"],
      sign_up: ["track", "CompleteRegistration"],
      consultation_request: ["track", "Contact"],
      support_ticket: ["trackCustom", "SupportTicket"],
    };
    const m = map[event];
    if (m) window.fbq(m[0], m[1], params);
    else window.fbq("trackCustom", event, params);
  }
}
