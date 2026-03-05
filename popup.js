// popup.js

let extractedSymbols = [];

document.addEventListener("DOMContentLoaded", async () => {
  // Wire up buttons (no inline onclick allowed in extensions)
  document.getElementById("btnScan").addEventListener("click", scanPage);
  document.getElementById("btnCopy").addEventListener("click", copySymbols);
  document.getElementById("btnDebug").addEventListener("click", debugDOM);

  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

  if (!tab.url || !tab.url.includes("chartink.com/screener")) {
    document.getElementById("mainContent").style.display = "none";
    document.getElementById("notChartink").style.display = "block";
    return;
  }

  // Restore last scan
  chrome.storage.local.get(["lastSymbols", "lastCount"], (result) => {
    if (result.lastSymbols && result.lastCount > 0) {
      extractedSymbols = result.lastSymbols;
      showSuccess(result.lastCount, "(from last scan)");
      showPreview(result.lastSymbols);
    }
  });
});

async function scanPage() {
  const btnScan    = document.getElementById("btnScan");
  const btnCopy    = document.getElementById("btnCopy");
  const statusDot  = document.getElementById("statusDot");
  const statusText = document.getElementById("statusText");
  const previewBox = document.getElementById("previewBox");
  const debugBox   = document.getElementById("debugBox");

  btnScan.disabled = true;
  btnScan.textContent = "⏳ Scanning...";
  statusDot.className = "status-dot loading";
  statusText.innerHTML = "Scanning the page for stock symbols...";
  btnCopy.style.display = "none";
  previewBox.style.display = "none";
  debugBox.style.display = "none";

  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    // First ensure content script is injected (handles cases where it wasn't auto-injected)
    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      files: ["content.js"],
    }).catch(() => {}); // ignore if already injected

    // Small delay to let content script register
    await new Promise(r => setTimeout(r, 200));

    // Send message to content script
    const response = await new Promise((resolve, reject) => {
      chrome.tabs.sendMessage(tab.id, { action: "getSymbols" }, (resp) => {
        if (chrome.runtime.lastError) {
          reject(new Error(chrome.runtime.lastError.message));
        } else {
          resolve(resp);
        }
      });
    });

    // Show debug info
    if (response.debug && response.debug.length > 0) {
      debugBox.textContent = "Debug:\n" + response.debug.join("\n") + "\nMethod used: " + response.method;
      debugBox.style.display = "block";
    }

    const symbols = response.symbols || [];

    if (symbols.length === 0) {
      statusDot.className = "status-dot error";
      statusText.innerHTML =
        `<strong>No symbols found.</strong><br/>
        Make sure you've run the scan and results are visible.<br/>
        <small style="color:#6b7280">Check debug info below.</small>`;
      btnScan.disabled = false;
      btnScan.textContent = "🔍 Scan Page";
      return;
    }

    extractedSymbols = symbols;
    chrome.storage.local.set({ lastSymbols: symbols, lastCount: symbols.length });

    showSuccess(symbols.length, "");
    showPreview(symbols);

  } catch (err) {
    statusDot.className = "status-dot error";
    statusText.innerHTML = `<strong>Error:</strong> ${err.message}<br/><small>Try reloading the Chartink page and scanning again.</small>`;
  }

  btnScan.disabled = false;
  btnScan.textContent = "🔍 Scan Page";
}

function showSuccess(count, suffix) {
  const statusDot  = document.getElementById("statusDot");
  const statusText = document.getElementById("statusText");
  const btnCopy    = document.getElementById("btnCopy");

  statusDot.className = "status-dot success";
  statusText.innerHTML = `<strong>${count} stocks</strong> found ${suffix} — ready to copy!`;
  btnCopy.style.display = "block";
  btnCopy.textContent = `📋 Copy ${count} Symbols`;
  btnCopy.classList.remove("copied");
}

function showPreview(symbols) {
  const previewBox = document.getElementById("previewBox");
  const formatted = symbols.map(s => `NSE:${s}`).join(",");
  previewBox.textContent = formatted;
  previewBox.style.display = "block";
}

async function debugDOM() {
  const debugBox = document.getElementById("debugBox");
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

  await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    files: ["content.js"],
  }).catch(() => {});

  await new Promise(r => setTimeout(r, 200));

  chrome.tabs.sendMessage(tab.id, { action: "debugDOM" }, (resp) => {
    if (resp && resp.info) {
      debugBox.textContent = resp.info.join("\n");
      debugBox.style.display = "block";
    }
  });
}

function copySymbols() {
  if (extractedSymbols.length === 0) return;

  const formatted = extractedSymbols.map(s => `NSE:${s}`).join(",");
  const btnCopy    = document.getElementById("btnCopy");
  const statusText = document.getElementById("statusText");

  navigator.clipboard.writeText(formatted).then(() => {
    btnCopy.textContent = "✅ Copied!";
    btnCopy.classList.add("copied");
    statusText.innerHTML = `<strong>${extractedSymbols.length} symbols copied!</strong><br/>Go to TradingView → Watchlist → Import and paste.`;
    setTimeout(() => {
      btnCopy.textContent = `📋 Copy ${extractedSymbols.length} Symbols`;
      btnCopy.classList.remove("copied");
    }, 2500);
  }).catch(() => {
    // Fallback clipboard
    const el = document.createElement("textarea");
    el.value = formatted;
    document.body.appendChild(el);
    el.select();
    document.execCommand("copy");
    document.body.removeChild(el);
    btnCopy.textContent = "✅ Copied!";
    btnCopy.classList.add("copied");
    setTimeout(() => {
      btnCopy.textContent = `📋 Copy ${extractedSymbols.length} Symbols`;
      btnCopy.classList.remove("copied");
    }, 2500);
  });
}
