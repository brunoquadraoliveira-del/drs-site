/* DRS · Aviso de cookies e Google Analytics 4
   O Analytics só é carregado depois que o visitante clica em "Aceitar".
   A escolha fica salva no navegador (localStorage) e pode ser alterada
   pelo link "Privacidade e cookies" no rodapé ou na página de privacidade. */
(function () {
  "use strict";

  var GA_ID = "G-BEMEBTXX3H";
  var STORAGE_KEY = "drs-cookies-v1";
  var loaded = false;
  var banner = null;

  function getChoice() {
    try { return window.localStorage.getItem(STORAGE_KEY); } catch (e) { return null; }
  }

  function setChoice(value) {
    try { window.localStorage.setItem(STORAGE_KEY, value); } catch (e) { /* navegação privada: vale só nesta visita */ }
  }

  function loadAnalytics() {
    if (loaded) return;
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("consent", "default", {
      analytics_storage: "granted",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied"
    });
    window.gtag("js", new Date());
    window.gtag("config", GA_ID, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false
    });
    var script = document.createElement("script");
    script.async = true;
    script.src = "https://www.googletagmanager.com/gtag/js?id=" + GA_ID;
    document.head.appendChild(script);
  }

  function removeAnalyticsCookies() {
    var host = window.location.hostname;
    var domains = ["", host, "." + host, "." + host.replace(/^www\./, "")];
    document.cookie.split(";").forEach(function (part) {
      var name = part.split("=")[0].trim();
      if (name === "_ga" || name.indexOf("_ga_") === 0 || name === "_gid") {
        domains.forEach(function (domain) {
          document.cookie = name + "=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/" + (domain ? "; domain=" + domain : "");
        });
      }
    });
  }

  function accept() {
    setChoice("aceito");
    hideBanner();
    if (loaded) {
      window.gtag("consent", "update", { analytics_storage: "granted" });
    } else {
      loadAnalytics();
    }
  }

  function decline() {
    var wasLoaded = loaded;
    setChoice("recusado");
    hideBanner();
    if (wasLoaded && window.gtag) {
      window.gtag("consent", "update", { analytics_storage: "denied" });
    }
    removeAnalyticsCookies();
  }

  /* ---------- Contagem de cliques de contato ---------- */
  function linkPosition(link) {
    var area = link.closest("header, footer, dialog, section[id], [id]");
    if (!area) return "pagina";
    if (area.tagName === "HEADER") return "menu";
    if (area.tagName === "FOOTER") return "rodape";
    if (area.tagName === "DIALOG") return "registro";
    return area.id || "pagina";
  }

  document.addEventListener("click", function (event) {
    if (!loaded || !window.gtag) return;
    var link = event.target.closest ? event.target.closest("a[href]") : null;
    if (!link) return;
    var href = link.getAttribute("href") || "";
    var name = null;
    if (/(^|\/\/)(wa\.me|api\.whatsapp\.com)\//i.test(href)) name = "clique_whatsapp";
    else if (/instagram\.com/i.test(href)) name = "clique_instagram";
    else if (/google\.[^/]+\/maps|maps\.google/i.test(href)) name = "clique_mapa";
    if (!name) return;
    window.gtag("event", name, {
      posicao: linkPosition(link),
      pagina: window.location.pathname || "/",
      transport_type: "beacon"
    });
  }, true);

  /* ---------- Aviso de cookies ---------- */
  var css = ""
    + ".drs-cookie{position:fixed;left:16px;right:16px;bottom:16px;z-index:2000;max-width:720px;margin:0 auto;"
    + "background:#013539;color:#e4eee9;border:1px solid #ffffff22;border-radius:6px;box-shadow:0 18px 50px #00000040;"
    + "padding:18px 20px;display:flex;align-items:center;gap:18px;font:13px/1.55 Inter,Arial,sans-serif;"
    + "opacity:0;transform:translateY(12px);transition:opacity .3s ease,transform .3s ease}"
    + ".drs-cookie.is-visible{opacity:1;transform:none}"
    + ".drs-cookie[hidden]{display:none}"
    + ".drs-cookie p{margin:0;flex:1}"
    + ".drs-cookie a{color:#86d889;text-decoration:underline;text-underline-offset:2px}"
    + ".drs-cookie-actions{display:flex;gap:8px;flex-shrink:0}"
    + ".drs-cookie button{cursor:pointer;border-radius:4px;padding:10px 16px;font:700 12px Inter,Arial,sans-serif;border:1px solid transparent}"
    + ".drs-cookie .drs-cookie-no{background:transparent;color:#e4eee9;border-color:#ffffff55}"
    + ".drs-cookie .drs-cookie-no:hover{border-color:#fff}"
    + ".drs-cookie .drs-cookie-yes{background:#56c659;color:#013539}"
    + ".drs-cookie .drs-cookie-yes:hover{background:#72dc74}"
    + ".drs-cookie button:focus-visible,.drs-cookie a:focus-visible{outline:3px solid #56c659;outline-offset:3px}"
    + "@media(max-width:640px){.drs-cookie{flex-direction:column;align-items:stretch;gap:14px;left:10px;right:10px;bottom:10px;padding:16px}"
    + ".drs-cookie-actions button{flex:1}}"
    + "@media(prefers-reduced-motion:reduce){.drs-cookie{transition:none}}";

  function buildBanner() {
    var style = document.createElement("style");
    style.textContent = css;
    document.head.appendChild(style);

    banner = document.createElement("div");
    banner.className = "drs-cookie";
    banner.setAttribute("role", "region");
    banner.setAttribute("aria-label", "Aviso de cookies");
    banner.innerHTML = ""
      + "<p>Usamos cookies do Google Analytics para entender, de forma geral, como o site é usado e melhorá-lo. "
      + "Eles só são ativados se você aceitar. <a href=\"privacidade.html\">Saiba mais</a></p>"
      + "<div class=\"drs-cookie-actions\">"
      + "<button type=\"button\" class=\"drs-cookie-no\">Recusar</button>"
      + "<button type=\"button\" class=\"drs-cookie-yes\">Aceitar</button>"
      + "</div>";
    banner.querySelector(".drs-cookie-no").addEventListener("click", decline);
    banner.querySelector(".drs-cookie-yes").addEventListener("click", accept);
    document.body.appendChild(banner);
  }

  function showBanner() {
    if (!banner) buildBanner();
    banner.hidden = false;
    window.requestAnimationFrame(function () { banner.classList.add("is-visible"); });
  }

  function hideBanner() {
    if (!banner) return;
    banner.classList.remove("is-visible");
    banner.hidden = true;
  }

  window.drsCookies = { open: showBanner, choice: getChoice };

  function init() {
    document.querySelectorAll("[data-cookie-prefs]").forEach(function (el) {
      el.addEventListener("click", function (event) { event.preventDefault(); showBanner(); });
    });
    var choice = getChoice();
    if (choice === "aceito") loadAnalytics();
    else if (choice !== "recusado") showBanner();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
