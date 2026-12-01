<?php
// mercati.php — Graphical interface for monitoring Crypto & Global Equities (Stocks / Azioni)
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Working_CRY — World Crypto & Equities Monitor</title>
  <style>
    :root {
      --bg: #0b0f17;
      --panel: #131a26;
      --panel-2: #192232;
      --border: #253147;
      --text: #e6edf7;
      --muted: #8b9bb4;
      --accent: #3b82f6;
      --up: #10b981;
      --down: #ef4444;
    }

    * { box-sizing: border-box; margin: 0; padding: 0; }

    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: var(--bg);
      color: var(--text);
      line-height: 1.45;
    }

    header {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      padding: 16px 24px;
      background: var(--panel);
      border-bottom: 1px solid var(--border);
    }

    .brand {
      display: flex;
      align-items: center;
      gap: 10px;
      font-weight: 700;
      font-size: 1.15rem;
    }

    .live-dot {
      width: 9px;
      height: 9px;
      border-radius: 50%;
      background: var(--up);
      box-shadow: 0 0 8px var(--up);
    }

    .sessions {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      font-size: 0.78rem;
      color: var(--muted);
    }

    .session-pill {
      padding: 4px 10px;
      border-radius: 999px;
      background: var(--panel-2);
      border: 1px solid var(--border);
    }

    .container {
      max-width: 1380px;
      margin: 0 auto;
      padding: 20px 24px;
      display: grid;
      gap: 18px;
    }

    .status-bar {
      font-size: 0.8rem;
      color: var(--muted);
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      gap: 8px;
      background: var(--panel);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 8px 14px;
    }

    .kpis {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
      gap: 14px;
    }

    .kpi-card {
      background: var(--panel);
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 14px 16px;
    }

    .kpi-label { font-size: 0.78rem; color: var(--muted); }
    .kpi-value { font-size: 1.25rem; font-weight: 700; margin-top: 4px; }

    .controls {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      gap: 12px;
      align-items: center;
    }

    .tabs { display: flex; gap: 8px; flex-wrap: wrap; }

    button, input, select {
      font-family: inherit;
      color: var(--text);
      background: var(--panel-2);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 8px 12px;
      font-size: 0.88rem;
    }

    button { cursor: pointer; transition: 0.15s ease; }
    button:hover { border-color: var(--accent); }
    button.active {
      background: var(--accent);
      border-color: var(--accent);
      color: #fff;
      font-weight: 600;
    }

    .main-grid {
      display: grid;
      grid-template-columns: 1.45fr 1fr;
      gap: 18px;
    }

    @media (max-width: 960px) {
      .main-grid { grid-template-columns: 1fr; }
    }

    .card {
      background: var(--panel);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 16px;
    }

    table { width: 100%; border-collapse: collapse; }
    th, td {
      text-align: left;
      padding: 11px 10px;
      border-bottom: 1px solid var(--border);
      font-size: 0.9rem;
    }
    th {
      color: var(--muted);
      font-size: 0.78rem;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }

    tr.asset-row { cursor: pointer; }
    tr.asset-row:hover { background: var(--panel-2); }
    tr.asset-row.selected { background: rgba(59, 130, 246, 0.14); }

    .badge {
      display: inline-block;
      padding: 2px 8px;
      border-radius: 6px;
      font-size: 0.72rem;
      font-weight: 700;
    }
    .badge-crypto { background: rgba(139, 92, 246, 0.2); color: #c4b5fd; }
    .badge-equity { background: rgba(14, 165, 233, 0.2); color: #7dd3fc; }

    .up { color: var(--up); font-weight: 600; }
    .down { color: var(--down); font-weight: 600; }

    .detail-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 12px;
      margin-bottom: 12px;
    }

    .detail-price { font-size: 1.7rem; font-weight: 700; }

    .timeframes { display: flex; gap: 6px; margin-bottom: 12px; }

    svg.chart {
      width: 100%;
      height: 210px;
      background: var(--panel-2);
      border-radius: 8px;
      border: 1px solid var(--border);
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 10px;
      margin: 14px 0;
    }

    .stat-box {
      background: var(--panel-2);
      padding: 10px;
      border-radius: 8px;
      font-size: 0.82rem;
    }
    .stat-box span { display: block; color: var(--muted); font-size: 0.74rem; }

    .alert-form {
      display: flex;
      gap: 8px;
      margin-top: 10px;
      flex-wrap: wrap;
    }

    .alert-list {
      margin-top: 12px;
      display: flex;
      flex-direction: column;
      gap: 6px;
      font-size: 0.83rem;
    }

    .alert-item {
      background: var(--panel-2);
      padding: 8px 10px;
      border-radius: 8px;
      border-left: 3px solid var(--accent);
    }
  </style>
</head>
<body>
  <header>
    <div class="brand">
      <span class="live-dot"></span>
      <span>World Market Monitor — Crypto &amp; Equities</span>
    </div>
    <div class="sessions">
      <span class="session-pill">Crypto: 24/7 Continuous</span>
      <span class="session-pill">US (NYSE / NASDAQ)</span>
      <span class="session-pill">EU (Milan / Frankfurt)</span>
      <span class="session-pill">Asia (Tokyo / HK)</span>
    </div>
  </header>

  <div class="container">
    <div class="status-bar">
      <span id="wsStatus">WS Endpoint: ws/asset/read.php (connecting...)</span>
      <span id="lastSync">Last update: --</span>
    </div>

    <section class="kpis" id="kpiStrip"></section>

    <section class="controls">
      <div class="tabs" id="classTabs">
        <button class="active" data-filter="ALL">All Markets</button>
        <button data-filter="CRYPTO">Crypto</button>
        <button data-filter="EQUITY">Stocks (Azioni)</button>
      </div>
      <div style="display:flex; gap:8px;">
        <button id="refreshBtn" type="button">Sync WS</button>
        <input id="searchInput" type="text" placeholder="Search symbol, name, or market..." />
      </div>
    </section>

    <section class="main-grid">
      <div class="card">
        <table>
          <thead>
            <tr>
              <th>Asset</th>
              <th>Type</th>
              <th>Price (USD)</th>
              <th>24h %</th>
              <th>24h Vol</th>
            </tr>
          </thead>
          <tbody id="marketTableBody"></tbody>
        </table>
      </div>

      <div class="card" id="detailPanel"></div>
    </section>
  </div>

  <script>
    const fallbackAssets = [
      { id: "BTC", symbol: "BTC", name: "Bitcoin", type: "CRYPTO", market: "Global Crypto", price: 91420.5, change24h: 2.84, vol24h: "38.4B", high24h: 92100, low24h: 88500, mcap: "1.81T" },
      { id: "ETH", symbol: "ETH", name: "Ethereum", type: "CRYPTO", market: "Global Crypto", price: 3280.2, change24h: 1.62, vol24h: "17.9B", high24h: 3340, low24h: 3190, mcap: "395B" },
      { id: "SOL", symbol: "SOL", name: "Solana", type: "CRYPTO", market: "Global Crypto", price: 214.75, change24h: -1.35, vol24h: "6.2B", high24h: 222, low24h: 209, mcap: "102B" },
      { id: "AAPL", symbol: "AAPL", name: "Apple Inc.", type: "EQUITY", market: "NASDAQ", price: 238.4, change24h: 0.94, vol24h: "52.1M", high24h: 240.1, low24h: 235.8, mcap: "3.61T" },
      { id: "NVDA", symbol: "NVDA", name: "NVIDIA Corp.", type: "EQUITY", market: "NASDAQ", price: 146.8, change24h: 3.41, vol24h: "218.5M", high24h: 148.5, low24h: 141.9, mcap: "3.59T" },
      { id: "MSFT", symbol: "MSFT", name: "Microsoft Corp.", type: "EQUITY", market: "NASDAQ", price: 432.1, change24h: -0.42, vol24h: "21.4M", high24h: 436.0, low24h: 429.7, mcap: "3.21T" },
      { id: "RACE", symbol: "RACE", name: "Ferrari N.V.", type: "EQUITY", market: "BIT / NYSE", price: 448.6, change24h: 1.18, vol24h: "1.3M", high24h: 451.0, low24h: 442.2, mcap: "80.4B" }
    ];

    let assets = [...fallbackAssets];
    const historyMap = {};

    function ensureHistory(asset) {
      if (!historyMap[asset.id]) {
        historyMap[asset.id] = Array.from({ length: 30 }, (_, i) => {
          const drift = Math.sin(i / 4) * (asset.price * 0.012);
          return +(asset.price + drift).toFixed(2);
        });
      } else {
        historyMap[asset.id] = [...historyMap[asset.id].slice(1), asset.price];
      }
    }

    assets.forEach(ensureHistory);

    let currentFilter = "ALL";
    let searchQuery = "";
    let selectedId = assets[0].id;
    let timeframe = "24H";
    const alerts = [];

    function normalizeRow(row) {
      const code = String(row.symbol || row.id || "").toUpperCase();
      const rawType = String(row.asset_class || row.type || "CRYPTO").toUpperCase();
      const type = (rawType === "EQUITY" || rawType === "STOCK" || rawType === "AZIONE") ? "EQUITY" : "CRYPTO";
      const price = parseFloat(row.price) || 0;
      const change24h = parseFloat(row.change_24h ?? row.change24h ?? 0) || 0;
      return {
        id: code || String(row.id),
        symbol: code,
        name: row.name || code,
        type,
        market: row.market || (type === "CRYPTO" ? "Global Crypto" : "Exchange"),
        price,
        change24h,
        vol24h: row.vol_24h ?? row.vol24h ?? "—",
        high24h: parseFloat(row.high_24h ?? row.high24h ?? price * 1.015),
        low24h: parseFloat(row.low_24h ?? row.low24h ?? price * 0.985),
        mcap: row.mcap ?? "—"
      };
    }

    function formatPrice(p) {
      return p >= 100
        ? p.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
        : p.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 4 });
    }

    function renderKPIs() {
      if (!assets.length) return;
      const sorted = [...assets].sort((a, b) => b.change24h - a.change24h);
      const topGainer = sorted[0];
      const topLoser = sorted[sorted.length - 1];
      const avgChange = (assets.reduce((acc, a) => acc + a.change24h, 0) / assets.length).toFixed(2);

      document.getElementById("kpiStrip").innerHTML = `
        <div class="kpi-card"><div class="kpi-label">Tracked Instruments</div><div class="kpi-value">${assets.length}</div></div>
        <div class="kpi-card"><div class="kpi-label">Avg 24h Change</div><div class="kpi-value ${avgChange >= 0 ? "up" : "down"}">${avgChange >= 0 ? "+" : ""}${avgChange}%</div></div>
        <div class="kpi-card"><div class="kpi-label">Top Gainer (24h)</div><div class="kpi-value up">${topGainer.symbol} (+${topGainer.change24h.toFixed(2)}%)</div></div>
        <div class="kpi-card"><div class="kpi-label">Top Lagging (24h)</div><div class="kpi-value down">${topLoser.symbol} (${topLoser.change24h.toFixed(2)}%)</div></div>
      `;
    }

    function renderTable() {
      const filtered = assets.filter(a => {
        const matchType = currentFilter === "ALL" || a.type === currentFilter;
        const matchText =
          !searchQuery ||
          a.symbol.toLowerCase().includes(searchQuery) ||
          a.name.toLowerCase().includes(searchQuery) ||
          a.market.toLowerCase().includes(searchQuery);
        return matchType && matchText;
      });

      const tbody = document.getElementById("marketTableBody");
      if (!filtered.length) {
        tbody.innerHTML = `<tr><td colspan="5" style="color:var(--muted);text-align:center;padding:20px;">No matching assets found.</td></tr>`;
        return;
      }

      tbody.innerHTML = filtered.map(a => `
        <tr class="asset-row ${a.id === selectedId ? "selected" : ""}" onclick="selectAsset('${a.id}')">
          <td><strong>${a.symbol}</strong> <span style="color:var(--muted);font-size:0.82rem;">${a.name}</span></td>
          <td><span class="badge ${a.type === "CRYPTO" ? "badge-crypto" : "badge-equity"}">${a.type === "CRYPTO" ? "CRYPTO" : "STOCK"}</span></td>
          <td>$${formatPrice(a.price)}</td>
          <td class="${a.change24h >= 0 ? "up" : "down"}">${a.change24h >= 0 ? "+" : ""}${a.change24h.toFixed(2)}%</td>
          <td>${a.vol24h}</td>
        </tr>
      `).join("");
    }

    function buildChartSVG(series, isPositive) {
      const w = 520, h = 210, pad = 16;
      const min = Math.min(...series);
      const max = Math.max(...series);
      const span = max - min || 1;

      const points = series.map((val, idx) => {
        const x = pad + (idx / Math.max(1, series.length - 1)) * (w - pad * 2);
        const y = h - pad - ((val - min) / span) * (h - pad * 2);
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      }).join(" ");

      const stroke = isPositive ? "#10b981" : "#ef4444";
      return `
        <svg class="chart" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">
          <polyline fill="none" stroke="${stroke}" stroke-width="2.5" points="${points}" />
        </svg>
      `;
    }

    function renderDetail() {
      const asset = assets.find(a => a.id === selectedId) || assets[0];
      if (!asset) return;
      const series = historyMap[asset.id] || [asset.price];
      const assetAlerts = alerts.filter(al => al.assetId === asset.id);

      document.getElementById("detailPanel").innerHTML = `
        <div class="detail-header">
          <div>
            <div style="color:var(--muted);font-size:0.82rem;">${asset.market} · ${asset.type}</div>
            <h2 style="font-size:1.25rem;">${asset.name} (${asset.symbol})</h2>
          </div>
          <div style="text-align:right;">
            <div class="detail-price">$${formatPrice(asset.price)}</div>
            <div class="${asset.change24h >= 0 ? "up" : "down"}">${asset.change24h >= 0 ? "+" : ""}${asset.change24h.toFixed(2)}% (24h)</div>
          </div>
        </div>

        <div class="timeframes">
          ${["1H", "24H", "7D", "1M"].map(tf => `
            <button class="${tf === timeframe ? "active" : ""}" onclick="setTimeframe('${tf}')">${tf}</button>
          `).join("")}
        </div>

        ${buildChartSVG(series, asset.change24h >= 0)}

        <div class="stats-grid">
          <div class="stat-box"><span>24h High</span><strong>$${formatPrice(asset.high24h)}</strong></div>
          <div class="stat-box"><span>24h Low</span><strong>$${formatPrice(asset.low24h)}</strong></div>
          <div class="stat-box"><span>Market Cap</span><strong>${asset.mcap}</strong></div>
        </div>

        <div style="margin-top:12px;">
          <strong style="font-size:0.9rem;">Price Alert (${asset.symbol})</strong>
          <div class="alert-form">
            <select id="alertDir">
              <option value="ABOVE">Above ($)</option>
              <option value="BELOW">Below ($)</option>
            </select>
            <input id="alertVal" type="number" step="any" placeholder="Target price" style="width:140px;" />
            <button onclick="addAlert('${asset.id}')">Add Alert</button>
          </div>
          <div class="alert-list">
            ${assetAlerts.length
              ? assetAlerts.map(al => `<div class="alert-item">${al.symbol} ${al.dir === "ABOVE" ? "≥" : "≤"} $${al.target} ${al.triggered ? "— <strong>TRIGGERED</strong>" : "(Watching)"}</div>`).join("")
              : `<div style="color:var(--muted);">No alerts set for ${asset.symbol}.</div>`
            }
          </div>
        </div>
      `;
    }

    function evaluateAlerts() {
      assets.forEach(a => {
        alerts.forEach(al => {
          if (al.assetId === a.id && !al.triggered) {
            if ((al.dir === "ABOVE" && a.price >= al.target) || (al.dir === "BELOW" && a.price <= al.target)) {
              al.triggered = true;
            }
          }
        });
      });
    }

    async function fetchFromWS() {
      const wsStatus = document.getElementById("wsStatus");
      const lastSync = document.getElementById("lastSync");
      try {
        const query = currentFilter !== "ALL" ? `?class=${encodeURIComponent(currentFilter)}` : "";
        const res = await fetch(`ws/asset/read.php${query}`, { cache: "no-store" });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const payload = await res.json();
        const rows = Array.isArray(payload) ? payload : (payload.data || payload.assets || []);
        if (!Array.isArray(rows) || !rows.length) throw new Error("Empty WS payload");

        assets = rows.map(normalizeRow);
        assets.forEach(ensureHistory);
        if (!assets.some(a => a.id === selectedId)) selectedId = assets[0].id;
        evaluateAlerts();
        wsStatus.textContent = "WS Endpoint: ws/asset/read.php (connected)";
        lastSync.textContent = `Last update: ${new Date().toLocaleTimeString()}`;
      } catch (err) {
        // Fallback tick simulation when DB/WS is offline or returning empty data
        assets.forEach(a => {
          const pctStep = (Math.random() - 0.495) * 0.004;
          a.price = Math.max(0.01, +(a.price * (1 + pctStep)).toFixed(2));
          a.change24h = +(a.change24h + pctStep * 100).toFixed(2);
          a.high24h = Math.max(a.high24h, a.price);
          a.low24h = Math.min(a.low24h, a.price);
          ensureHistory(a);
        });
        evaluateAlerts();
        wsStatus.textContent = `WS Endpoint: fallback simulation (${err.message})`;
        lastSync.textContent = `Last tick: ${new Date().toLocaleTimeString()}`;
      }
      renderKPIs();
      renderTable();
      renderDetail();
    }

    window.selectAsset = (id) => { selectedId = id; renderTable(); renderDetail(); };
    window.setTimeframe = (tf) => { timeframe = tf; renderDetail(); };
    window.addAlert = (assetId) => {
      const asset = assets.find(a => a.id === assetId);
      const target = parseFloat(document.getElementById("alertVal").value);
      const dir = document.getElementById("alertDir").value;
      if (isNaN(target) || !asset) return;
      alerts.push({ assetId, symbol: asset.symbol, dir, target, triggered: false });
      renderDetail();
    };

    document.querySelectorAll("#classTabs button").forEach(btn => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("#classTabs button").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        currentFilter = btn.dataset.filter;
        fetchFromWS();
      });
    });

    document.getElementById("searchInput").addEventListener("input", (e) => {
      searchQuery = e.target.value.trim().toLowerCase();
      renderTable();
    });

    document.getElementById("refreshBtn").addEventListener("click", fetchFromWS);

    fetchFromWS();
    setInterval(fetchFromWS, 3000);
  </script>
</body>
</html>