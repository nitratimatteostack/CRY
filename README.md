# CRY
Insied in this repository, you can show the code for webiste to view the crypto line or another actiong for invest 
--------------------------------------------------------------------------------------------

# MANTAINER
| Nome   | Cognome | Contatti |
| Matteo | Nitrati | nitratimatteo@gmail.comm |
--------------------------------------------------------------------------------------------
# World Crypto & Equities Monitor (`Working_CRY`)

A web-based dashboard for monitoring **24/7 continuous cryptocurrency markets** and **exchange-based global equities ("Azioni")** across major world market sessions (US, EU, Asia, and 24/7 Crypto). Built on a client/server web architecture with server-side PHP endpoints, a layered backend structure, and an interactive browser interface (`mercati.php`).

## Key Features

* **Unified Crypto & Equities Watchlist**: Filter between *All Markets*, *Crypto*, and *Stocks (Azioni)*, search by symbol, name, or market, and inspect live prices, 24h percentage change, and 24h volume.
* **Market Session & Sync Status Bar**: Shows active global market sessions, connection status for `ws/asset/read.php`, and the latest update timestamp.
* **KPI Summary Strip**: Tracks total instruments, average 24h change, top 24h gainer, and top 24h lagging asset.
* **Interactive Detail Chart & Price Alerts**: View an SVG price chart across timeframes (`1H`, `24H`, `7D`, `1M`), check 24h high/low and market cap stats, and set `ABOVE` or `BELOW` price alerts.
* **Asynchronous JSON/AJAX Sync with Fallback**: Fetches data from `ws/asset/read.php` without full page reloads and falls back to local tick simulation if the endpoint or database is unavailable.

## Architecture & Folder Structure

The project follows a client/server web application layout separating presentation, business logic, data modeling, database connection, and JSON web services:

| Path | Role | Description |
| :--- | :--- | :--- |
| `mercati.php` | Web App (Client UI) | Renders the dashboard UI, handles filters/alerts, and calls `ws/asset/read.php` via JSON/AJAX |
| `inc/database.inc.php` | Database Layer | Establishes and configures the database connection |
| `models/asset.php` | Data Model (DMO/ORM/DL) | Encapsulates direct database operations (`create`, `read`, `update`, `delete`) for assets |
| `bl/assetBL.php` | Business Layer (BL) | Implements business rules, validation, and data enrichment (`Working_CRY/asset/assetBL.php` in archive) |
| `ws/asset/read.php` | Web Service Endpoint | Serves asset and market data in JSON format over HTTP |
| `rqst/` *(optional)* | Request Helpers | Builds and parses JSON request/response payloads for service calls |

```text
Working_CRY/
├── mercati.php
├── inc/
│   └── database.inc.php
├── models/
│   └── asset.php
├── bl/
│   └── assetBL.php
└── ws/
    └── asset/
        └── read.php
