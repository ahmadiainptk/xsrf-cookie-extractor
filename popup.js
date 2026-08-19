// popup.js - Membaca XSRF-TOKEN dan pisn_session dari cookies situs aktif

const COOKIE_NAMES = ["XSRF-TOKEN", "pisn_session"];
const MAX_DISPLAY_LENGTH = 300;

let currentUrl = "";
let currentHost = "";

// Element refs
const siteLabel = document.getElementById("site-label");
const statusEl = document.getElementById("status");
const xsrfValue = document.getElementById("xsrf-value");
const sessionValue = document.getElementById("session-value");
const copyXsrfBtn = document.getElementById("copy-xsrf");
const copySessionBtn = document.getElementById("copy-session");
const refreshBtn = document.getElementById("refresh");
const copyAllBtn = document.getElementById("copy-all");

function showStatus(message, type = "info") {
  statusEl.className = "status " + type;
  statusEl.textContent = message;
}

function clearStatus() {
  statusEl.className = "status";
  statusEl.textContent = "";
}

function formatForDisplay(value) {
  if (!value) {
    return "Belum ada";
  }
  const display = decodeURIComponent(value);
  return display.length > MAX_DISPLAY_LENGTH
    ? display.slice(0, MAX_DISPLAY_LENGTH) + "..."
    : display;
}

function setValue(el, value, isUrlEncoded) {
  if (!value) {
    el.textContent = "❌ Tidak ditemukan";
    el.classList.add("empty");
    return;
  }
  el.textContent = formatForDisplay(value);
  el.classList.remove("empty");
  // Keep raw value in dataset for copying
  el.dataset.raw = value;
}

function getActiveTab() {
  return new Promise((resolve, reject) => {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (chrome.runtime.lastError) {
        reject(chrome.runtime.lastError);
        return;
      }
      if (!tabs || tabs.length === 0) {
        reject(new Error("Tidak ada tab aktif"));
        return;
      }
      const tab = tabs[0];
      // Only allow http/https pages
      if (!tab.url || !/^https?:\/\//.test(tab.url)) {
        reject(new Error("Buka dulu situs web (http/https) sebelum mengekstrak cookie."));
        return;
      }
      resolve(tab);
    });
  });
}

async function extractCookies() {
  clearStatus();

  try {
    const tab = await getActiveTab();
    currentUrl = tab.url;
    try {
      currentHost = new URL(tab.url).hostname;
    } catch (e) {
      currentHost = tab.url;
    }
    siteLabel.textContent = "🌐 " + currentHost;

    const results = {};

    // Baca setiap cookie secara terpisah agar lebih andal
    for (const name of COOKIE_NAMES) {
      results[name] = await new Promise((resolve) => {
        chrome.cookies.get(
          { url: currentUrl, name: name },
          (cookie) => {
            if (chrome.runtime.lastError) {
              resolve(null);
              return;
            }
            resolve(cookie ? cookie.value : null);
          }
        );
      });
    }

    const xsrf = results["XSRF-TOKEN"];
    const session = results["pisn_session"];

    setValue(xsrfValue, xsrf);
    setValue(sessionValue, session);

    if (xsrf && session) {
      showStatus("✅ Kedua cookie berhasil ditemukan!", "success");
    } else if (xsrf || session) {
      showStatus("⚠️ Hanya sebagian cookie ditemukan.", "info");
    } else {
      showStatus("❌ Cookie tidak ditemukan di situs ini.", "error");
    }

    return { xsrf, session };
  } catch (err) {
    siteLabel.textContent = "🌐 -";
    showStatus(err.message || "Terjadi kesalahan.", "error");
    return { xsrf: null, session: null };
  }
}

function copyToClipboard(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    return navigator.clipboard.writeText(text);
  }
  // Fallback
  const ta = document.createElement("textarea");
  ta.value = text;
  document.body.appendChild(ta);
  ta.select();
  document.execCommand("copy");
  document.body.removeChild(ta);
  return Promise.resolve();
}

async function copyField(el, label) {
  const raw = el.dataset.raw;
  if (!raw) {
    showStatus(`❌ ${label} tidak tersedia untuk disalin.`, "error");
    return;
  }
  try {
    await copyToClipboard(raw);
    showStatus(`✅ ${label} disalin ke clipboard!`, "success");
  } catch (e) {
    showStatus("❌ Gagal menyalin: " + e.message, "error");
  }
}

// Event listeners
copyXsrfBtn.addEventListener("click", () => copyField(xsrfValue, "XSRF-TOKEN"));
copySessionBtn.addEventListener("click", () => copyField(sessionValue, "pisn_session"));

refreshBtn.addEventListener("click", () => extractCookies());

copyAllBtn.addEventListener("click", async () => {
  const xsrf = xsrfValue.dataset.raw || "";
  const session = sessionValue.dataset.raw || "";
  if (!xsrf && !session) {
    showStatus("❌ Tidak ada cookie untuk disalin.", "error");
    return;
  }
  const payload = {
    host: currentHost,
    url: currentUrl,
    xsrf_token: xsrf,
    pisn_session: session,
  };
  try {
    await copyToClipboard(JSON.stringify(payload, null, 2));
    showStatus("✅ Semua cookie (JSON) disalin ke clipboard!", "success");
  } catch (e) {
    showStatus("❌ Gagal menyalin: " + e.message, "error");
  }
});

// Initial load
extractCookies();
