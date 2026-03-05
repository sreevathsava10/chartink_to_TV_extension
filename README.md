# 📈 Chartink → TradingView

A Chrome extension that copies scanned NSE stocks from Chartink directly into TradingView watchlist format — in one click.

---

## 🎯 What it does

Run any scan on Chartink, click the extension, and all scanned stocks are copied to your clipboard formatted as:

```
NSE:RELIANCE,NSE:INFY,NSE:HDFCBANK,NSE:TCS...
```

Paste directly into **TradingView → Watchlist → Import** and you're done.

---

## 🖥️ Demo

| Chartink Scan Results | One Click Copy | TradingView Import |
|---|---|---|
| Run your scanner | Click "Scan Page" → "Copy Symbols" | Paste into Watchlist Import |

---

## ⚙️ Installation

> No Chrome Web Store needed. Takes 30 seconds.

1. **Download** this repository as a ZIP → click the green `Code` button → `Download ZIP`
2. **Unzip** the folder on your computer
3. Open Chrome and go to `chrome://extensions/`
4. Enable **Developer Mode** (toggle in the top right)
5. Click **"Load unpacked"**
6. Select the unzipped `chartink-to-tv` folder
7. The extension icon appears in your Chrome toolbar ✅

---

## 🚀 How to use

1. Go to any Chartink screener — e.g. `https://chartink.com/screener/your-scan`
2. **Run your scan** and wait for results to load
3. Click the **Chartink → TradingView** extension icon
4. Click **🔍 Scan Page**
5. Click **📋 Copy Symbols**
6. Open [TradingView](https://tradingview.com)
7. Go to **Watchlist → ⋮ menu → Import Watchlist**
8. Paste and hit Import

---

## ✅ Features

- Extracts stocks from the **Symbol column only** — no noise
- Grabs **all results across all pages**, not just the visible ones
- Works with any Chartink scanner
- Remembers your last scan when you reopen the popup
- Debug mode to diagnose any issues

---

## 🔒 Permissions used

| Permission | Why |
|---|---|
| `activeTab` | Read the current Chartink tab |
| `scripting` | Inject the content script into the page |
| `clipboardWrite` | Copy symbols to your clipboard |
| `storage` | Remember the last scan result |

> No data is collected, stored remotely, or sent anywhere. Everything runs locally in your browser.

---

## 🛠️ Troubleshooting

**"No symbols found"**
- Make sure you've clicked **Run** on the Chartink scanner and results are visible before clicking Scan Page
- Try reloading the Chartink page and scanning again

**Extension not working on Chartink**
- Make sure you're on a `chartink.com/screener/` page
- Go to `chrome://extensions/` and click the refresh icon on the extension

**Still not working?**
- Click the **🛠 Debug DOM** button in the popup and open an issue with the debug output

---

## 📁 File structure

```
chartink-to-tv/
├── manifest.json     # Extension config, permissions
├── content.js        # Injected into Chartink — scrapes the results table
├── popup.html        # Extension popup UI
├── popup.js          # Popup logic — scan, copy, debug
└── icon.png          # Extension icon
```

---

## 🤝 Contributing

Pull requests welcome! If Chartink updates their UI and the extension breaks, open an issue with a screenshot of the Debug DOM output.

---

## 📄 License

MIT — free to use, modify, and share.
