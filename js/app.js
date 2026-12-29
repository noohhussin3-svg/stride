/* STRIDE Storefront — Main Application Logic (Zero-Dependency, Strict CSP & XSS-Safe) */
(function () {
  "use strict";

  var SEC = window.STRIDE_SEC;
  var CFG = window.STRIDE_CONFIG;
  var CATS = window.STRIDE_CATEGORIES;
  var PRODUCTS = window.STRIDE_PRODUCTS;
  var I18N = window.STRIDE_I18N;
  var EGYPT = window.STRIDE_EGYPT_DATA || [];

  var esc = SEC.escapeHtml;

  /* Fisher-Yates shuffle — preserves random Featured product order on every page load */
  function shuffleCopy(list) {
    var arr = list.slice();
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  /* Application State (Non-sensitive preferences stored locally) */
  var state = {
    lang: SEC.readJson("stride_lang", "ar") === "en" ? "en" : "ar",
    category: "all",
    search: "",
    sort: "featured",
    sizeFilter: "",
    shuffledOrder: shuffleCopy(PRODUCTS.map(function (p) { return p.id; })),
    selectedColors: {},
    bag: sanitizeBag(SEC.readJson("stride_bag", [])),
    wishlist: sanitizeWishlist(SEC.readJson("stride_wishlist", [])),
    savedSize: cleanSizeValue(SEC.readJson("stride_saved_size", "")),
    sfOpen: false,
    sfTab: "apparel",
    sfHeight: 172,
    sfWeight: 74,
    sfBuild: "avg",
    sfFit: "regular",
    sfFootLen: 27,
    sfFootFit: "snug",
    qvProductId: null,
    qvSize: "",
    qvQty: 1,
    aiPairedVisible: false,
    sanadStarted: false,
    sanadUser: null,
    toastTimer: null
  };

  PRODUCTS.forEach(function (p) {
    state.selectedColors[p.id] = p.colors[0].id;
  });

  function sanitizeBag(raw) {
    if (!Array.isArray(raw)) return [];
    var out = [];
    raw.forEach(function (item) {
      if (!item || typeof item !== "object") return;
      var prod = findProduct(item.productId);
      if (!prod) return;
      var color = findColor(prod, item.colorId);
      var size = prod.sizes.indexOf(item.size) >= 0 ? item.size : prod.sizes[0];
      out.push({
        productId: prod.id,
        colorId: color.id,
        size: size,
        qty: SEC.clampInt(item.qty, 1, 20, 1)
      });
    });
    return out;
  }

  function sanitizeWishlist(raw) {
    if (!Array.isArray(raw)) return [];
    return raw.filter(function (id) { return Boolean(findProduct(id)); });
  }

  function cleanSizeValue(raw) {
    var s = SEC.cleanText(raw, 20);
    return /^[a-zA-Z0-9\s،,]+$/.test(s) ? s : "";
  }

  function t(key) {
    var dict = I18N[state.lang] || I18N.ar;
    return dict[key] || I18N.ar[key] || key;
  }

  function findProduct(id) {
    for (var i = 0; i < PRODUCTS.length; i++) {
      if (PRODUCTS[i].id === id) return PRODUCTS[i];
    }
    return null;
  }

  function findColor(product, colorId) {
    for (var i = 0; i < product.colors.length; i++) {
      if (product.colors[i].id === colorId) return product.colors[i];
    }
    return product.colors[0];
  }

  function findCategory(catId) {
    for (var i = 0; i < CATS.length; i++) {
      if (CATS[i].id === catId) return CATS[i];
    }
    return CATS[0];
  }

  function findGovernorate(govName) {
    for (var i = 0; i < EGYPT.length; i++) {
      if (EGYPT[i].ar === govName || EGYPT[i].en === govName) return EGYPT[i];
    }
    return null;
  }

  function prodTitle(p) {
    return state.lang === "en" ? p.titleEn : p.titleAr;
  }

  function prodDesc(p) {
    return state.lang === "en" ? p.descEn : p.descAr;
  }

  function prodBadge(p) {
    return state.lang === "en" ? p.badgeEn : p.badgeAr;
  }

  function catLabel(c) {
    return state.lang === "en" ? c.en : c.ar;
  }

  function colorLabel(col) {
    return state.lang === "en" ? col.labelEn : col.labelAr;
  }

  function formatPrice(num) {
    var formatted = Number(num || 0).toLocaleString("en-US");
    return formatted + " " + t("currency");
  }

  function discountPercent(p) {
    if (!p.oldPrice || p.oldPrice <= p.price) return 0;
    return Math.round(((p.oldPrice - p.price) / p.oldPrice) * 100);
  }

  function bagCount() {
    return state.bag.reduce(function (sum, it) { return sum + it.qty; }, 0);
  }

  function bagSubtotal() {
    return state.bag.reduce(function (sum, it) {
      var p = findProduct(it.productId);
      return sum + (p ? p.price * it.qty : 0);
    }, 0);
  }

  function saveBag() {
    SEC.writeJson("stride_bag", state.bag);
  }

  function saveWishlist() {
    SEC.writeJson("stride_wishlist", state.wishlist);
  }

  /* ─────────────────────────── DOM Helpers ─────────────────────────── */
  function $(id) {
    return document.getElementById(id);
  }

  function showToast(msg) {
    var el = $("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.remove("hidden");
    if (state.toastTimer) clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(function () {
      el.classList.add("hidden");
    }, 2400);
  }

  function updateDocumentMeta() {
    var lang = state.lang;
    document.documentElement.lang = lang;
    document.documentElement.dir = t("dir");
    document.title = t("pageTitle");

    var descMeta = document.querySelector('meta[name="description"]');
    if (descMeta) descMeta.setAttribute("content", t("pageDesc"));

    var ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute("content", t("pageTitle"));

    var ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute("content", t("pageDesc"));

    var ogLocale = document.querySelector('meta[property="og:locale"]');
    if (ogLocale) ogLocale.setAttribute("content", lang === "en" ? "en_US" : "ar_EG");

    var twTitle = document.querySelector('meta[name="twitter:title"]');
    if (twTitle) twTitle.setAttribute("content", t("pageTitle"));

    var twDesc = document.querySelector('meta[name="twitter:description"]');
    if (twDesc) twDesc.setAttribute("content", t("pageDesc"));
  }

  function applyStaticTranslations() {
    updateDocumentMeta();
    var nodes = document.querySelectorAll("[data-i18n]");
    nodes.forEach(function (el) {
      var key = el.getAttribute("data-i18n");
      el.textContent = t(key);
    });
    var placeholders = document.querySelectorAll("[data-i18n-placeholder]");
    placeholders.forEach(function (el) {
      var key = el.getAttribute("data-i18n-placeholder");
      el.setAttribute("placeholder", t(key));
    });
    var sfToggle = $("sfToggleText");
    if (sfToggle) sfToggle.textContent = state.sfOpen ? t("sfCloseBtn") : t("sfOpenBtn");
    updateBagBadge();
  }

  function updateBagBadge() {
    var count = bagCount();
    var b1 = $("bagBadge");
    if (b1) b1.textContent = String(count);
  }

  /* ─────────────────────────── Navigation & Categories ─────────────────────────── */
  function countByCategory(catId) {
    if (catId === "all") return PRODUCTS.length;
    return PRODUCTS.filter(function (p) { return p.category === catId; }).length;
  }

  function renderNavCategories() {
    var desktopHtml = CATS.map(function (c) {
      var cls = "nav-cat-btn" + (state.category === c.id ? " is-active" : "");
      return '<button type="button" class="' + cls + '" data-cat-btn="' + esc(c.id) + '">' + esc(catLabel(c)) + "</button>";
    }).join("");
    $("desktopNav").innerHTML = desktopHtml;
    $("mobileNavCats").innerHTML = desktopHtml;

    var footerHtml = CATS.map(function (c) {
      return '<li><button type="button" data-cat-btn="' + esc(c.id) + '">' + esc(catLabel(c)) + "</button></li>";
    }).join("");
    $("footerCatsList").innerHTML = footerHtml;

    var pillsHtml = CATS.map(function (c) {
      var cls = "cat-pill" + (state.category === c.id ? " is-active" : "");
      return (
        '<button type="button" class="' + cls + '" data-cat-btn="' + esc(c.id) + '">' +
        "<span>" + esc(catLabel(c)) + "</span>" +
        '<span class="cat-pill-count">' + countByCategory(c.id) + "</span>" +
        "</button>"
      );
    }).join("");
    $("filterPills").innerHTML = pillsHtml;
  }

  /* ─────────────────────────── Product Filtering & Rendering ─────────────────────────── */
  function matchesSize(product, targetSize) {
    if (!targetSize) return true;
    var norm = targetSize.toUpperCase();
    return product.sizes.some(function (s) {
      return s.toUpperCase() === norm || s.toUpperCase().indexOf(norm) >= 0;
    });
  }

  function getFilteredProducts() {
    var q = state.search.toLowerCase();
    var filtered = PRODUCTS.filter(function (p) {
      if (state.category !== "all" && p.category !== state.category) return false;
      if (state.sizeFilter && !matchesSize(p, state.sizeFilter)) return false;
      if (q) {
        var cat = findCategory(p.category);
        var hay = [p.titleAr, p.titleEn, p.badgeAr, p.badgeEn, p.descAr, p.descEn, cat.ar, cat.en]
          .join(" ")
          .toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });

    if (state.sort === "price-asc") {
      filtered.sort(function (a, b) { return a.price - b.price; });
    } else if (state.sort === "price-desc") {
      filtered.sort(function (a, b) { return b.price - a.price; });
    } else {
      filtered.sort(function (a, b) {
        return state.shuffledOrder.indexOf(a.id) - state.shuffledOrder.indexOf(b.id);
      });
    }
    return filtered;
  }

  function renderActiveSizeBanner() {
    var banner = $("activeFilterBanner");
    if (!state.sizeFilter) {
      banner.classList.add("hidden");
      banner.innerHTML = "";
      return;
    }
    banner.classList.remove("hidden");
    banner.innerHTML =
      "<span>" + esc(t("filterSizeBanner")) + " <strong>" + esc(state.sizeFilter) + "</strong></span>" +
      '<button type="button" class="btn btn-secondary btn-sm" id="clearSizeFilterBtn">' + esc(t("clearFilterBtn")) + "</button>";
    $("clearSizeFilterBtn").addEventListener("click", function () {
      state.sizeFilter = "";
      renderActiveSizeBanner();
      renderProducts();
    });
  }

  function heartSvg(filled) {
    if (filled) {
      return '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>';
    }
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>';
  }

  function renderProducts() {
    var grid = $("productsGrid");
    var list = getFilteredProducts();

    if (list.length === 0) {
      grid.innerHTML =
        '<div class="empty-state">' +
        "<h3>" + esc(t("emptyTitle")) + "</h3>" +
        "<p>" + esc(t("emptyDesc")) + "</p>" +
        '<button type="button" class="btn btn-primary" id="emptyResetBtn">' + esc(t("resetFilters")) + "</button>" +
        "</div>";
      var rb = $("emptyResetBtn");
      if (rb) rb.addEventListener("click", resetAllFilters);
      return;
    }

    grid.innerHTML = list.map(function (p) {
      var activeCol = findColor(p, state.selectedColors[p.id]);
      var imgPath = SEC.isSafeRelativeAsset(activeCol.image) ? activeCol.image : "assets/images/stride-icon.jpg";
      var cat = findCategory(p.category);
      var isFav = state.wishlist.indexOf(p.id) >= 0;
      var disc = discountPercent(p);

      var swatches = p.colors.length > 1
        ? '<div class="product-swatches">' + p.colors.map(function (col) {
            var act = col.id === activeCol.id ? " is-active" : "";
            return (
              '<button type="button" class="swatch-btn' + act + '" data-swatch-prod="' + esc(p.id) + '" data-swatch-col="' + esc(col.id) + '" aria-label="' + esc(colorLabel(col)) + '">' +
              '<span class="swatch-dot ' + esc(col.swatchClass) + '"></span>' +
              "<span>" + esc(colorLabel(col)) + "</span>" +
              "</button>"
            );
          }).join("") + "</div>"
        : "";

      return (
        '<article class="product-card" data-product-card="' + esc(p.id) + '">' +
          '<div class="product-media" data-open-qv="' + esc(p.id) + '">' +
            '<img src="' + esc(imgPath) + '" alt="' + esc(prodTitle(p)) + '" loading="lazy" decoding="async" width="480" height="600" />' +
            '<span class="product-badge">' + esc(prodBadge(p)) + "</span>" +
            (disc > 0 ? '<span class="discount-badge">-' + disc + "%</span>" : "") +
            '<button type="button" class="wishlist-btn' + (isFav ? " is-active" : "") + '" data-toggle-fav="' + esc(p.id) + '" aria-label="Toggle favorite" aria-pressed="' + (isFav ? "true" : "false") + '">' +
              heartSvg(isFav) +
            "</button>" +
          "</div>" +
          '<div class="product-body">' +
            '<div class="product-cat">' + esc(catLabel(cat)) + "</div>" +
            '<h3 class="product-title" data-open-qv="' + esc(p.id) + '">' + esc(prodTitle(p)) + "</h3>" +
            '<div class="product-sizes-line">' + esc(p.sizes.join(" · ")) + "</div>" +
            swatches +
            '<div class="product-footer">' +
              '<div class="price-block">' +
                '<span class="price-current">' + esc(formatPrice(p.price)) + "</span>" +
                (p.oldPrice ? '<span class="price-old">' + esc(formatPrice(p.oldPrice)) + "</span>" : "") +
              "</div>" +
              '<button type="button" class="btn btn-primary btn-sm" data-open-qv="' + esc(p.id) + '">' + esc(t("addBtn")) + "</button>" +
            "</div>" +
          "</div>" +
        "</article>"
      );
    }).join("");
  }

  function resetAllFilters() {
    state.category = "all";
    state.search = "";
    state.sizeFilter = "";
    state.sort = "featured";
    $("searchInput").value = "";
    $("sortSelect").value = "featured";
    renderNavCategories();
    renderActiveSizeBanner();
    renderProducts();
  }

  /* ─────────────────────────── Size Finder ─────────────────────────── */
  function collectCatalogSizes() {
    var seen = Object.create(null);
    var out = [];
    PRODUCTS.forEach(function (p) {
      p.sizes.forEach(function (s) {
        if (!seen[s]) {
          seen[s] = true;
          out.push(s);
        }
      });
    });
    return out;
  }

  function computeApparelRec() {
    var score = (state.sfWeight - 52) * 0.75 + (state.sfHeight - 160) * 0.35;
    if (state.sfBuild === "slim") score -= 4;
    if (state.sfBuild === "ath") score += 4;
    if (state.sfFit === "loose") score += 5;

    var ladder = ["S", "M", "L", "XL", "2XL", "3XL"];
    var idx = 0;
    if (score < 12) idx = 0;
    else if (score < 21) idx = 1;
    else if (score < 30) idx = 2;
    else if (score < 39) idx = 3;
    else if (score < 48) idx = 4;
    else idx = 5;

    return { size: ladder[idx], alt: ladder[Math.min(ladder.length - 1, idx + 1)] };
  }

  function computeFootwearRec() {
    var cm = Number(state.sfFootLen) + (state.sfFootFit === "comfort" ? 0.4 : 0);
    var size = "42";
    var alt = "43";
    if (cm < 25.8) { size = "41"; alt = "42"; }
    else if (cm < 26.6) { size = "42"; alt = "43"; }
    else if (cm < 27.4) { size = "43"; alt = "44"; }
    else if (cm < 28.2) { size = "44"; alt = "45"; }
    else { size = "45"; alt = "44"; }
    return { size: size, alt: alt };
  }

  function renderSizeFinder() {
    var body = $("sfBody");
    var toggle = $("sfToggleBtn");
    toggle.setAttribute("aria-expanded", state.sfOpen ? "true" : "false");
    $("sfToggleText").textContent = state.sfOpen ? t("sfCloseBtn") : t("sfOpenBtn");
    body.classList.toggle("hidden", !state.sfOpen);
    if (!state.sfOpen) return;

    var rec = state.sfTab === "apparel" ? computeApparelRec() : computeFootwearRec();
    var allSizes = collectCatalogSizes();

    var controlsHtml = state.sfTab === "apparel"
      ? (
          '<div class="sf-slider-group">' +
            '<label for="sfHeight">' + esc(t("sfHeight")) + '<span class="sf-slider-val" id="sfHeightVal">' + state.sfHeight + " cm</span></label>" +
            '<input id="sfHeight" type="range" min="150" max="205" value="' + state.sfHeight + '" />' +
          "</div>" +
          '<div class="sf-slider-group">' +
            '<label for="sfWeight">' + esc(t("sfWeight")) + '<span class="sf-slider-val" id="sfWeightVal">' + state.sfWeight + " kg</span></label>" +
            '<input id="sfWeight" type="range" min="45" max="135" value="' + state.sfWeight + '" />' +
          "</div>" +
          '<div><div class="qv-label">' + esc(t("sfBuild")) + '</div><div class="sf-pills">' +
            [["slim", "sfBuildSlim"], ["avg", "sfBuildAvg"], ["ath", "sfBuildAth"]].map(function (b) {
              return '<button type="button" class="sf-pill' + (state.sfBuild === b[0] ? " is-active" : "") + '" data-sf-build="' + b[0] + '">' + esc(t(b[1])) + "</button>";
            }).join("") +
          "</div></div>" +
          '<div><div class="qv-label">' + esc(t("sfFit")) + '</div><div class="sf-pills">' +
            [["regular", "sfFitRegular"], ["loose", "sfFitLoose"]].map(function (f) {
              return '<button type="button" class="sf-pill' + (state.sfFit === f[0] ? " is-active" : "") + '" data-sf-fit="' + f[0] + '">' + esc(t(f[1])) + "</button>";
            }).join("") +
          "</div></div>"
        )
      : (
          '<div class="sf-slider-group">' +
            '<label for="sfFootLen">' + esc(t("sfFootLen")) + '<span class="sf-slider-val" id="sfFootVal">' + state.sfFootLen.toFixed(1) + " cm</span></label>" +
            '<input id="sfFootLen" type="range" min="24.5" max="30" step="0.5" value="' + state.sfFootLen + '" />' +
          "</div>" +
          '<div><div class="qv-label">' + esc(t("sfFootFit")) + '</div><div class="sf-pills">' +
            [["snug", "sfFootSnug"], ["comfort", "sfFootComfort"]].map(function (f) {
              return '<button type="button" class="sf-pill' + (state.sfFootFit === f[0] ? " is-active" : "") + '" data-sf-foot-fit="' + f[0] + '">' + esc(t(f[1])) + "</button>";
            }).join("") +
          "</div></div>"
        );

    body.innerHTML =
      '<div class="sf-tabs">' +
        '<button type="button" class="sf-tab' + (state.sfTab === "apparel" ? " is-active" : "") + '" data-sf-tab="apparel">' + esc(t("sfTabApparel")) + "</button>" +
        '<button type="button" class="sf-tab' + (state.sfTab === "footwear" ? " is-active" : "") + '" data-sf-tab="footwear">' + esc(t("sfTabFootwear")) + "</button>" +
      "</div>" +
      '<div class="sf-grid">' +
        '<div class="sf-controls">' + controlsHtml + "</div>" +
        '<div class="sf-result-box">' +
          '<div class="sf-result-label">' + esc(t("sfRecLabel")) + "</div>" +
          '<div class="sf-result-size">' + esc(rec.size) + "</div>" +
          '<div class="sf-result-meta">' + esc(t("sfAltLabel")) + " <strong>" + esc(rec.alt) + "</strong>" +
            (state.savedSize ? " · " + esc(t("sfSavedPrefix")) + " <strong>" + esc(state.savedSize) + "</strong>" : "") +
          "</div>" +
          '<button type="button" class="btn btn-accent btn-block" id="sfApplyBtn">' + esc(t("sfFilterBtn")) + " " + esc(rec.size) + "</button>" +
          '<div class="sf-available-sizes">' + esc(t("sfAvailableLabel")) + " " + esc(allSizes.join(" · ")) + "</div>" +
        "</div>" +
      "</div>";

    var hEl = $("sfHeight");
    if (hEl) hEl.addEventListener("input", function () { state.sfHeight = Number(hEl.value); renderSizeFinder(); });
    var wEl = $("sfWeight");
    if (wEl) wEl.addEventListener("input", function () { state.sfWeight = Number(wEl.value); renderSizeFinder(); });
    var fEl = $("sfFootLen");
    if (fEl) fEl.addEventListener("input", function () { state.sfFootLen = Number(fEl.value); renderSizeFinder(); });

    $("sfApplyBtn").addEventListener("click", function () {
      state.savedSize = rec.size;
      SEC.writeJson("stride_saved_size", rec.size);
      state.sizeFilter = rec.size;
      state.category = "all";
      renderNavCategories();
      renderActiveSizeBanner();
      renderProducts();
      renderSizeFinder();
      $("catalogSection").scrollIntoView({ behavior: "smooth" });
    });
  }

  /* ─────────────────────────── Overlay Management ─────────────────────────── */
  function closeAllOverlays() {
    $("backdrop").classList.add("hidden");
    ["quickViewModal", "bagDrawer", "checkoutModal", "sanadDrawer", "accountModal"].forEach(function (id) {
      $(id).classList.add("hidden");
    });
    document.body.classList.remove("no-scroll");
  }

  function openOverlay(id) {
    closeAllOverlays();
    $("backdrop").classList.remove("hidden");
    $(id).classList.remove("hidden");
  }

  /* ─────────────────────────── Quick View Modal ─────────────────────────── */
  function openQuickView(prodId) {
    var p = findProduct(prodId);
    if (!p) return;
    state.qvProductId = p.id;
    state.qvSize = p.sizes[0];
    state.qvQty = 1;
    renderQuickView();
    openOverlay("quickViewModal");
  }

  function renderQuickView() {
    var p = findProduct(state.qvProductId);
    if (!p) return;
    var activeCol = findColor(p, state.selectedColors[p.id]);
    var imgPath = SEC.isSafeRelativeAsset(activeCol.image) ? activeCol.image : "assets/images/stride-icon.jpg";
    var cat = findCategory(p.category);

    var related = PRODUCTS.filter(function (x) { return x.id !== p.id; });
    related = related.filter(function (x) { return x.category !== p.category; }).slice(0, 3);
    if (related.length < 3) {
      related = related.concat(PRODUCTS.filter(function (x) { return x.id !== p.id && related.indexOf(x) === -1; }).slice(0, 3 - related.length));
    }

    var thumbs = p.colors.map(function (col) {
      var act = col.id === activeCol.id ? " is-active" : "";
      var thumbImg = SEC.isSafeRelativeAsset(col.image) ? col.image : "assets/images/stride-icon.jpg";
      return (
        '<button type="button" class="qv-thumb-btn' + act + '" data-qv-color="' + esc(col.id) + '">' +
          '<img src="' + esc(thumbImg) + '" alt="' + esc(colorLabel(col)) + '" />' +
          "<span>" + esc(colorLabel(col)) + "</span>" +
        "</button>"
      );
    }).join("");

    var sizeBtns = p.sizes.map(function (s) {
      var act = s === state.qvSize ? " is-active" : "";
      return '<button type="button" class="size-btn' + act + '" data-qv-size="' + esc(s) + '">' + esc(s) + "</button>";
    }).join("");

    var relHtml = related.map(function (r) {
      var rc = r.colors[0];
      var rimg = SEC.isSafeRelativeAsset(rc.image) ? rc.image : "assets/images/stride-icon.jpg";
      return (
        '<button type="button" class="mini-card" data-open-qv="' + esc(r.id) + '">' +
          '<img src="' + esc(rimg) + '" alt="' + esc(prodTitle(r)) + '" loading="lazy" />' +
          '<div class="mini-card-body">' +
            '<div class="mini-card-title">' + esc(prodTitle(r)) + "</div>" +
            '<div class="mini-card-price">' + esc(formatPrice(r.price)) + "</div>" +
          "</div>" +
        "</button>"
      );
    }).join("");

    $("qvContent").innerHTML =
      '<div class="qv-grid">' +
        '<div class="qv-media"><img src="' + esc(imgPath) + '" alt="' + esc(prodTitle(p)) + '" /></div>' +
        "<div>" +
          '<div class="qv-cat">' + esc(catLabel(cat)) + " · " + esc(prodBadge(p)) + "</div>" +
          '<h3 class="qv-title">' + esc(prodTitle(p)) + "</h3>" +
          '<div class="qv-price-row">' +
            '<span class="qv-price">' + esc(formatPrice(p.price)) + "</span>" +
            (p.oldPrice ? '<span class="qv-old">' + esc(formatPrice(p.oldPrice)) + "</span>" : "") +
          "</div>" +
          '<p class="qv-desc">' + esc(prodDesc(p)) + "</p>" +
          '<div class="qv-label">' + esc(t("colorLabel")) + " " + esc(colorLabel(activeCol)) + "</div>" +
          '<div class="qv-thumbs">' + thumbs + "</div>" +
          '<div class="qv-label">' + esc(t("sizeLabel")) + " " + esc(state.qvSize) + "</div>" +
          '<div class="qv-sizes">' + sizeBtns + "</div>" +
          '<div class="qty-row">' +
            '<span class="qv-label">' + esc(t("qtyLabel")) + "</span>" +
            '<div class="qty-control">' +
              '<button type="button" id="qvQtyMinus" aria-label="Decrease">−</button>' +
              '<span id="qvQtyVal">' + state.qvQty + "</span>" +
              '<button type="button" id="qvQtyPlus" aria-label="Increase">+</button>' +
            "</div>" +
          "</div>" +
          '<button type="button" class="btn btn-primary btn-block" id="qvAddToBagBtn">' + esc(t("addBtn")) + " — " + esc(formatPrice(p.price * state.qvQty)) + "</button>" +
        "</div>" +
      "</div>" +
      '<div class="qv-related">' +
        "<h4>" + esc(t("relatedTitle")) + "</h4>" +
        '<div class="qv-related-grid">' + relHtml + "</div>" +
      "</div>";

    $("qvQtyMinus").addEventListener("click", function () {
      state.qvQty = Math.max(1, state.qvQty - 1);
      renderQuickView();
    });
    $("qvQtyPlus").addEventListener("click", function () {
      state.qvQty = Math.min(20, state.qvQty + 1);
      renderQuickView();
    });
    $("qvAddToBagBtn").addEventListener("click", function () {
      addToBag(p.id, activeCol.id, state.qvSize, state.qvQty);
      showToast(t("addedToast"));
      openBagDrawer();
    });
  }

  /* ─────────────────────────── Shopping Bag Drawer ─────────────────────────── */
  function addToBag(productId, colorId, size, qty) {
    var existing = null;
    for (var i = 0; i < state.bag.length; i++) {
      var it = state.bag[i];
      if (it.productId === productId && it.colorId === colorId && it.size === size) {
        existing = it;
        break;
      }
    }
    if (existing) existing.qty = SEC.clampInt(existing.qty + qty, 1, 20, 1);
    else state.bag.push({ productId: productId, colorId: colorId, size: size, qty: SEC.clampInt(qty, 1, 20, 1) });
    saveBag();
    updateBagBadge();
  }

  function openBagDrawer() {
    renderBagDrawer();
    openOverlay("bagDrawer");
  }

  function renderBagDrawer() {
    var body = $("bagBody");
    var footer = $("bagFooter");
    var sub = bagSubtotal();
    var threshold = CFG.freeShippingThreshold;
    var pct = Math.min(100, Math.round((sub / threshold) * 100));
    var isFree = sub >= threshold;
    var diff = Math.max(0, threshold - sub);

    if (state.bag.length === 0) {
      body.innerHTML =
        '<div class="empty-state">' +
          "<h3>" + esc(t("bagEmptyTitle")) + "</h3>" +
          "<p>" + esc(t("bagEmptyDesc")) + "</p>" +
        "</div>";
      footer.innerHTML = "";
      return;
    }

    var shipBanner =
      '<div class="free-ship-box' + (isFree ? " is-free" : "") + '">' +
        "<div>" + (isFree
          ? esc(t("freeShipCongrats"))
          : esc(t("freeShipAddPrefix")) + " " + esc(formatPrice(diff)) + " " + esc(t("freeShipAddSuffix"))) +
        "</div>" +
        '<progress class="ship-meter" max="100" value="' + pct + '"></progress>' +
      "</div>";

    var itemsHtml = state.bag.map(function (it, idx) {
      var p = findProduct(it.productId);
      if (!p) return "";
      var col = findColor(p, it.colorId);
      var img = SEC.isSafeRelativeAsset(col.image) ? col.image : "assets/images/stride-icon.jpg";
      return (
        '<div class="bag-item">' +
          '<img src="' + esc(img) + '" alt="' + esc(prodTitle(p)) + '" />' +
          "<div>" +
            '<div class="bag-item-title">' + esc(prodTitle(p)) + "</div>" +
            '<div class="bag-item-meta">' + esc(colorLabel(col)) + " · " + esc(t("sizeLabel")) + " " + esc(it.size) + "</div>" +
            '<div class="bag-item-actions">' +
              '<div class="qty-control">' +
                '<button type="button" data-bag-dec="' + idx + '" aria-label="Decrease">−</button>' +
                "<span>" + it.qty + "</span>" +
                '<button type="button" data-bag-inc="' + idx + '" aria-label="Increase">+</button>' +
              "</div>" +
              "<strong>" + esc(formatPrice(p.price * it.qty)) + "</strong>" +
            "</div>" +
            '<button type="button" class="remove-btn" data-bag-rem="' + idx + '">' + esc(t("removeBtn")) + "</button>" +
          "</div>" +
        "</div>"
      );
    }).join("");

    var aiHtml = "";
    if (state.aiPairedVisible) {
      var bagIds = state.bag.map(function (x) { return x.productId; });
      var firstProd = findProduct(state.bag[0].productId);
      var desiredCat = firstProd && firstProd.category === "football-boots" ? "sportswear" : "football-boots";
      var recs = PRODUCTS.filter(function (p) { return p.category === desiredCat && bagIds.indexOf(p.id) === -1; }).slice(0, 3);
      if (recs.length === 0) {
        recs = PRODUCTS.filter(function (p) { return bagIds.indexOf(p.id) === -1; }).slice(0, 3);
      }
      aiHtml =
        '<div class="ai-pair-box">' +
          "<h4>" + esc(t("aiPairTitle")) + "</h4>" +
          '<div class="ai-pair-list">' + recs.map(function (r) {
            var rc = r.colors[0];
            var rimg = SEC.isSafeRelativeAsset(rc.image) ? rc.image : "assets/images/stride-icon.jpg";
            return (
              '<div class="ai-pair-item">' +
                '<img src="' + esc(rimg) + '" alt="' + esc(prodTitle(r)) + '" />' +
                '<div class="ai-pair-info">' +
                  '<div class="ai-pair-name">' + esc(prodTitle(r)) + "</div>" +
                  '<div class="ai-pair-sub">' + esc(colorLabel(rc)) + " · " + esc(formatPrice(r.price)) + "</div>" +
                "</div>" +
                '<button type="button" class="btn btn-secondary btn-sm" data-open-qv="' + esc(r.id) + '">' + esc(t("addBtn")) + "</button>" +
              "</div>"
            );
          }).join("") + "</div>" +
        "</div>";
    }

    body.innerHTML = shipBanner + itemsHtml + aiHtml;
    footer.innerHTML =
      '<div class="subtotal-row"><span>' + esc(t("subtotalLabel")) + "</span><span>" + esc(formatPrice(sub)) + "</span></div>" +
      '<button type="button" class="btn btn-secondary btn-block" id="aiPairBtn">' + esc(t("aiStyleBtn")) + "</button>" +
      '<button type="button" class="btn btn-primary btn-block" id="openCheckoutBtn">' + esc(t("checkoutBtn")) + "</button>";

    $("aiPairBtn").addEventListener("click", function () {
      state.aiPairedVisible = !state.aiPairedVisible;
      renderBagDrawer();
    });
    $("openCheckoutBtn").addEventListener("click", openCheckoutModal);
  }

  /* ─────────────────────────── Checkout Modal (WhatsApp + Copy, Zero Server Risk) ─────────────────────────── */
  function fillGovernorateSelect(selectEl, selectedVal) {
    var placeholder = state.lang === "en" ? "Select governorate..." : "اختر المحافظة...";
    var opts = '<option value="">' + esc(placeholder) + "</option>";
    opts += EGYPT.map(function (g) {
      var label = state.lang === "en" ? g.en : g.ar;
      var sel = selectedVal === g.ar ? " selected" : "";
      return '<option value="' + esc(g.ar) + '"' + sel + ">" + esc(label) + "</option>";
    }).join("");
    selectEl.innerHTML = opts;
  }

  function fillAreaSelect(selectEl, govAr) {
    var placeholder = state.lang === "en" ? "Select area..." : "اختر المنطقة...";
    var opts = '<option value="">' + esc(placeholder) + "</option>";
    var gov = findGovernorate(govAr);
    if (gov && Array.isArray(gov.districts)) {
      opts += gov.districts.map(function (d) {
        var label = state.lang === "en" ? d.en : d.ar;
        return '<option value="' + esc(label) + '">' + esc(label) + "</option>";
      }).join("");
    }
    selectEl.innerHTML = opts;
  }

  function openCheckoutModal() {
    var sub = bagSubtotal();
    var isFree = sub >= CFG.freeShippingThreshold;
    var defaultGov = EGYPT.length ? EGYPT[0].ar : "";
    var defaultFee = isFree ? 0 : (EGYPT.length ? EGYPT[0].defaultFee : 60);

    $("checkoutContent").innerHTML =
      '<h3 class="qv-title">' + esc(t("checkoutTitle")) + "</h3>" +
      '<div class="form-alert form-alert--info">' + esc(t("securityNote")) + "</div>" +
      '<form id="checkoutForm" class="form-stack" novalidate>' +
        '<input type="text" class="hp-field" id="coHp" name="website" tabindex="-1" autocomplete="off" />' +
        '<div class="form-group"><label for="coName">' + esc(t("fullName")) + '</label><input class="form-input" id="coName" type="text" maxlength="80" autocomplete="name" required /></div>' +
        '<div class="form-row-2">' +
          '<div class="form-group"><label for="coPhone1">' + esc(t("phone1")) + '</label><input class="form-input" id="coPhone1" type="tel" inputmode="tel" maxlength="16" placeholder="01XXXXXXXXX" required /></div>' +
          '<div class="form-group"><label for="coPhone2">' + esc(t("phone2")) + '</label><input class="form-input" id="coPhone2" type="tel" inputmode="tel" maxlength="16" placeholder="01XXXXXXXXX" /></div>' +
        "</div>" +
        '<div class="form-row-2">' +
          '<div class="form-group"><label for="coGov">' + esc(t("governorate")) + '</label><select class="form-select" id="coGov" required></select></div>' +
          '<div class="form-group"><label for="coArea">' + esc(t("area")) + '</label><select class="form-select" id="coArea" required></select></div>' +
        "</div>" +
        '<div class="form-group"><label for="coAddr">' + esc(t("streetAddress")) + '</label><textarea class="form-textarea" id="coAddr" maxlength="220" required></textarea></div>' +
        '<div class="form-group"><label for="coPay">' + esc(t("paymentMethod")) + '</label>' +
          '<select class="form-select" id="coPay">' +
            '<option value="' + esc(t("payCOD")) + '">' + esc(t("payCOD")) + "</option>" +
            '<option value="' + esc(t("payInsta")) + '">' + esc(t("payInsta")) + "</option>" +
            '<option value="' + esc(t("payVodafone")) + '">' + esc(t("payVodafone")) + "</option>" +
            '<option value="' + esc(t("payEtisalat")) + '">' + esc(t("payEtisalat")) + "</option>" +
          "</select>" +
        "</div>" +
        '<div class="form-group"><label for="coNotes">' + esc(t("orderNotes")) + '</label><input class="form-input" id="coNotes" type="text" maxlength="180" /></div>' +
        '<div class="order-summary-card" id="coSummary">' +
          '<div class="order-summary-line"><span>' + esc(t("subtotalLabel")) + "</span><strong>" + esc(formatPrice(sub)) + "</strong></div>" +
          '<div class="order-summary-line"><span>' + esc(t("shippingFee")) + '</span><strong id="coShipFee">' + (isFree ? esc(t("freeLabel")) : esc(formatPrice(defaultFee))) + "</strong></div>" +
          '<div class="order-summary-line order-summary-total"><span>' + esc(t("totalLabel")) + '</span><strong id="coGrandTotal">' + esc(formatPrice(sub + defaultFee)) + "</strong></div>" +
        "</div>" +
        '<div id="coAlert" class="hidden"></div>' +
        '<button type="submit" class="btn btn-whatsapp btn-block">' + esc(t("sendWhatsApp")) + "</button>" +
        '<button type="button" class="btn btn-secondary btn-block" id="coCopyBtn">' + esc(t("copyOrder")) + "</button>" +
      "</form>";

    var govSel = $("coGov");
    var areaSel = $("coArea");
    fillGovernorateSelect(govSel, defaultGov);
    fillAreaSelect(areaSel, defaultGov);

    function currentFee() {
      if (sub >= CFG.freeShippingThreshold) return 0;
      var g = findGovernorate(govSel.value);
      return g ? Number(g.defaultFee || 60) : 60;
    }

    govSel.addEventListener("change", function () {
      fillAreaSelect(areaSel, govSel.value);
      var fee = currentFee();
      $("coShipFee").textContent = fee === 0 ? t("freeLabel") : formatPrice(fee);
      $("coGrandTotal").textContent = formatPrice(sub + fee);
    });

    function validateAndBuildSummary() {
      var alertEl = $("coAlert");
      function fail(msg) {
        alertEl.className = "form-alert form-alert--error";
        alertEl.textContent = msg;
        return null;
      }

      if (SEC.isHoneypotTriggered($("coHp"))) return null;
      if (!SEC.checkRateLimit("checkout", 1500)) return fail(t("errSpam"));

      var name = SEC.cleanText($("coName").value, 80);
      var phone1 = SEC.normalizeEgyptPhone($("coPhone1").value);
      var phone2Raw = SEC.cleanText($("coPhone2").value, 16);
      var phone2 = phone2Raw ? SEC.normalizeEgyptPhone(phone2Raw) : "";
      var gov = SEC.cleanText(govSel.value, 50);
      var area = SEC.cleanText(areaSel.value, 80);
      var addr = SEC.cleanText($("coAddr").value, 220);
      var pay = SEC.cleanText($("coPay").value, 50);
      var notes = SEC.cleanText($("coNotes").value, 180);

      if (!SEC.isValidFullName(name)) return fail(t("errName"));
      if (!SEC.isValidEgyptPhone(phone1)) return fail(t("errPhone"));
      if (phone2 && !SEC.isValidEgyptPhone(phone2)) return fail(t("errPhone"));
      if (!gov) return fail(t("errGov"));
      if (!area) return fail(t("errArea"));
      if (addr.length < 8) return fail(t("errAddress"));

      var fee = currentFee();
      var lines = [
        "طلب جديد من متجر STRIDE | سترايد",
        "---------------------------",
        "الاسم: " + name,
        "الهاتف: " + phone1 + (phone2 ? " / " + phone2 : ""),
        "المحافظة: " + gov + " — " + area,
        "العنوان: " + addr,
        "طريقة الدفع: " + pay,
        "---------------------------",
        "المنتجات:"
      ];
      state.bag.forEach(function (it) {
        var p = findProduct(it.productId);
        if (!p) return;
        var col = findColor(p, it.colorId);
        lines.push("- " + p.titleAr + " (" + col.labelAr + " | مقاس " + it.size + ") × " + it.qty + " = " + (p.price * it.qty) + " ج.م");
      });
      lines.push("---------------------------");
      lines.push("الإجمالي الفرعي: " + sub + " ج.م");
      lines.push("الشحن: " + (fee === 0 ? "مجاني" : fee + " ج.م"));
      lines.push("الإجمالي النهائي: " + (sub + fee) + " ج.م");
      if (notes) lines.push("ملاحظات: " + notes);

      alertEl.className = "form-alert form-alert--success";
      alertEl.textContent = t("orderReadyMsg");
      return lines.join("\n");
    }

    $("checkoutForm").addEventListener("submit", function (e) {
      e.preventDefault();
      var summary = validateAndBuildSummary();
      if (!summary) return;
      var url = SEC.buildSafeWhatsAppUrl(CFG.whatsappDigits, summary);
      window.open(url, "_blank", "noopener,noreferrer");
    });

    $("coCopyBtn").addEventListener("click", function () {
      var summary = validateAndBuildSummary();
      if (!summary || !navigator.clipboard) return;
      navigator.clipboard.writeText(summary).then(function () {
        showToast(t("copiedToast"));
      }).catch(function () {});
    });

    openOverlay("checkoutModal");
  }

  /* ─────────────────────────── Sanad Assistant Drawer ─────────────────────────── */
  function openSanadDrawer() {
    renderSanadDrawer();
    openOverlay("sanadDrawer");
  }

  function renderSanadDrawer() {
    var body = $("sanadBody");
    var footer = $("sanadFooter");

    if (!state.sanadStarted) {
      var defaultGov = EGYPT.length ? EGYPT[0].ar : "";
      body.innerHTML =
        '<div class="sanad-status-pill">' + esc(t("sanadHours")) + "</div>" +
        '<form id="sanadStartForm" class="form-stack" novalidate>' +
          '<input type="text" class="hp-field" id="snHp" tabindex="-1" autocomplete="off" />' +
          '<div class="form-group"><label for="snName">' + esc(t("fullName")) + '</label><input class="form-input" id="snName" type="text" maxlength="80" required /></div>' +
          '<div class="form-group"><label for="snPhone1">' + esc(t("phone1")) + '</label><input class="form-input" id="snPhone1" type="tel" inputmode="tel" maxlength="16" placeholder="01XXXXXXXXX" required /></div>' +
          '<div class="form-group"><label for="snPhone2">' + esc(t("phone2")) + '</label><input class="form-input" id="snPhone2" type="tel" inputmode="tel" maxlength="16" placeholder="01XXXXXXXXX" /></div>' +
          '<div class="form-row-2">' +
            '<div class="form-group"><label for="snGov">' + esc(t("governorate")) + '</label><select class="form-select" id="snGov" required></select></div>' +
            '<div class="form-group"><label for="snArea">' + esc(t("area")) + '</label><select class="form-select" id="snArea" required></select></div>' +
          "</div>" +
          '<div id="snError" class="form-alert form-alert--error hidden"></div>' +
          '<button type="submit" class="btn btn-accent btn-block">' + esc(t("sanadStartBtn")) + "</button>" +
        "</form>";
      footer.innerHTML = "";

      var govSel = $("snGov");
      var areaSel = $("snArea");
      fillGovernorateSelect(govSel, defaultGov);
      fillAreaSelect(areaSel, defaultGov);
      govSel.addEventListener("change", function () { fillAreaSelect(areaSel, govSel.value); });

      $("sanadStartForm").addEventListener("submit", function (e) {
        e.preventDefault();
        var errEl = $("snError");
        function fail(msg) {
          errEl.textContent = msg;
          errEl.classList.remove("hidden");
        }
        if (SEC.isHoneypotTriggered($("snHp"))) return;
        if (!SEC.checkRateLimit("sanadStart", 1000)) return fail(t("errSpam"));

        var name = SEC.cleanText($("snName").value, 80);
        var p1 = SEC.normalizeEgyptPhone($("snPhone1").value);
        var p2Raw = SEC.cleanText($("snPhone2").value, 16);
        var p2 = p2Raw ? SEC.normalizeEgyptPhone(p2Raw) : "";
        var gov = SEC.cleanText(govSel.value, 50);
        var area = SEC.cleanText(areaSel.value, 80);

        if (!SEC.isValidFullName(name)) return fail(t("errName"));
        if (!SEC.isValidEgyptPhone(p1)) return fail(t("errPhone"));
        if (p2 && !SEC.isValidEgyptPhone(p2)) return fail(t("errPhone"));
        if (!gov) return fail(t("errGov"));
        if (!area) return fail(t("errArea"));

        state.sanadStarted = true;
        state.sanadUser = { name: name, phone: p1, gov: gov, area: area };
        renderSanadDrawer();
      });
      return;
    }

    var u = state.sanadUser;
    var govObj = findGovernorate(u.gov);
    var feeText = govObj ? formatPrice(govObj.defaultFee) : formatPrice(65);
    var welcomeMsg = t("sanadWelcome") + " " + u.name + "! " + t("sanadBotIntro");

    body.innerHTML =
      '<div class="sanad-chat-log" id="sanadChatLog">' +
        '<div class="chat-bubble chat-bubble--bot">' + esc(welcomeMsg) + "</div>" +
      "</div>" +
      '<div class="quick-replies">' +
        '<button type="button" class="sf-pill" data-sanad-q="size">' + esc(t("sanadQuickSize")) + "</button>" +
        '<button type="button" class="sf-pill" data-sanad-q="ship">' + esc(t("sanadQuickShip")) + "</button>" +
        '<button type="button" class="sf-pill" data-sanad-q="return">' + esc(t("sanadQuickReturn")) + "</button>" +
        '<button type="button" class="sf-pill" data-sanad-q="pay">' + esc(t("sanadQuickPay")) + "</button>" +
        '<a class="sf-pill" href="' + esc(SEC.buildSafeWhatsAppUrl(CFG.whatsappDigits, "مرحباً STRIDE، أنا " + u.name + " من " + u.gov)) + '" target="_blank" rel="noopener noreferrer">' + esc(t("sanadQuickWa")) + "</a>" +
      "</div>";

    footer.innerHTML =
      '<form id="sanadMsgForm" class="form-row-2">' +
        '<input class="form-input" id="sanadMsgInput" type="text" maxlength="200" placeholder="' + esc(t("sanadInputPlaceholder")) + '" />' +
        '<button type="submit" class="btn btn-accent">' + esc(t("sanadSend")) + "</button>" +
      "</form>";

    function appendBubble(role, text) {
      var div = document.createElement("div");
      div.className = "chat-bubble " + (role === "user" ? "chat-bubble--user" : "chat-bubble--bot");
      div.textContent = text;
      $("sanadChatLog").appendChild(div);
      div.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }

    function replyFor(topic) {
      var ar = state.lang === "ar";
      if (topic === "size" || /مقاس|size/i.test(topic)) {
        return ar
          ? "تقدر تفتح أداة «اعرف مقاسك» أعلى الكتالوج وتحط طولك ووزنك أو طول قدمك وهيرشحلك المقاس المناسب فوراً."
          : "Open the Size Finder right above the catalog to enter your height, weight, or foot length for an instant match.";
      }
      if (topic === "ship" || /شحن|توصيل|ship|deliver/i.test(topic)) {
        return ar
          ? "الشحن لمحافظتك (" + u.gov + ") تقريباً " + feeText + " والتوصيل خلال 24–72 ساعة. الشحن مجاني تماماً للطلبات فوق 3,000 ج.م."
          : "Shipping to " + u.gov + " is approximately " + feeText + " (24–72h). Free shipping automatically applies over 3,000 EGP.";
      }
      if (topic === "return" || /استبدال|استرجاع|return|exchange/i.test(topic)) {
        return ar
          ? "يحق لك الاستبدال أو الاسترجاع خلال 14 يوماً من الاستلام بشرط تكون القطعة بحالتها الأصلية ومعاها البطاقات والعبوة."
          : "You can exchange or return items within 14 days of delivery as long as they remain unused with original tags and packaging.";
      }
      if (topic === "pay" || /دفع|pay|cash|insta/i.test(topic)) {
        return ar
          ? "طرق الدفع المتاحة: كاش عند الاستلام، إنستاباي، فودافون كاش، واتصالات كاش."
          : "Available payment methods: Cash on Delivery, InstaPay, Vodafone Cash, and Etisalat Cash.";
      }
      return ar
        ? "تم استلام رسالتك. للرد المباشر من فريق المبيعات تقدر تتواصل معانا واتساب على " + CFG.supportPhonePrimary + " أو " + CFG.supportPhoneSecondary + "."
        : "Thanks for your message! For live support, reach our team on WhatsApp at " + CFG.supportPhonePrimary + " or " + CFG.supportPhoneSecondary + ".";
    }

    body.querySelectorAll("[data-sanad-q]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var q = btn.getAttribute("data-sanad-q");
        appendBubble("user", btn.textContent);
        appendBubble("bot", replyFor(q));
      });
    });

    $("sanadMsgForm").addEventListener("submit", function (e) {
      e.preventDefault();
      var txt = SEC.cleanText($("sanadMsgInput").value, 200);
      if (!txt) return;
      if (!SEC.checkRateLimit("sanadMsg", 500)) return;
      appendBubble("user", txt);
      $("sanadMsgInput").value = "";
      appendBubble("bot", replyFor(txt));
    });
  }

  /* ─────────────────────────── Account & Wishlist Modal ─────────────────────────── */
  function openAccountModal() {
    renderAccountModal();
    openOverlay("accountModal");
  }

  function renderAccountModal() {
    var favs = state.wishlist.map(findProduct).filter(Boolean);
    var favHtml = favs.length === 0
      ? '<p class="sf-result-meta">' + esc(t("wishlistEmpty")) + "</p>"
      : '<div class="wishlist-grid">' + favs.map(function (p) {
          var col = p.colors[0];
          var img = SEC.isSafeRelativeAsset(col.image) ? col.image : "assets/images/stride-icon.jpg";
          return (
            '<div class="wishlist-row">' +
              '<img src="' + esc(img) + '" alt="' + esc(prodTitle(p)) + '" />' +
              '<div class="wishlist-row-info">' +
                '<div class="bag-item-title">' + esc(prodTitle(p)) + "</div>" +
                '<div class="mini-card-price">' + esc(formatPrice(p.price)) + "</div>" +
              "</div>" +
              '<button type="button" class="btn btn-primary btn-sm" data-open-qv="' + esc(p.id) + '">' + esc(t("addBtn")) + "</button>" +
              '<button type="button" class="remove-btn" data-toggle-fav="' + esc(p.id) + '">' + esc(t("removeBtn")) + "</button>" +
            "</div>"
          );
        }).join("") + "</div>";

    $("accountContent").innerHTML =
      '<h3 class="qv-title">' + esc(t("accountTitle")) + "</h3>" +
      '<div class="account-note">' + esc(t("accountSecurityNote")) + "</div>" +
      (state.savedSize ? '<p class="sf-result-meta">' + esc(t("sfSavedPrefix")) + " <strong>" + esc(state.savedSize) + "</strong></p>" : "") +
      '<h4 class="qv-label">' + esc(t("wishlistTitle")) + " (" + favs.length + ")</h4>" +
      favHtml +
      (favs.length > 0 ? '<button type="button" class="btn btn-secondary btn-block" id="clearWishBtn">' + esc(t("clearWishlist")) + "</button>" : "");

    var cb = $("clearWishBtn");
    if (cb) {
      cb.addEventListener("click", function () {
        state.wishlist = [];
        saveWishlist();
        renderAccountModal();
        renderProducts();
      });
    }
  }

  /* ─────────────────────────── Draggable Sanad FAB ─────────────────────────── */
  function initDraggableFab() {
    var fab = $("sanadFab");
    if (!fab) return;
    var dragging = false;
    var moved = false;
    var startX = 0, startY = 0, origLeft = 0, origTop = 0;

    fab.addEventListener("pointerdown", function (e) {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      dragging = true;
      moved = false;
      var rect = fab.getBoundingClientRect();
      startX = e.clientX;
      startY = e.clientY;
      origLeft = rect.left;
      origTop = rect.top;
      fab.setPointerCapture(e.pointerId);
    });

    fab.addEventListener("pointermove", function (e) {
      if (!dragging) return;
      var dx = e.clientX - startX;
      var dy = e.clientY - startY;
      if (Math.abs(dx) > 5 || Math.abs(dy) > 5) moved = true;
      if (!moved) return;
      var maxLeft = window.innerWidth - fab.offsetWidth - 8;
      var maxTop = window.innerHeight - fab.offsetHeight - 8;
      fab.style.left = Math.max(8, Math.min(maxLeft, origLeft + dx)) + "px";
      fab.style.top = Math.max(8, Math.min(maxTop, origTop + dy)) + "px";
      fab.style.right = "auto";
      fab.style.bottom = "auto";
    });

    fab.addEventListener("pointerup", function () {
      dragging = false;
      if (!moved) openSanadDrawer();
    });
  }

  /* ─────────────────────────── Global Event Delegation ─────────────────────────── */
  function bindEvents() {
    document.addEventListener("click", function (e) {
      var target = e.target;

      var catBtn = target.closest("[data-cat-btn]");
      if (catBtn) {
        state.category = catBtn.getAttribute("data-cat-btn");
        $("mobileNavPanel").classList.add("hidden");
        renderNavCategories();
        renderProducts();
        $("catalogSection").scrollIntoView({ behavior: "smooth" });
        return;
      }

      var swatchBtn = target.closest("[data-swatch-prod]");
      if (swatchBtn) {
        var spid = swatchBtn.getAttribute("data-swatch-prod");
        var scol = swatchBtn.getAttribute("data-swatch-col");
        state.selectedColors[spid] = scol;
        renderProducts();
        return;
      }

      var favBtn = target.closest("[data-toggle-fav]");
      if (favBtn) {
        var fid = favBtn.getAttribute("data-toggle-fav");
        var idx = state.wishlist.indexOf(fid);
        if (idx >= 0) {
          state.wishlist.splice(idx, 1);
          showToast(t("favRemoved"));
        } else {
          state.wishlist.push(fid);
          showToast(t("favAdded"));
        }
        saveWishlist();
        renderProducts();
        if (!$("accountModal").classList.contains("hidden")) renderAccountModal();
        return;
      }

      var qvBtn = target.closest("[data-open-qv]");
      if (qvBtn) {
        openQuickView(qvBtn.getAttribute("data-open-qv"));
        return;
      }

      var qvColBtn = target.closest("[data-qv-color]");
      if (qvColBtn && state.qvProductId) {
        state.selectedColors[state.qvProductId] = qvColBtn.getAttribute("data-qv-color");
        renderQuickView();
        renderProducts();
        return;
      }

      var qvSizeBtn = target.closest("[data-qv-size]");
      if (qvSizeBtn) {
        state.qvSize = qvSizeBtn.getAttribute("data-qv-size");
        renderQuickView();
        return;
      }

      var bDec = target.closest("[data-bag-dec]");
      if (bDec) {
        var di = Number(bDec.getAttribute("data-bag-dec"));
        if (state.bag[di]) {
          state.bag[di].qty = Math.max(1, state.bag[di].qty - 1);
          saveBag();
          updateBagBadge();
          renderBagDrawer();
        }
        return;
      }

      var bInc = target.closest("[data-bag-inc]");
      if (bInc) {
        var ii = Number(bInc.getAttribute("data-bag-inc"));
        if (state.bag[ii]) {
          state.bag[ii].qty = Math.min(20, state.bag[ii].qty + 1);
          saveBag();
          updateBagBadge();
          renderBagDrawer();
        }
        return;
      }

      var bRem = target.closest("[data-bag-rem]");
      if (bRem) {
        var ri = Number(bRem.getAttribute("data-bag-rem"));
        state.bag.splice(ri, 1);
        saveBag();
        updateBagBadge();
        renderBagDrawer();
        return;
      }

      var sfTab = target.closest("[data-sf-tab]");
      if (sfTab) {
        state.sfTab = sfTab.getAttribute("data-sf-tab");
        renderSizeFinder();
        return;
      }

      var sfBuild = target.closest("[data-sf-build]");
      if (sfBuild) {
        state.sfBuild = sfBuild.getAttribute("data-sf-build");
        renderSizeFinder();
        return;
      }

      var sfFit = target.closest("[data-sf-fit]");
      if (sfFit) {
        state.sfFit = sfFit.getAttribute("data-sf-fit");
        renderSizeFinder();
        return;
      }

      var sfFootFit = target.closest("[data-sf-foot-fit]");
      if (sfFootFit) {
        state.sfFootFit = sfFootFit.getAttribute("data-sf-foot-fit");
        renderSizeFinder();
        return;
      }

      if (target.closest("[data-close-overlay]")) {
        closeAllOverlays();
      }
    });

    $("backdrop").addEventListener("click", closeAllOverlays);

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeAllOverlays();
    });

    $("langToggleBtn").addEventListener("click", function () {
      state.lang = state.lang === "ar" ? "en" : "ar";
      SEC.writeJson("stride_lang", state.lang);
      applyStaticTranslations();
      renderNavCategories();
      renderActiveSizeBanner();
      renderProducts();
      if (state.sfOpen) renderSizeFinder();
    });

    $("mobileMenuBtn").addEventListener("click", function () {
      $("mobileNavPanel").classList.toggle("hidden");
    });

    function openAndScrollSizeFinder() {
      state.sfOpen = true;
      renderSizeFinder();
      $("sizeFinderSection").scrollIntoView({ behavior: "smooth" });
      $("mobileNavPanel").classList.add("hidden");
    }

    $("headerSizeBtn").addEventListener("click", openAndScrollSizeFinder);
    $("heroSizeBtn").addEventListener("click", openAndScrollSizeFinder);
    $("mobileSizeBtn").addEventListener("click", openAndScrollSizeFinder);

    $("sfToggleBtn").addEventListener("click", function () {
      state.sfOpen = !state.sfOpen;
      renderSizeFinder();
    });

    $("heroShopBtn").addEventListener("click", function () {
      $("catalogSection").scrollIntoView({ behavior: "smooth" });
    });

    $("headerBagBtn").addEventListener("click", openBagDrawer);
    $("headerAccountBtn").addEventListener("click", openAccountModal);
    $("mobileAccountBtn").addEventListener("click", function () {
      $("mobileNavPanel").classList.add("hidden");
      openAccountModal();
    });
    $("footerAccountBtn").addEventListener("click", openAccountModal);

    $("searchInput").addEventListener("input", function (e) {
      state.search = SEC.sanitizeSearch(e.target.value);
      renderProducts();
    });

    $("sortSelect").addEventListener("change", function (e) {
      state.sort = e.target.value;
      renderProducts();
    });

    initDraggableFab();
  }

  /* ─────────────────────────── Init ─────────────────────────── */
  function init() {
    applyStaticTranslations();
    renderNavCategories();
    renderActiveSizeBanner();
    renderProducts();
    bindEvents();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
