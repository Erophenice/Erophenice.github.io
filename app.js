(() => {
  "use strict";

  /* =========================================================================
     1. GESTION MULTILINGUE — 35 LANGUES (LES 29 LANGUES STEAM + 6 BONUS)
     ========================================================================= */

  const I18N = window.EROPHENICE_I18N || {};
  const langSelect = document.getElementById("lang-select");

  /* Pages produits (SEO) : <html data-page-lang="xx" data-product="id">.
     La langue de l'adresse passe en premier et le titre reste propre à chaque produit.
     La page d'accueil n'a pas ces attributs : son comportement est inchangé. */
  const PAGE_LANG = document.documentElement.getAttribute("data-page-lang") || "";
  const PAGE_PRODUCT = document.documentElement.getAttribute("data-product") || "";
  const PAGE_LANG_FORCED = Boolean(PAGE_LANG && I18N[PAGE_LANG]);

  function productTitleName(dict) {
    if (PAGE_PRODUCT === "desoriente") return "Désorienté";
    if (PAGE_PRODUCT === "eltaros") return "Eltaros";
    if (PAGE_PRODUCT === "eltarosrs") return "EltarosRS";
    return dict[PAGE_PRODUCT] || (I18N.fr && I18N.fr[PAGE_PRODUCT]) || PAGE_PRODUCT;
  }

  function detectInitialLang() {
    if (PAGE_LANG_FORCED) return PAGE_LANG;
    try {
      const saved = localStorage.getItem("erophenice_lang");
      if (saved && I18N[saved]) return saved;
    } catch (_) {}

    const nav = (navigator.language || "fr").toLowerCase();
    if (I18N[nav]) return nav;
    for (const code of Object.keys(I18N)) {
      if (code.toLowerCase() === nav) return code;
    }
    const base = nav.split("-")[0];
    if (base === "zh") return nav.includes("tw") || nav.includes("hk") ? "zh-TW" : "zh-CN";
    if (I18N[base]) return base;
    return "fr";
  }

  function applyLanguage(code, persist = true) {
    const dict = I18N[code] || I18N.fr;
    if (!dict) return;

    document.documentElement.lang = code;
    document.documentElement.dir = dict.dir || "ltr";
    document.title = PAGE_PRODUCT
      ? `${productTitleName(dict)} | Erophenice — ${dict.shop || "Boutique"}`
      : `Erophenice — ${dict.shop || "Boutique"}`;

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (dict[key]) el.textContent = dict[key];
    });

    if (typeof window.__syncLikeLabel === "function") {
      window.__syncLikeLabel();
    }

    if (langSelect && langSelect.value !== code) {
      langSelect.value = code;
    }
    if (persist) {
      try {
        localStorage.setItem("erophenice_lang", code);
      } catch (_) {}
    }
  }

  if (langSelect && Object.keys(I18N).length > 0) {
    for (const [code, data] of Object.entries(I18N)) {
      const opt = document.createElement("option");
      opt.value = code;
      opt.textContent = data.native;
      langSelect.appendChild(opt);
    }
    // Sur une page produit, la langue de l'adresse n'écrase pas le choix enregistré du visiteur
    applyLanguage(detectInitialLang(), !PAGE_LANG_FORCED);
    langSelect.addEventListener("change", (e) => applyLanguage(e.target.value));
  }

  /* =========================================================================
     2. INITIALISATION CANVAS SANG SOMBRE & GRAIN ANALOGIQUE
     ========================================================================= */

  const dropsCanvas = document.getElementById("blood-drops-canvas");
  const surfaceCanvas = document.getElementById("blood-surface-canvas");
  const filmGrainEl = document.getElementById("film-grain");
  const filmGrainBiteEl = document.getElementById("film-grain-bite");
  if (!dropsCanvas || !surfaceCanvas) return;

  const dCtx = dropsCanvas.getContext("2d");
  const sCtx = surfaceCanvas.getContext("2d");
  const bottomRailEl = document.querySelector(".frame-rail--bottom");

  let vw = window.innerWidth;
  let vh = window.innerHeight;
  let dpr = Math.min(window.devicePixelRatio || 1, vw < 700 ? 1 : 1.25);
  let cachedBottomY = vh - 36;
  let pieces = [];

  function cacheLayoutMetrics() {
    if (bottomRailEl) {
      const br = bottomRailEl.getBoundingClientRect();
      cachedBottomY = br.height > 4 ? br.top + br.height * 0.22 : vh - 36;
    } else {
      cachedBottomY = vh - 36;
    }
    for (const p of pieces) {
        const prev = p.el.style.transform;
        p.el.style.transform = p.baseTx === "-50%" ? "translate3d(-50%, 0, 0)" : "none";
        const r = p.el.getBoundingClientRect();
        p.baseLeft = r.left;
        p.baseTop = r.top;
        p.baseW = r.width;
        p.baseH = r.height;
      p.el.style.transform = prev;
    }
  }

  function resize() {
    vw = window.innerWidth;
    vh = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, vw < 700 ? 1 : 1.25);

    for (const c of [dropsCanvas, surfaceCanvas]) {
      c.width = Math.round(vw * dpr);
      c.height = Math.round(vh * dpr);
      c.style.width = `${vw}px`;
      c.style.height = `${vh}px`;
    }
    dCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    sCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cacheLayoutMetrics();
  }

  resize();
  window.addEventListener("resize", resize);
  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", resize);
  }

  /* =========================================================================
     3. CHORÉGRAPHIE LONGUE ET NON-RÉPÉTITIVE DE L'ARLEQUIN (CYCLES DE 25-50s)
     Machine à états organique : balancement lent -> pause figée -> tic ->
     balayage du regard -> coups de pieds joueurs -> balancement asymétrique
     ========================================================================= */

  let pointerNormX = 0;
  let pointerNormY = 0;
  let smoothLookX = 0;
  let smoothLookY = 0;

  window.addEventListener("mousemove", (e) => {
    pointerNormX = (e.clientX / Math.max(1, vw) - 0.5) * 2;
    pointerNormY = (e.clientY / Math.max(1, vh) - 0.5) * 2;
  });

  const hqHead = document.getElementById("hq-head");
  const hqBody = document.getElementById("hq-body");
  const hqLegL = document.getElementById("hq-leg-left");
  const hqLegR = document.getElementById("hq-leg-right");

  const hqBehaviors = [
    { name: "lazy_swing", durMin: 7.5, durMax: 12.0, legAmpL: 17, legAmpR: 17, legSpeed: 1.45, phaseOffset: 2.55, headBias: 0, torsoLean: 0 },
    { name: "eerie_freeze", durMin: 4.5, durMax: 7.5, legAmpL: 2.5, legAmpR: 3.0, legSpeed: 0.55, phaseOffset: 1.2, headBias: -14, torsoLean: -2.2 },
    { name: "playful_kick", durMin: 6.5, durMax: 10.5, legAmpL: 22, legAmpR: 11, legSpeed: 2.15, phaseOffset: 2.9, headBias: 8, torsoLean: 2.4 },
    { name: "survey_left", durMin: 5.5, durMax: 8.5, legAmpL: 11, legAmpR: 14, legSpeed: 1.1, phaseOffset: 2.1, headBias: -19, torsoLean: -3.0 },
    { name: "survey_right", durMin: 5.5, durMax: 8.5, legAmpL: 14, legAmpR: 11, legSpeed: 1.15, phaseOffset: 2.8, headBias: 18, torsoLean: 3.0 },
    { name: "restless_asym", durMin: 7.0, durMax: 11.0, legAmpL: 9, legAmpR: 21, legSpeed: 1.85, phaseOffset: 1.7, headBias: -6, torsoLean: 1.2 },
  ];

  let hqStateIdx = 0;
  let hqStateTimer = 9.0;
  let hqLegPhase = 0;
  let hqCurAmpL = 16;
  let hqCurAmpR = 16;
  let hqCurSpeed = 1.45;
  let hqCurPhaseOff = 2.55;
  let hqCurHeadBias = 0;
  let hqCurTorsoLean = 0;
  let hqTwitchTimer = 6.5;
  let hqTwitchAmt = 0;
  let hqTwitchDir = 1;

  function pickNextHarlequinState() {
    let next = hqStateIdx;
    while (next === hqStateIdx) {
      next = Math.floor(Math.random() * hqBehaviors.length);
    }
    hqStateIdx = next;
    const b = hqBehaviors[hqStateIdx];
    hqStateTimer = b.durMin + Math.random() * (b.durMax - b.durMin);
  }

  /* =========================================================================
     4. COCON D'INTESTINS (20 PIÈCES) — ONDE PÉRISTALTIQUE CIRCULAIRE & SPASMES
     Chaque pièce possède une position angulaire autour du cadre (ringPos 0..1)
     pour que de longues vagues organiques parcourent tout le cocon!
     ========================================================================= */

  const visceraConfig = [
    // HAUT (ringPos 0.00 -> 0.30) — balancements lourds et pulsations bien visibles
    { key: "corner-tl", ring: 0.00, baseTx: "0px", swayAmp: 5.8, heaveY: 6.5, f1: 0.56, f2: 0.94, pAmp: 0.118, dripPoints: [[0.14, 0.94], [0.37, 0.78], [0.54, 0.62]] },
    { key: "top-far-left", ring: 0.05, baseTx: "0px", swayAmp: 6.6, heaveY: 7.5, f1: 0.62, f2: 1.06, pAmp: 0.125, dripPoints: [[0.36, 0.74], [0.72, 0.94]] },
    { key: "top-left", ring: 0.10, baseTx: "0px", swayAmp: 7.6, heaveY: 8.5, f1: 0.68, f2: 1.14, pAmp: 0.132, dripPoints: [[0.12, 0.78], [0.44, 0.94], [0.75, 0.81], [0.91, 0.88]] },
    { key: "top-hero", ring: 0.15, baseTx: "-50%", swayAmp: 5.4, heaveY: 8.0, f1: 0.52, f2: 0.88, pAmp: 0.126, dripPoints: [[0.10, 0.80], [0.25, 0.72], [0.37, 0.81], [0.52, 0.96], [0.64, 0.78], [0.75, 0.74], [0.89, 0.82]] },
    { key: "top-right", ring: 0.20, baseTx: "0px", swayAmp: 7.4, heaveY: 8.5, f1: 0.64, f2: 1.10, pAmp: 0.130, dripPoints: [[0.18, 0.58], [0.44, 0.74], [0.73, 0.95]] },
    { key: "top-far-right", ring: 0.25, baseTx: "0px", swayAmp: 6.4, heaveY: 7.5, f1: 0.59, f2: 1.02, pAmp: 0.125, dripPoints: [[0.44, 0.94], [0.86, 0.84]] },
    { key: "corner-tr", ring: 0.30, baseTx: "0px", swayAmp: 5.8, heaveY: 6.5, f1: 0.58, f2: 0.96, pAmp: 0.118, dripPoints: [[0.47, 0.66], [0.68, 0.82], [0.86, 0.94]] },

    // CÔTÉ DROIT (ringPos 0.35 -> 0.48)
    { key: "side-right-1", ring: 0.36, baseTx: "0px", swayAmp: 8.4, heaveY: 7.0, f1: 0.72, f2: 1.22, pAmp: 0.128, dripPoints: [[0.45, 0.74], [0.76, 0.94]] },
    { key: "side-right-2", ring: 0.42, baseTx: "0px", swayAmp: 8.0, heaveY: 7.0, f1: 0.66, f2: 1.14, pAmp: 0.124, dripPoints: [[0.74, 0.92]] },
    { key: "side-right-3", ring: 0.48, baseTx: "0px", swayAmp: 7.2, heaveY: 6.5, f1: 0.62, f2: 1.05, pAmp: 0.120, dripPoints: [[0.72, 0.93]] },

    // BAS — LIT / COCON D'INTESTINS (respiration verticale lourde bien visible!)
    { key: "bottom-right", ring: 0.53, baseTx: "0px", swayAmp: 3.8, heaveY: 6.5, f1: 0.51, f2: 0.84, pAmp: 0.126, dripPoints: [] },
    { key: "nest-br", ring: 0.58, baseTx: "0px", swayAmp: 3.2, heaveY: 7.5, f1: 0.48, f2: 0.79, pAmp: 0.135, dripPoints: [] },
    { key: "nest-mid-right", ring: 0.63, baseTx: "0px", swayAmp: 3.0, heaveY: 8.5, f1: 0.44, f2: 0.74, pAmp: 0.142, dripPoints: [] },
    { key: "nest-center", ring: 0.68, baseTx: "-50%", swayAmp: 2.8, heaveY: 9.0, f1: 0.41, f2: 0.69, pAmp: 0.148, dripPoints: [] },
    { key: "nest-mid-left", ring: 0.73, baseTx: "0px", swayAmp: 3.0, heaveY: 8.5, f1: 0.46, f2: 0.76, pAmp: 0.142, dripPoints: [] },
    { key: "nest-bl", ring: 0.78, baseTx: "0px", swayAmp: 3.2, heaveY: 7.5, f1: 0.49, f2: 0.81, pAmp: 0.135, dripPoints: [] },
    { key: "bottom-left", ring: 0.82, baseTx: "0px", swayAmp: 3.8, heaveY: 6.5, f1: 0.52, f2: 0.86, pAmp: 0.126, dripPoints: [] },

    // CÔTÉ GAUCHE (ringPos 0.86 -> 0.96)
    { key: "side-left-3", ring: 0.86, baseTx: "0px", swayAmp: 7.2, heaveY: 6.5, f1: 0.60, f2: 1.03, pAmp: 0.120, dripPoints: [[0.28, 0.93]] },
    { key: "side-left-2", ring: 0.91, baseTx: "0px", swayAmp: 8.0, heaveY: 7.0, f1: 0.68, f2: 1.12, pAmp: 0.124, dripPoints: [[0.26, 0.92]] },
    { key: "side-left-1", ring: 0.96, baseTx: "0px", swayAmp: 8.5, heaveY: 7.0, f1: 0.74, f2: 1.24, pAmp: 0.128, dripPoints: [[0.24, 0.94], [0.56, 0.76]] },
  ];

  pieces = visceraConfig
    .map((cfg, idx) => {
      const el = document.querySelector(`[data-viscera="${cfg.key}"]`);
      return el
        ? {
            ...cfg,
            el,
            phase: idx * 1.6180339887, // nombre d'or -> déphasage non répétitif!
            spasmVal: 0,
            spasmVel: 0,
            baseLeft: 0,
            baseTop: 0,
            baseW: 0,
            baseH: 0,
            curDx: 0,
            curDy: 0,
          }
        : null;
    })
    .filter(Boolean);

  cacheLayoutMetrics();
  window.addEventListener("load", cacheLayoutMetrics);
  setTimeout(cacheLayoutMetrics, 250);

  /* =========================================================================
     5. MOTEUR GORE DE SANG SOMBRE (SUINTEMENTS, SALVES APRÈS CONTRACTION, COULÉES)
     ========================================================================= */

  const anchors = [];
  const fallingDrops = [];
  const splashes = [];
  const frameRivulets = [];

  for (const p of pieces) {
    for (const [u, v] of p.dripPoints) {
      anchors.push({
        piece: p,
        u,
        v,
        swell: Math.random(),
        swellRate: 0.16 + Math.random() * 0.26,
        maxRadius: 2.5 + Math.random() * 2.5,
        oozeLen: 16 + Math.random() * 30,
        cooldown: Math.random() * 1.6,
        x: 0,
        y: 0,
      });
    }
  }

  // Suintement interactif sur les boutons gothiques au survol / toucher
  document.querySelectorAll(".gothic-btn").forEach((btn) => {
    const oozeBtn = () => {
      const r = btn.getBoundingClientRect();
      for (let i = 0; i < 4; i++) {
        fallingDrops.push({
          x: r.left + r.width * (0.16 + Math.random() * 0.68),
          y: r.bottom - 3,
          vx: (Math.random() - 0.5) * 7,
          vy: 20 + Math.random() * 38,
          r: 2.0 + Math.random() * 1.7,
          alpha: 0.9,
        });
      }
    };
    btn.addEventListener("mouseenter", oozeBtn);
    btn.addEventListener("touchstart", oozeBtn, { passive: true });
  });

  /* =========================================================================
     5B. COMPTEUR DE VISITES UNIQUES & BOUTON LIKE ANTI-SPAM (CLOUDFLARE D1)
     ========================================================================= */
  const STATS_API = "https://erophenice-stats.erophenice.workers.dev";
  const visitsCountEl = document.getElementById("visits-count");
  const likesCountEl = document.getElementById("likes-count");
  const likeBtn = document.getElementById("like-btn");
  const likeLabelEl = document.getElementById("like-label");

  const statsState = { visits: null, likes: null, liked: false, busy: false };

  function fmtNum(n) {
    if (typeof n !== "number" || !Number.isFinite(n)) return "—";
    try {
      return new Intl.NumberFormat(document.documentElement.lang || "fr").format(n);
    } catch (_) {
      return String(n);
    }
  }

  function renderStats() {
    if (visitsCountEl && statsState.visits !== null) {
      visitsCountEl.textContent = fmtNum(statsState.visits);
    }
    if (likesCountEl && statsState.likes !== null) {
      likesCountEl.textContent = fmtNum(statsState.likes);
    }
    if (likeBtn) {
      likeBtn.classList.toggle("is-liked", statsState.liked);
      likeBtn.setAttribute("aria-pressed", statsState.liked ? "true" : "false");
    }
    if (likeLabelEl) {
      const code = document.documentElement.lang || "fr";
      const dict = I18N[code] || I18N.fr || {};
      const key = statsState.liked ? "liked" : "like";
      likeLabelEl.setAttribute("data-i18n", key);
      if (dict[key]) likeLabelEl.textContent = dict[key];
    }
  }

  window.__syncLikeLabel = renderStats;

  // Restaurer le cache local instantanément pendant la requête serveur
  try {
    const cached = JSON.parse(localStorage.getItem("erophenice_stats_cache") || "null");
    if (cached && typeof cached.visits === "number") {
      statsState.visits = cached.visits;
      statsState.likes = cached.likes;
      statsState.liked = Boolean(cached.liked);
      renderStats();
    }
  } catch (_) {}

  function saveStatsCache() {
    try {
      localStorage.setItem("erophenice_stats_cache", JSON.stringify({
        visits: statsState.visits,
        likes: statsState.likes,
        liked: statsState.liked,
      }));
    } catch (_) {}
  }

  async function initSiteStats() {
    if (!visitsCountEl || !likesCountEl) return;
    // Sur file:// local, on lit juste /stats sans gonfler le compteur
    const isLocalFile = window.location.protocol === "file:" || window.location.hostname === "127.0.0.1" || window.location.hostname === "localhost";
    const endpoint = isLocalFile ? `${STATS_API}/stats` : `${STATS_API}/visit`;
    const method = isLocalFile ? "GET" : "POST";
    try {
      const res = await fetch(endpoint, { method, mode: "cors" });
      if (!res.ok) return;
      const data = await res.json();
      if (typeof data.visits === "number") statsState.visits = data.visits;
      if (typeof data.likes === "number") statsState.likes = data.likes;
      if (typeof data.liked === "boolean") statsState.liked = statsState.liked || data.liked;
      renderStats();
      saveStatsCache();
    } catch (_) {}
  }

  if (likeBtn) {
    likeBtn.addEventListener("click", async () => {
      if (statsState.liked || statsState.busy) return;
      statsState.busy = true;

      // Petite salve de sang sombre sous le bouton cœur
      const r = likeBtn.getBoundingClientRect();
      for (let i = 0; i < 6; i++) {
        fallingDrops.push({
          x: r.left + r.width * (0.2 + Math.random() * 0.6),
          y: r.bottom - 1,
          vx: (Math.random() - 0.5) * 14,
          vy: 18 + Math.random() * 44,
          r: 2.0 + Math.random() * 1.8,
          alpha: 0.94,
        });
      }

      // Mise à jour optimiste instantanée
      statsState.liked = true;
      if (typeof statsState.likes === "number") statsState.likes += 1;
      renderStats();
      saveStatsCache();

      try {
        const res = await fetch(`${STATS_API}/like`, { method: "POST", mode: "cors" });
        if (res.ok) {
          const data = await res.json();
          if (typeof data.visits === "number") statsState.visits = data.visits;
          if (typeof data.likes === "number") statsState.likes = data.likes;
          statsState.liked = Boolean(data.liked);
          renderStats();
          saveStatsCache();
        }
      } catch (_) {
      } finally {
        statsState.busy = false;
      }
    });
  }

  initSiteStats();

  /* =========================================================================
     5C. FICHE PRODUIT GOTHIQUE (IMAGES WEBP, DESCRIPTION 35 LANGUES, CLÉ UNIQUE)
     ========================================================================= */
  const modalEl = document.getElementById("product-modal");
  const pmBackdrop = document.getElementById("pm-backdrop");
  const pmClose = document.getElementById("pm-close");
  const pmTitle = document.getElementById("pm-title");
  const pmBrand = document.getElementById("pm-brand");
  const pmMainImg = document.getElementById("pm-main-img");
  const pmThumbs = document.getElementById("pm-thumbs");
  const pmPriceOrig = document.getElementById("pm-price-orig");
  const pmPricePromo = document.getElementById("pm-price-promo");
  const pmBuyBtn = document.getElementById("pm-buy-btn");
  const pmBuyText = document.getElementById("pm-buy-text");
  const pmItchBtn = document.getElementById("pm-itch-btn");
  const pmSteamBtn = document.getElementById("pm-steam-btn");
  const pmDesc = document.getElementById("pm-desc");
  const pmClaimForm = document.getElementById("pm-claim-form");
  const pmClaimOrder = document.getElementById("pm-claim-order");
  const pmClaimEmail = document.getElementById("pm-claim-email");
  const pmClaimResult = document.getElementById("pm-claim-result");

  let projectsMetaCache = null;
  let stockCache = {};
  const descLangCache = {};
  let activeProjectId = null;

  async function ensureProjectsMeta() {
    if (projectsMetaCache) return projectsMetaCache;
    try {
      const res = await fetch("data/projects.json");
      if (res.ok) projectsMetaCache = await res.json();
    } catch (_) {}
    return projectsMetaCache || {};
  }

  async function refreshStock() {
    try {
      const res = await fetch(`${STATS_API}/stock`, { mode: "cors" });
      if (res.ok) {
        const data = await res.json();
        stockCache = data.stock || {};
      }
    } catch (_) {}
  }

  async function loadDescForLang(lang) {
    if (descLangCache[lang]) return descLangCache[lang];
    for (const candidate of [lang, "en"]) {
      if (descLangCache[candidate]) return descLangCache[candidate];
      try {
        const res = await fetch(`data/catalog/${candidate}.json`);
        if (res.ok) {
          const d = await res.json();
          descLangCache[candidate] = d;
          return d;
        }
      } catch (_) {}
    }
    return {};
  }

  function syncModalPlaceholders() {
    const code = document.documentElement.lang || "fr";
    const dict = I18N[code] || I18N.fr || {};
    if (pmClaimOrder && dict.claimOrderPh) pmClaimOrder.placeholder = dict.claimOrderPh;
    if (pmClaimEmail && dict.claimEmailPh) pmClaimEmail.placeholder = dict.claimEmailPh;
  }

  async function openProjectModal(projectId, buttonLabel) {
    if (!modalEl) return;
    activeProjectId = projectId;
    const metaAll = await ensureProjectsMeta();
    const proj = metaAll[projectId];
    if (!proj) return;

    const code = document.documentElement.lang || "fr";
    const dict = I18N[code] || I18N.fr || {};

    pmTitle.textContent = buttonLabel || proj.id;
    pmBrand.textContent = proj.brand || "";
    pmBrand.hidden = !proj.brand;

    // Gallery (lazy WebP)
    const imgs = proj.images || [];
    pmMainImg.src = imgs[0] || "";
    pmMainImg.alt = buttonLabel || proj.id;
    pmThumbs.innerHTML = "";
    if (imgs.length > 1) {
      imgs.forEach((src, i) => {
        const th = document.createElement("img");
        th.src = src;
        th.alt = "";
        th.loading = "lazy";
        th.decoding = "async";
        th.className = "pm-thumb" + (i === 0 ? " is-active" : "");
        th.addEventListener("click", () => {
          pmMainImg.src = src;
          pmThumbs.querySelectorAll(".pm-thumb").forEach((x) => x.classList.remove("is-active"));
          th.classList.add("is-active");
        });
        pmThumbs.appendChild(th);
      });
    }

    // Pricing (-20% permanent)
    pmPriceOrig.textContent = `$${proj.origUsd.toFixed(2)} USD`;
    pmPricePromo.textContent = `$${proj.promoUsd.toFixed(2)} USD`;

    // Direct buy button (enabled automatically once Gumroad URL & key stock are ready in Cloudflare D1)
    const liveStock = stockCache[projectId] || {};
    const gumroadUrl = liveStock.gumroadUrl || proj.gumroadUrl || "";
    const availableKeys = Number(liveStock.available || 0);
    if (gumroadUrl && availableKeys > 0) {
      pmBuyBtn.href = gumroadUrl;
      pmBuyBtn.classList.remove("is-disabled");
      pmBuyText.textContent = dict.buyDirect || "Acheter ici (-20%)";
    } else {
      pmBuyBtn.href = "#";
      pmBuyBtn.classList.add("is-disabled");
      pmBuyText.textContent = dict.directSoon || "Achat direct -20% bientôt activé";
    }

    pmItchBtn.href = proj.itchUrl;
    if (proj.steamUrl) {
      pmSteamBtn.href = proj.steamUrl;
      pmSteamBtn.hidden = false;
    } else {
      pmSteamBtn.hidden = true;
    }

    syncModalPlaceholders();
    if (pmClaimResult) {
      pmClaimResult.hidden = true;
      pmClaimResult.textContent = "";
    }

    pmDesc.textContent = "...";
    modalEl.hidden = false;

    const descs = await loadDescForLang(code);
    if (activeProjectId === projectId) {
      pmDesc.textContent = descs[projectId] || "";
    }
  }

  function closeProjectModal() {
    if (!modalEl) return;
    modalEl.hidden = true;
    activeProjectId = null;
  }

  if (pmClose) pmClose.addEventListener("click", closeProjectModal);
  if (pmBackdrop) pmBackdrop.addEventListener("click", closeProjectModal);
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modalEl && !modalEl.hidden) closeProjectModal();
  });

  document.querySelectorAll(".gothic-btn[data-project]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      const pid = btn.getAttribute("data-project");
      const label = btn.textContent.trim();
      openProjectModal(pid, label);
    });
  });

  // Update open modal description live when switching language
  if (langSelect) {
    langSelect.addEventListener("change", async () => {
      syncModalPlaceholders();
      if (activeProjectId && modalEl && !modalEl.hidden) {
        const code = document.documentElement.lang || "fr";
        const descs = await loadDescForLang(code);
        pmDesc.textContent = descs[activeProjectId] || "";
      }
    });
  }

  if (pmClaimForm) {
    pmClaimForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const saleId = (pmClaimOrder?.value || "").trim();
      const email = (pmClaimEmail?.value || "").trim();
      if (!saleId || !email) return;

      const code = document.documentElement.lang || "fr";
      const dict = I18N[code] || I18N.fr || {};
      pmClaimResult.hidden = false;
      pmClaimResult.textContent = "...";

      try {
        const res = await fetch(`${STATS_API}/order/claim`, {
          method: "POST",
          mode: "cors",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ saleId, email }),
        });
        if (!res.ok) {
          pmClaimResult.textContent = dict.claimNotFound || "Commande introuvable.";
          return;
        }
        const data = await res.json();
        pmClaimResult.innerHTML = "";
        const link = document.createElement("a");
        link.href = data.keyUrl;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = data.keyUrl;
        pmClaimResult.appendChild(link);
      } catch (_) {
        pmClaimResult.textContent = dict.claimNotFound || "Commande introuvable.";
      }
    });
  }

  refreshStock();

  /* =========================================================================
     5D. GUIDE D'ACHAT — petite clé ancienne en bas à droite, panneau en 3 étapes
     (texte dans la langue courante ; {buy} et {claim} reprennent les libellés
     exacts des boutons de la fiche produit)
     ========================================================================= */
  (function initBuyGuide() {
    const KEY_SVG =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<circle cx="7.5" cy="7.5" r="3.7"/>' +
      '<circle cx="7.5" cy="7.5" r="1.25" fill="#8a1f1a" stroke="none"/>' +
      '<path d="M10.2 10.2 20.2 20.2"/><path d="M16.8 16.8 19.4 14.2"/><path d="M18.9 18.9 21.4 16.4"/>' +
      "</svg>";

    const openBtn = document.createElement("button");
    openBtn.type = "button";
    openBtn.className = "guide-btn";
    openBtn.id = "guide-btn";
    openBtn.innerHTML = KEY_SVG;

    const wrap = document.createElement("div");
    wrap.className = "product-modal guide-modal";
    wrap.id = "guide-modal";
    wrap.hidden = true;
    wrap.setAttribute("role", "dialog");
    wrap.setAttribute("aria-modal", "true");
    wrap.setAttribute("aria-labelledby", "guide-title");
    wrap.innerHTML =
      '<div class="pm-backdrop" id="guide-backdrop"></div>' +
      '<article class="pm-dialog guide-dialog">' +
      '<button type="button" class="pm-close" id="guide-close">&times;</button>' +
      '<header class="pm-header"><h2 class="pm-title" id="guide-title"></h2></header>' +
      '<div class="pm-body"><ol class="guide-steps" id="guide-steps"></ol></div>' +
      "</article>";

    document.body.appendChild(openBtn);
    document.body.appendChild(wrap);

    const titleEl = wrap.querySelector("#guide-title");
    const stepsEl = wrap.querySelector("#guide-steps");
    const closeBtn = wrap.querySelector("#guide-close");
    const backdrop = wrap.querySelector("#guide-backdrop");

    function render() {
      const code = document.documentElement.lang || "fr";
      const dict = I18N[code] || I18N.fr || {};
      const fr = I18N.fr || {};
      const t = (k) => dict[k] || fr[k] || "";
      const fill = (s) => s.split("{buy}").join(t("buyDirect")).split("{claim}").join(t("claimToggle"));

      openBtn.setAttribute("aria-label", t("guideBtn"));
      openBtn.title = t("guideBtn");
      titleEl.textContent = t("guideTitle");
      stepsEl.innerHTML = "";
      for (let i = 1; i <= 3; i++) {
        const li = document.createElement("li");
        li.textContent = fill(t("guideStep" + i));
        stepsEl.appendChild(li);
      }
    }

    function openGuide() {
      render();
      wrap.hidden = false;
      closeBtn.focus();
    }

    function closeGuide() {
      wrap.hidden = true;
      openBtn.focus();
    }

    openBtn.addEventListener("click", openGuide);
    closeBtn.addEventListener("click", closeGuide);
    backdrop.addEventListener("click", closeGuide);
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !wrap.hidden) closeGuide();
    });
    if (langSelect) langSelect.addEventListener("change", render);
    render();
  })();

  function getBottomFrameY() {
    if (bottomRailEl) {
      const r = bottomRailEl.getBoundingClientRect();
      if (r.height > 4) return r.top + r.height * 0.22;
    }
    return vh - 36;
  }

  function spawnFallingDrop(x, y, maxR) {
    fallingDrops.push({
      x: x + (Math.random() - 0.5) * 1.6,
      y: y + maxR * 1.3,
      vx: (Math.random() - 0.5) * 5.5,
      vy: 30 + Math.random() * 40,
      r: maxR,
      alpha: 0.9 + Math.random() * 0.08,
    });
  }

  function spawnBottomImpact(x, y, r) {
    const count = 3 + Math.floor(Math.random() * 3);
    for (let i = 0; i < count; i++) {
      const dir = (Math.random() - 0.5) * 2;
      splashes.push({
        x,
        y,
        vx: dir * (28 + Math.random() * 58),
        vy: -(32 + Math.random() * 64),
        r: Math.max(0.9, r * (0.3 + Math.random() * 0.26)),
        life: 1.0,
        decay: 1.5 + Math.random() * 1.1,
      });
    }

    if (frameRivulets.length < 44) {
      frameRivulets.push({
        xNorm: x / Math.max(1, vw),
        len: 3,
        maxLen: 15 + Math.random() * 28,
        speed: 4.5 + Math.random() * 8.5,
        width: Math.max(1.8, r * 0.92),
        life: 1.0,
        decay: 0.025 + Math.random() * 0.022,
      });
    }
  }

  function drawBloodDrop(ctx, x, y, r, stretch, alpha) {
    ctx.save();
    ctx.translate(x, y);

    const h = r * stretch;
    const grad = ctx.createRadialGradient(-r * 0.25, r * 0.2, r * 0.1, 0, 0, h * 1.4);
    grad.addColorStop(0, `rgba(64, 10, 9, ${alpha})`);
    grad.addColorStop(0.42, `rgba(42, 6, 5, ${alpha})`);
    grad.addColorStop(0.84, `rgba(22, 3, 3, ${alpha})`);
    grad.addColorStop(1, `rgba(11, 1, 1, ${alpha * 0.94})`);

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, -h * 1.55);
    ctx.bezierCurveTo(r * 0.45, -h * 0.55, r * 1.1, r * 0.15, r, r * 0.55);
    ctx.arc(0, r * 0.55, r, 0, Math.PI, false);
    ctx.bezierCurveTo(-r * 1.1, r * 0.15, -r * 0.45, -h * 0.55, 0, -h * 1.55);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = `rgba(74, 19, 15, ${alpha * 0.20})`;
    ctx.beginPath();
    ctx.ellipse(-r * 0.28, r * 0.42, r * 0.22, r * 0.42, -0.25, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function prewarmGore() {
    for (let i = 0; i < 16; i++) {
      const a = anchors[i % Math.max(1, anchors.length)];
      if (!a) continue;
      const rect = a.piece.el.getBoundingClientRect();
      if (rect.width < 8) continue;
      fallingDrops.push({
        x: rect.left + rect.width * a.u,
        y: rect.top + rect.height * a.v + 20 + Math.random() * (vh * 0.62),
        vx: (Math.random() - 0.5) * 4,
        vy: 85 + Math.random() * 195,
        r: 2.5 + Math.random() * 2.1,
        alpha: 0.92,
      });
    }
    for (let j = 0; j < 12; j++) {
      frameRivulets.push({
        xNorm: 0.07 + j * 0.078 + (Math.random() - 0.5) * 0.03,
        len: 10 + Math.random() * 18,
        maxLen: 18 + Math.random() * 25,
        speed: 4 + Math.random() * 6,
        width: 2.0 + Math.random() * 1.6,
        life: 0.85 + Math.random() * 0.4,
        decay: 0.02 + Math.random() * 0.018,
      });
    }
  }

  window.addEventListener("load", prewarmGore);
  setTimeout(() => {
    if (fallingDrops.length === 0) prewarmGore();
  }, 150);

  let lastTime = performance.now();
  let grainTick = 0;
  let randomSpasmTimer = 3.2;
  let wavePos = 0;
  let waveDir = 1;
  let waveFlipTimer = 26.0;

  function frame(now) {
    if (document.hidden) {
      lastTime = now;
      requestAnimationFrame(frame);
      return;
    }
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    const t = now / 1000;

    dCtx.clearRect(0, 0, vw, vh);
    sCtx.clearRect(0, 0, vw, vh);

    // Grain analogique sombre vivant (~9 ips, 100% GPU via transform)
    grainTick += dt;
    if (grainTick > 0.11) {
      grainTick = 0;
      if (filmGrainEl) {
        const gx = Math.floor(Math.random() * 120) - 60;
        const gy = Math.floor(Math.random() * 120) - 60;
        filmGrainEl.style.transform = `translate3d(${gx}px, ${gy}px, 0)`;
      }
      if (filmGrainBiteEl) {
        const bx = Math.floor(Math.random() * 96) - 48;
        const by = Math.floor(Math.random() * 96) - 48;
        filmGrainBiteEl.style.transform = `translate3d(${bx}px, ${by}px, 0)`;
      }
    }

    smoothLookX += (pointerNormX - smoothLookX) * Math.min(1, dt * 2.6);
    smoothLookY += (pointerNormY - smoothLookY) * Math.min(1, dt * 2.6);

    /* --- 1. CHORÉGRAPHIE LONGUE DE L'ARLEQUIN ASSIS EN HAUT --- */
    hqStateTimer -= dt;
    if (hqStateTimer <= 0) pickNextHarlequinState();

    const targetB = hqBehaviors[hqStateIdx];
    const blend = Math.min(1, dt * 0.72); // transition lente et organique sur ~2-3s
    hqCurAmpL += (targetB.legAmpL - hqCurAmpL) * blend;
    hqCurAmpR += (targetB.legAmpR - hqCurAmpR) * blend;
    hqCurSpeed += (targetB.legSpeed - hqCurSpeed) * blend;
    hqCurPhaseOff += (targetB.phaseOffset - hqCurPhaseOff) * blend;
    hqCurHeadBias += (targetB.headBias - hqCurHeadBias) * blend;
    hqCurTorsoLean += (targetB.torsoLean - hqCurTorsoLean) * blend;

    hqLegPhase += dt * hqCurSpeed;

    // Micro-tic nerveux imprévisible toutes les 6 à 14 secondes
    hqTwitchTimer -= dt;
    if (hqTwitchTimer <= 0) {
      hqTwitchTimer = 6.0 + Math.random() * 8.5;
      hqTwitchAmt = 1.0;
      hqTwitchDir = Math.random() < 0.5 ? -1 : 1;
    }
    hqTwitchAmt = Math.max(0, hqTwitchAmt - dt * 3.8);
    const twitchDeg = Math.sin(hqTwitchAmt * Math.PI) * 6.5 * hqTwitchDir;

    const swingL = Math.sin(hqLegPhase) * hqCurAmpL + Math.sin(t * 0.43) * 2.4;
    const swingR = Math.sin(hqLegPhase + hqCurPhaseOff) * hqCurAmpR + Math.cos(t * 0.51) * 2.4;
    const depthL = 0.90 + Math.cos(hqLegPhase) * (0.04 + hqCurAmpL * 0.0032);
    const depthR = 0.90 + Math.cos(hqLegPhase + hqCurPhaseOff) * (0.04 + hqCurAmpR * 0.0032);

    if (hqLegL) hqLegL.style.transform = `rotate(${swingL.toFixed(2)}deg) scaleY(${depthL.toFixed(4)})`;
    if (hqLegR) hqLegR.style.transform = `rotate(${swingR.toFixed(2)}deg) scaleY(${depthR.toFixed(4)})`;

    const torsoBreath = Math.sin(t * 0.92) + Math.sin(t * 0.37) * 0.4;
    const torsoSway = hqCurTorsoLean + Math.sin(t * 0.48) * 1.8;
    if (hqBody) {
      hqBody.style.transform =
        `rotate(${torsoSway.toFixed(2)}deg) scale(${(1 - torsoBreath * 0.012).toFixed(4)}, ${(1 + torsoBreath * 0.022).toFixed(4)})`;
    }

    const headTilt =
      hqCurHeadBias +
      Math.sin(t * 0.54) * 4.5 +
      smoothLookX * 8.5 +
      twitchDeg;
    if (hqHead) {
      hqHead.style.transform =
        `translate3d(${(smoothLookX * 2.6).toFixed(2)}px, ${(torsoBreath * 1.5 + smoothLookY * 2.2).toFixed(2)}px, 0) rotate(${headTilt.toFixed(2)}deg)`;
    }

    /* --- 2. COCON D'INTESTINS : ONDE PÉRISTALTIQUE CIRCULAIRE & SPASMES ALÉATOIRES --- */
    // Deux vagues péristaltiques croisées parcourent lentement tout le cocon (très visibles mais organiques)
    wavePos = (wavePos + dt * 0.068 * waveDir + 1) % 1;
    const wavePos2 = (wavePos + 0.52) % 1;
    waveFlipTimer -= dt;
    if (waveFlipTimer <= 0) {
      waveFlipTimer = 18.0 + Math.random() * 16.0;
      waveDir *= -1;
    }

    // Spasme viscéral franc et imprévisible toutes les 2.4 à 5.4 s (avec salve de sang sombre)
    randomSpasmTimer -= dt;
    if (randomSpasmTimer <= 0 && pieces.length > 0) {
      randomSpasmTimer = 2.4 + Math.random() * 3.2;
      const chosen = pieces[Math.floor(Math.random() * pieces.length)];
      chosen.spasmVel = 0.58;
      if (chosen.dripPoints.length > 0 && chosen.baseW > 8) {
        for (let k = 0; k < 2; k++) {
          const [u, v] = chosen.dripPoints[Math.floor(Math.random() * chosen.dripPoints.length)];
          spawnFallingDrop(
            chosen.baseLeft + chosen.baseW * u + chosen.curDx,
            chosen.baseTop + chosen.baseH * v + chosen.curDy,
            2.7 + Math.random() * 2.1
          );
        }
      }
    }

    for (const p of pieces) {
      let d1 = Math.abs(p.ring - wavePos);
      if (d1 > 0.5) d1 = 1.0 - d1;
      let d2 = Math.abs(p.ring - wavePos2);
      if (d2 > 0.5) d2 = 1.0 - d2;
      const wavePulse = Math.exp(-Math.pow(d1 / 0.13, 2)) + Math.exp(-Math.pow(d2 / 0.12, 2)) * 0.65;

      p.spasmVal += p.spasmVel * dt;
      p.spasmVel += (-15.0 * p.spasmVal - 3.6 * p.spasmVel) * dt;
      if (Math.abs(p.spasmVal) < 0.0005 && Math.abs(p.spasmVel) < 0.0005) {
        p.spasmVal = 0;
        p.spasmVel = 0;
      }

      const sway =
        Math.sin(t * p.f1 + p.phase) * p.swayAmp +
        Math.sin(t * p.f2 + p.phase * 1.618) * (p.swayAmp * 0.52) +
        Math.cos(t * 0.27 + p.phase * 2.3) * (p.swayAmp * 0.30);

      const slowBreath = Math.sin(t * 0.96 + p.phase) * 0.55 + Math.sin(t * 1.54 + p.phase * 1.4) * 0.45;
      const totalPulse = slowBreath * (p.pAmp * 0.48) + wavePulse * p.pAmp + p.spasmVal;

      const heaveY = (slowBreath * 0.5 + wavePulse * 0.85 + p.spasmVal * 3.0) * p.heaveY;
      const driftX = sway * 0.65;
      const scaleY = 1 + totalPulse;
      const scaleX = 1 - totalPulse * 0.54 + wavePulse * 0.038;
      const skewX = sway * 0.62 + p.spasmVal * 22;

      p.curDx = driftX;
      p.curDy = heaveY;

      const txExpr = p.baseTx === "-50%" ? `calc(-50% + ${driftX.toFixed(1)}px)` : `${driftX.toFixed(1)}px`;
      p.el.style.transform =
        `translate3d(${txExpr}, ${heaveY.toFixed(1)}px, 0) rotate(${sway.toFixed(2)}deg) ` +
        `skewX(${skewX.toFixed(2)}deg) scale(${scaleX.toFixed(4)}, ${scaleY.toFixed(4)})`;
    }

    /* --- 3. SANG SOMBRE VISQUEUX : SUINTEMENTS, GOUTTES & COULÉES --- */
    const bottomY = cachedBottomY;

    for (const a of anchors) {
      const p = a.piece;
      if (p.baseW < 8 || p.baseH < 8) continue;

      a.x = p.baseLeft + p.baseW * a.u + p.curDx;
      a.y = p.baseTop + p.baseH * a.v + p.curDy;

      if (a.cooldown > 0) {
        a.cooldown -= dt;
        sCtx.strokeStyle = "rgba(38, 5, 5, 0.54)";
        sCtx.lineWidth = 1.4;
        sCtx.beginPath();
        sCtx.moveTo(a.x, a.y - a.oozeLen * 0.45);
        sCtx.lineTo(a.x, a.y + 2);
        sCtx.stroke();
        continue;
      }

      a.swell += a.swellRate * dt;

      const trailGrad = sCtx.createLinearGradient(a.x, a.y - a.oozeLen, a.x, a.y + 8);
      trailGrad.addColorStop(0, "rgba(34, 4, 4, 0)");
      trailGrad.addColorStop(0.5, "rgba(54, 8, 7, 0.80)");
      trailGrad.addColorStop(1, "rgba(36, 5, 5, 0.94)");
      sCtx.strokeStyle = trailGrad;
      sCtx.lineWidth = 1.6 + a.swell * 1.45;
      sCtx.lineCap = "round";
      sCtx.beginPath();
      sCtx.moveTo(a.x, a.y - a.oozeLen);
      sCtx.lineTo(a.x, a.y + a.swell * 6.0);
      sCtx.stroke();

      const rNow = 0.85 + a.swell * (a.maxRadius - 0.85);
      const stretch = 1.22 + Math.pow(a.swell, 2.0) * 1.95;
      drawBloodDrop(sCtx, a.x, a.y + a.swell * 5.8, rNow, stretch, 0.92);

      if (a.swell >= 1.0) {
        spawnFallingDrop(a.x, a.y, a.maxRadius);
        a.swell = 0;
        a.cooldown = 0.6 + Math.random() * 3.6;
        a.swellRate = 0.14 + Math.random() * 0.28;
        a.maxRadius = 2.4 + Math.random() * 2.6;
      }
    }

    for (let i = fallingDrops.length - 1; i >= 0; i--) {
      const drop = fallingDrops[i];
      drop.vy += 450 * dt;
      drop.x += drop.vx * dt;
      drop.y += drop.vy * dt;

      const stretch = Math.min(3.9, 1.42 + drop.vy / 205);
      const tailLen = Math.min(36, drop.vy * 0.05);

      const tailGrad = dCtx.createLinearGradient(drop.x, drop.y - tailLen, drop.x, drop.y);
      tailGrad.addColorStop(0, "rgba(32, 4, 4, 0)");
      tailGrad.addColorStop(1, `rgba(44, 6, 6, ${drop.alpha * 0.56})`);
      dCtx.strokeStyle = tailGrad;
      dCtx.lineWidth = Math.max(1.1, drop.r * 0.48);
      dCtx.beginPath();
      dCtx.moveTo(drop.x, drop.y - tailLen);
      dCtx.lineTo(drop.x, drop.y);
      dCtx.stroke();

      drawBloodDrop(dCtx, drop.x, drop.y, drop.r, stretch, drop.alpha);

      if (drop.y >= bottomY) {
        spawnBottomImpact(drop.x, bottomY, drop.r);
        fallingDrops.splice(i, 1);
      }
    }

    for (let i = splashes.length - 1; i >= 0; i--) {
      const sp = splashes[i];
      sp.vy += 340 * dt;
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.life -= sp.decay * dt;

      if (sp.life <= 0) {
        splashes.splice(i, 1);
        continue;
      }

      sCtx.fillStyle = `rgba(48, 7, 6, ${sp.life * 0.85})`;
      sCtx.beginPath();
      sCtx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
      sCtx.fill();
    }

    for (let i = frameRivulets.length - 1; i >= 0; i--) {
      const rv = frameRivulets[i];
      if (rv.len < rv.maxLen) rv.len += rv.speed * dt;
      rv.life -= rv.decay * dt;

      if (rv.life <= 0) {
        frameRivulets.splice(i, 1);
        continue;
      }

      const rx = rv.xNorm * vw;
      const ry = bottomY;
      const a = Math.min(1, rv.life * 1.4) * 0.85;
      const g = sCtx.createLinearGradient(rx, ry, rx, ry + rv.len);
      g.addColorStop(0, `rgba(28, 3, 3, ${a})`);
      g.addColorStop(0.75, `rgba(44, 6, 6, ${a})`);
      g.addColorStop(1, `rgba(18, 2, 2, ${a})`);

      sCtx.strokeStyle = g;
      sCtx.lineWidth = rv.width;
      sCtx.lineCap = "round";
      sCtx.beginPath();
      sCtx.moveTo(rx, ry);
      sCtx.lineTo(rx, ry + rv.len);
      sCtx.stroke();

      sCtx.fillStyle = `rgba(46, 7, 6, ${a})`;
      sCtx.beginPath();
      sCtx.arc(rx, ry + rv.len, rv.width * 0.65, 0, Math.PI * 2);
      sCtx.fill();
    }

    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
})();
