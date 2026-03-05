// content.js — injected into chartink.com/screener/* pages

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "getSymbols") {
    sendResponse(extractSymbols());
  }
  if (request.action === "debugDOM") {
    sendResponse(debugDOM());
  }
  return true;
});

function debugDOM() {
  const info = [];
  const tables = document.querySelectorAll("table");
  info.push(`Total tables on page: ${tables.length}`);
  tables.forEach((t, i) => {
    const headers = [...t.querySelectorAll("thead th, thead td")].map(h => h.textContent.trim().toLowerCase());
    info.push(`Table[${i}]: id="${t.id}" class="${t.className}" rows=${t.querySelectorAll("tbody tr").length}`);
    info.push(`  Headers: [${headers.join(", ")}]`);
  });
  const allTh = [...document.querySelectorAll("th")].map(h => `"${h.textContent.trim()}"`);
  info.push(`All TH: ${allTh.join(", ")}`);
  return { info };
}

function extractSymbols() {
  const debug = [];
  const symbols = [];

  const tables = document.querySelectorAll("table");
  debug.push(`Total tables: ${tables.length}`);

  for (let t = 0; t < tables.length; t++) {
    const table = tables[t];
    const headers = [...table.querySelectorAll("thead th, thead td")];
    const headerTexts = headers.map(h => h.textContent.trim().toLowerCase());
    debug.push(`Table[${t}] headers: [${headerTexts.join(", ")}]`);

    // Strict match — only exact "symbol" not "stock name" or "stock"
    const symbolColIndex = headerTexts.findIndex(h => h === "symbol");

    if (symbolColIndex === -1) {
      debug.push(`Table[${t}]: no exact "symbol" header, skipping`);
      continue;
    }

    debug.push(`Table[${t}]: "symbol" col at index ${symbolColIndex}`);

    // Get ALL rows including paginated ones via DataTables API if available
    let rows = [];

    // Try DataTables API first — gets ALL rows across all pages
    if (window.$ && $.fn && $.fn.dataTable) {
      try {
        const dtRows = $(table).DataTable().rows().nodes();
        rows = Array.from(dtRows);
        debug.push(`DataTables API: got ${rows.length} total rows`);
      } catch(e) {
        debug.push(`DataTables API failed: ${e.message}`);
      }
    }

    // Fallback to DOM rows if DataTables API unavailable
    if (rows.length === 0) {
      rows = [...table.querySelectorAll("tbody tr")];
      debug.push(`DOM rows: ${rows.length}`);
    }

    rows.forEach((row) => {
      const tds = row.querySelectorAll("td");
      if (tds[symbolColIndex]) {
        const sym = tds[symbolColIndex].textContent.trim().toUpperCase().replace(/\s+/g, "");
        if (sym && /^[A-Z][A-Z0-9&\-]{0,19}$/.test(sym) && isNaN(sym)) {
          symbols.push(sym);
        }
      }
    });

    if (symbols.length > 0) {
      debug.push(`Extracted ${symbols.length} symbols from Table[${t}]`);
      return { symbols: [...new Set(symbols)], method: `table[${t}] col[${symbolColIndex}]`, debug };
    }
  }

  return { symbols: [], method: "none", debug };
}
