/* STRIDE Storefront — Client-Side Security, Validation & Safe Storage Utilities */
(function (global) {
  "use strict";

  var ESC_MAP = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  };

  function escapeHtml(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (ch) {
      return ESC_MAP[ch];
    });
  }

  function cleanText(value, maxLen) {
    var str = String(value == null ? "" : value)
      .replace(/[\u0000-\u001F\u007F]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    if (typeof maxLen === "number" && maxLen > 0) {
      return str.slice(0, maxLen);
    }
    return str;
  }

  function sanitizeSearch(value) {
    return cleanText(value, 80);
  }

  function normalizeEgyptPhone(raw) {
    var digits = String(raw == null ? "" : raw).replace(/\D/g, "");
    if (digits.startsWith("0020")) digits = "0" + digits.slice(4);
    else if (digits.startsWith("20") && digits.length === 12) digits = "0" + digits.slice(2);
    return digits;
  }

  function isValidEgyptPhone(raw) {
    return /^01[0125][0-9]{8}$/.test(normalizeEgyptPhone(raw));
  }

  function isValidFullName(raw) {
    var name = cleanText(raw, 80);
    return name.length >= 3 && !/[<>]/.test(name);
  }

  function isSafeRelativeAsset(url) {
    var s = String(url == null ? "" : url).trim();
    return /^assets\/images\/[a-zA-Z0-9._-]+\.(webp|jpg|jpeg|png)$/.test(s);
  }

  function clampInt(val, min, max, fallback) {
    var n = parseInt(val, 10);
    if (Number.isNaN(n)) return fallback;
    return Math.max(min, Math.min(max, n));
  }

  /* Simple client-side rate limiter to prevent rapid accidental double-submissions */
  var cooldowns = Object.create(null);
  function checkRateLimit(key, cooldownMs) {
    var now = Date.now();
    var last = cooldowns[key] || 0;
    if (now - last < cooldownMs) {
      return false;
    }
    cooldowns[key] = now;
    return true;
  }

  function isHoneypotTriggered(inputEl) {
    return Boolean(inputEl && String(inputEl.value || "").trim().length > 0);
  }

  /* Non-sensitive UI storage only (never stores passwords, national IDs, or tokens) */
  function readJson(key, fallback) {
    try {
      var raw = global.localStorage.getItem(key);
      if (!raw) return fallback;
      var parsed = JSON.parse(raw);
      return parsed == null ? fallback : parsed;
    } catch (e) {
      return fallback;
    }
  }

  function writeJson(key, value) {
    try {
      global.localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      /* Storage unavailable or full — fail safely */
    }
  }

  function buildSafeWhatsAppUrl(phoneDigits, messageText) {
    var cleanPhone = String(phoneDigits || "").replace(/\D/g, "");
    var cleanMsg = cleanText(messageText, 1800);
    if (!/^201[0125][0-9]{8}$/.test(cleanPhone)) {
      return "https://wa.me/201103308929";
    }
    return "https://wa.me/" + cleanPhone + "?text=" + encodeURIComponent(cleanMsg);
  }

  global.STRIDE_SEC = Object.freeze({
    escapeHtml: escapeHtml,
    cleanText: cleanText,
    sanitizeSearch: sanitizeSearch,
    normalizeEgyptPhone: normalizeEgyptPhone,
    isValidEgyptPhone: isValidEgyptPhone,
    isValidFullName: isValidFullName,
    isSafeRelativeAsset: isSafeRelativeAsset,
    clampInt: clampInt,
    checkRateLimit: checkRateLimit,
    isHoneypotTriggered: isHoneypotTriggered,
    readJson: readJson,
    writeJson: writeJson,
    buildSafeWhatsAppUrl: buildSafeWhatsAppUrl
  });
})(window);
