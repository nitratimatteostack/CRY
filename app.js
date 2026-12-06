/* Radar Mercati — logica del sito
   Cripto: CoinGecko (senza chiave). Borsa: Twelve Data (chiave gratuita, salvata in localStorage).
   Se le fonti non rispondono, il sito usa dati dimostrativi e lo dichiara. */
(() => {
'use strict';

const $ = s => document.querySelector(s);
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
  del(k) { try { localStorage.removeItem(k); } catch {} }
};
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---------- Asset (livelli dimostrativi di inizio dicembre 2026) ---------- */
const A = [
  { id: 'bitcoin', sym: 'BTC', name: 'Bitcoin', k: 'c', cur: 'EUR', p: 57150, c1: 1.4, c365: -42, vol: .03 },
  { id: 'ethereum', sym: 'ETH', name: 'Ethereum', k: 'c', cur: 'EUR', p: 2050, c1: 2.1, c365: -48, vol: .04 },
  { id: 'solana', sym: 'SOL', name: 'Solana', k: 'c', cur: 'EUR', p: 118, c1: 3.2, c365: -55, vol: .05 },
  { id: 'binancecoin', sym: 'BNB', name: 'BNB', k: 'c', cur: 'EUR', p: 640, c1: .6, c365: -8, vol: .03 },
  { id: 'ripple', sym: 'XRP', name: 'XRP', k: 'c', cur: 'EUR', p: 1.72, c1: -.8, c365: -30, vol: .05 },
  { id: 'cardano', sym: 'ADA', name: 'Cardano', k: 'c', cur: 'EUR', p: .52, c1: -1.1, c365: -50, vol: .05 },
  { id: 'dogecoin', sym: 'DOGE', name: 'Dogecoin', k: 'c', cur: 'EUR', p: .14, c1: -2.3, c365: -60, vol: .06 },
  { id: 'chainlink', sym: 'LINK', name: 'Chainlink', k: 'c', cur: 'EUR', p: 11.4, c1: 1, c365: -45, vol: .05 },
  { id: 'SPY', sym: 'SPY', name: 'S&P 500', sub: 'ETF SPY', k: 's', cur: 'USD', p: 738.5, c1: -.04, c365: 9.5, vol: .009 },
  { id: 'QQQ', sym: 'QQQ', name: 'Nasdaq 100', sub: 'ETF QQQ', k: 's', cur: 'USD', p: 640.2, c1: -.4, c365: 10, vol: .012 },
  { id: 'VT', sym: 'VT', name: 'Azionario mondiale', sub: 'ETF VT', k: 's', cur: 'USD', p: 148.3, c1: .2, c365: 12, vol: .008 },
  { id: 'GLD', sym: 'GLD', name: 'Oro', sub: 'ETF GLD', k: 's', cur: 'USD', p: 398, c1: .5, c365: 35, vol: .011 },
  { id: 'AAPL', sym: 'AAPL', name: 'Apple', k: 's', cur: 'USD', p: 288, c1: .3, c365: 18, vol: .015 },
  { id: 'MSFT', sym: 'MSFT', name: 'Microsoft', k: 's', cur: 'USD', p: 512, c1: -.6, c365: 8, vol: .014 },
  { id: 'NVDA', sym: 'NVDA', name: 'Nvidia', k: 's', cur: 'USD', p: 192, c1: -1.4, c365: 28, vol: .025 },
  { id: 'AMZN', sym: 'AMZN', name: 'Amazon', k: 's', cur: 'USD', p: 241, c1: .9, c365: 6, vol: .018 }
];
const byId = id => A.find(a => a.id === id);
const TILES = ['bitcoin', 'ethereum', 'solana', 'SPY', 'QQQ', 'GLD'];
const DAY = 864e5;

const S = { sel: store.get('rm-sel', 'bitcoin'), range: store.get('rm-range', 90), tab: 'c', q: '', cLive: false, sLive: false, updated: null };
if (!byId(S.sel)) S.sel = 'bitcoin';

/* ---------- Formattazione ---------- */
const money = (v, cur) => {
  if (v == null || !isFinite(v)) return '–';
  const d = v < 1 ? 4 : v >= 10000 ? 0 : 2;
  return new Intl.NumberFormat('it-IT', { style: 'currency', currency: cur, minimumFractionDigits: d, maximumFractionDigits: d }).format(v);
};
const eur = v => new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(v);
const pct = v => (v == null || !isFinite(v)) ? '–' : (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toLocaleString('it-IT', { minimumFractionDigits: Math.abs(v) < 10 ? 2 : 1, maximumFractionDigits: Math.abs(v) < 10 ? 2 : 1 }) + '%';
const cls = v => v > 0 ? 'up' : v < 0 ? 'dn' : '';
const axisNum = v => {
  const a = Math.abs(v);
  return a >= 1e6 ? (v / 1e6).toLocaleString('it-IT', { maximumFractionDigits: 1 }) + ' Mln'
    : a >= 1e4 ? (v / 1e3).toLocaleString('it-IT', { maximumFractionDigits: 0 }) + 'k'
    : v.toLocaleString('it-IT', { maximumFractionDigits: a < 1 ? 3 : a < 100 ? 2 : 0 });
};
const fdate = (t, r) => new Date(t).toLocaleDateString('it-IT', r >= 365 ? { month: 'short', year: '2-digit' } : { day: 'numeric', month: 'short' });

/* ---------- Dati dimostrativi ---------- */
function hash(s) { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
function rng(seed) { return () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function demo(a) {
  const n = 366, R = rng(hash(a.sym)), g = () => Math.sqrt(-2 * Math.log(R() + 1e-12)) * Math.cos(6.283185 * R());
  let r = []; for (let i = 0; i < n - 2; i++) r.push(g() * a.vol);
  const last = Math.log(1 + a.c1 / 100), T = Math.log(1 + a.c365 / 100) - last, sum = r.reduce((x, y) => x + y, 0), d = (T - sum) / (n - 2);
  r = r.map(x => x + d); r.push(last);
  const L = [0]; r.forEach(x => L.push(L[L.length - 1] + x));
  const end = L[n - 1], today = new Date(); today.setHours(12, 0, 0, 0);
  a.hist = L.map((l, i) => ({ t: today.getTime() - (n - 1 - i) * DAY, v: a.p * Math.exp(l - end) }));
  a.live = false; a.short = false;
  derive(a, false);
}
function derive(a, trading) {
  const h = a.hist, n = h.length, last = h[n - 1].v, back = k => h[Math.max(0, n - 1 - k)].v;
  const o = trading ? [1, 5, 21, 252] : [1, 7, 30, 365];
  a.price = last;
  a.ch24 = (last / back(o[0]) - 1) * 100; a.ch7 = (last / back(o[1]) - 1) * 100;
  a.ch30 = (last / back(o[2]) - 1) * 100; a.ch365 = (last / back(o[3]) - 1) * 100;
  setHigh(a, trading);
  a.spark = h.slice(-(trading ? 22 : 31)).map(x => x.v);
}
function setHigh(a, trading) {
  const yr = a.hist.slice(-(trading ? 253 : 366));
  a.hi = Math.max(...yr.map(x => x.v)); a.dd = (a.price / a.hi - 1) * 100;
}
const trend = a => a.ch30 > 3 && a.ch7 > -2 ? ['Rialzo', 'u'] : a.ch30 < -3 && a.ch7 < 2 ? ['Ribasso', 'd'] : ['Laterale', 'f'];

/* ---------- Fonti live ---------- */
async function getJSON(url) {
  const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 12000);
  try { const r = await fetch(url, { signal: ctl.signal }); if (!r.ok) throw new Error('HTTP ' + r.status); return await r.json(); }
  finally { clearTimeout(to); }
}
async function loadCrypto() {
  const ids = A.filter(a => a.k === 'c').map(a => a.id).join(',');
  const j = await getJSON(`https://api.coingecko.com/api/v3/coins/markets?vs_currency=eur&ids=${ids}&sparkline=true&price_change_percentage=24h,7d,30d,1y`);
  if (!Array.isArray(j) || !j.length) throw new Error('vuoto');
  for (const x of j) {
    const a = byId(x.id); if (!a) continue;
    const fresh = !a.live;
    a.price = +x.current_price;
    a.ch24 = +x.price_change_percentage_24h_in_currency; a.ch7 = +x.price_change_percentage_7d_in_currency;
    a.ch30 = +x.price_change_percentage_30d_in_currency; a.ch365 = +x.price_change_percentage_1y_in_currency;
    const sp = x.sparkline_in_7d && x.sparkline_in_7d.price;
    if (Array.isArray(sp) && sp.length) a.spark = sp.map(Number);
    if (fresh) { a.hist = null; a.hi = null; a.dd = null; a.short = false; a.loading = null; }
    else if (a.hist && !a.short) { a.hist[a.hist.length - 1] = { t: Date.now(), v: a.price }; setHigh(a, false); }
    a.live = true;
  }
  S.cLive = true;
}
function histFor(a) {
  if (a.hist || !a.live || a.k !== 'c') return Promise.resolve();
  if (!a.loading) {
    a.loading = getJSON(`https://api.coingecko.com/api/v3/coins/${a.id}/market_chart?vs_currency=eur&days=365`)
      .then(j => {
        a.hist = j.prices.map(([t, v]) => ({ t, v: +v }));
        a.hist.push({ t: Date.now(), v: a.price }); setHigh(a, false);
      })
      .catch(() => {
        const n = a.spark.length, now = Date.now();
        a.hist = a.spark.map((v, i) => ({ t: now - (n - 1 - i) * (7 * DAY / Math.max(1, n - 1)), v }));
        a.short = true;
      });
  }
  return a.loading;
}
async function loadStocks(key) {
  const st = A.filter(a => a.k === 's');
  const j = await getJSON(`https://api.twelvedata.com/time_series?symbol=${st.map(a => a.sym).join(',')}&interval=1day&outputsize=300&apikey=${encodeURIComponent(key)}`);
  if (j.status === 'error') throw new Error(j.message || 'Errore Twelve Data');
  let ok = 0;
  for (const a of st) {
    const d = j[a.sym] || (j.meta && j.meta.symbol === a.sym ? j : null);
    if (!d || d.status === 'error' || !Array.isArray(d.values)) continue;
    a.hist = d.values.slice().reverse().map(x => ({ t: Date.parse(x.datetime.slice(0, 10) + 'T12:00:00'), v: +x.close }));
    a.live = true; a.short = false; derive(a, true); ok++;
  }
  if (!ok) throw new Error('Nessun simbolo ricevuto');
  S.sLive = true;
}

/* ---------- Disegno ---------- */
function nice(x) { const e = 10 ** Math.floor(Math.log10(x)), f = x / e; return (f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10) * e; }
function chart(svg, { xs, series, band, fmtY, fmtX, gid }) {
  const W = svg.clientWidth, H = svg.clientHeight; if (!W || !H || xs.length < 2) return null;
  const narrow = W < 520, pl = 4, pr = narrow ? 50 : 64, pt = 14, pb = 30;
  let all = series.flatMap(s => s.v); if (band) all = all.concat(band[0], band[1]);
  let mn = Math.min(...all), mx = Math.max(...all); if (mn === mx) { mn *= .98; mx *= 1.02; }
  const pv = (mx - mn) * .1; mn -= pv; mx += pv;
  const n = xs.length, X = i => pl + (W - pl - pr) * i / (n - 1), Y = v => pt + (H - pt - pb) * (1 - (v - mn) / (mx - mn));
  let o = '';
  const step = nice((mx - mn) / 4), v0 = Math.ceil(mn / step) * step;
  for (let k = 0; v0 + k * step <= mx; k++) {
    const v = v0 + k * step, y = Y(v).toFixed(1);
    o += `<line x1="${pl}" x2="${W - pr}" y1="${y}" y2="${y}" style="stroke:var(--grid)"/><text x="${W - pr + 10}" y="${+y + 4}" font-size="12" style="fill:var(--axis)">${esc(fmtY(v))}</text>`;
  }
  const xt = narrow ? 3 : 5;
  for (let k = 0; k < xt; k++) {
    const i = Math.round(k * (n - 1) / (xt - 1)), an = k === 0 ? 'start' : k === xt - 1 ? 'end' : 'middle';
    o += `<text x="${X(i).toFixed(1)}" y="${H - 8}" text-anchor="${an}" font-size="12" style="fill:var(--axis)">${esc(fmtX(xs[i]))}</text>`;
  }
  const path = v => v.map((y, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(y).toFixed(1)).join('');
  if (band) {
    const hi = band[1].map((y, i) => 'L' + X(i).toFixed(1) + ' ' + Y(y).toFixed(1)).join('');
    const lo = band[0].map((y, i) => 'L' + X(i).toFixed(1) + ' ' + Y(y).toFixed(1)).reverse().join('');
    o += `<path d="M${hi.slice(1)}${lo}Z" style="fill:rgba(49,92,255,.14)"/>`;
  }
  for (const s of series) {
    const d = path(s.v);
    if (s.area) o += `<path d="${d}L${X(n - 1).toFixed(1)} ${H - pb}L${X(0).toFixed(1)} ${H - pb}Z" fill="url(#${gid})"/>`;
    o += `<path d="${d}" fill="none" style="stroke:${s.c};${s.glow ? 'filter:drop-shadow(0 0 6px rgba(91,124,255,.7))' : ''}" stroke-width="${s.w || 2}" stroke-linejoin="round" stroke-linecap="round"${s.dash ? ' stroke-dasharray="5 5"' : ''}/>`;
  }
  svg.innerHTML = `<defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#315CFF" stop-opacity=".38"/><stop offset="1" stop-color="#315CFF" stop-opacity="0"/></linearGradient></defs>${o}<g class="hv"></g>`;
  return { X, Y, n, pl, pr, pt, pb, W, H };
}
function spark(v, w, h, up) {
  if (!v || v.length < 2) return '';
  const mn = Math.min(...v), mx = Math.max(...v), r = mx - mn || 1;
  const pts = v.map((y, i) => (i / (v.length - 1) * w).toFixed(1) + ',' + (h - 3 - (y - mn) / r * (h - 6)).toFixed(1)).join(' ');
  const c = up ? 'var(--up)' : 'var(--down)';
  return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><polyline points="${pts}" fill="none" style="stroke:${c}" stroke-width="1.6" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>`;
}

/* ---------- Hero ---------- */
function renderTiles() {
  $('#tiles').innerHTML = TILES.map(id => {
    const a = byId(id);
    return `<button class="tile${a.id === S.sel ? ' on' : ''}" data-id="${a.id}" aria-pressed="${a.id === S.sel}">
      <div class="tn"><b>${esc(a.name)}</b><span class="num ${cls(a.ch24)}">${pct(a.ch24)}</span></div>
      <div class="tp num">${money(a.price, a.cur)}</div>${spark(a.spark, 160, 34, (a.spark && a.spark[a.spark.length - 1] >= a.spark[0]))}</button>`;
  }).join('');
}
function renderTicker() {
  const items = A.map(a => `<span><b>${esc(a.sym)}</b>${money(a.price, a.cur)} <em class="${cls(a.ch24)}" style="font-style:normal">${pct(a.ch24)}</em></span>`).join('');
  $('#track').innerHTML = items + items;
}
function renderHeadline() {
  const xs = A.filter(a => isFinite(a.ch24));
  if (!xs.length) return;
  const best = xs.reduce((m, a) => a.ch24 > m.ch24 ? a : m), worst = xs.reduce((m, a) => a.ch24 < m.ch24 ? a : m);
  $('#headline').textContent = `${best.name} guida la giornata con ${pct(best.ch24)}, ${worst.name} la più debole a ${pct(worst.ch24)}`;
  $('#stamp').textContent = 'Mercati oggi · ' + new Date().toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}
function renderStatus() {
  const st = $('#status'), t = $('#statusTxt'), note = $('#demoNote');
  const hh = S.updated ? ' · agg. ' + S.updated.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' }) : '';
  st.classList.toggle('live', S.cLive || S.sLive);
  if (S.cLive && S.sLive) t.textContent = 'Dati in tempo reale' + hh;
  else if (S.cLive) t.textContent = 'Cripto in tempo reale · borsa dimostrativa' + hh;
  else if (S.sLive) t.textContent = 'Borsa in tempo reale · cripto dimostrative' + hh;
  else t.textContent = 'Dati dimostrativi';
  const parts = [];
  if (!S.cLive) parts.push('le cripto');
  if (!S.sLive) parts.push('azioni ed ETF');
  note.hidden = !parts.length;
  note.textContent = parts.length ? `Per ${parts.join(' e ')} vedi valori simulati a partire dai livelli di inizio dicembre 2026, non quotazioni reali. ${S.sLive ? '' : 'Per la borsa aggiungi la chiave gratuita nella sezione Dati.'}` : '';
}

let G = null, curPts = [];
async function drawMain() {
  const a = byId(S.sel), svg = $('#mainSvg');
  $('#chName').textContent = a.name + (a.sub ? ' · ' + a.sub : '') + ' · ' + a.sym;
  $('#chPrice').textContent = money(a.price, a.cur);
  await histFor(a);
  if (a.id !== S.sel || !a.hist) return;
  const from = Date.now() - S.range * DAY - DAY / 2;
  curPts = a.short ? a.hist : a.hist.filter(p => p.t >= from);
  if (curPts.length < 2) curPts = a.hist.slice(-2);
  const ch = (curPts[curPts.length - 1].v / curPts[0].v - 1) * 100, pill = $('#chCh');
  pill.textContent = pct(ch); pill.className = 'pill num ' + cls(ch);
  const lbl = { 7: 'in 7 giorni', 30: 'in un mese', 90: 'in 3 mesi', 365: 'in un anno' }[S.range];
  $('#chSub').textContent = a.short ? 'storico non disponibile: ultimi 7 giorni' : lbl + (a.dd != null ? ' · ' + pct(a.dd) + ' dal massimo annuo' : '');
  G = chart(svg, { xs: curPts.map(p => p.t), series: [{ v: curPts.map(p => p.v), area: true, c: '#5b7cff', w: 2.4, glow: true }], fmtY: axisNum, fmtX: t => fdate(t, a.short ? 7 : S.range), gid: 'mg' });
}
function hover(e) {
  if (!G || !curPts.length) return;
  const svg = $('#mainSvg'), r = svg.getBoundingClientRect(), x = e.clientX - r.left;
  const i = Math.max(0, Math.min(G.n - 1, Math.round((x - G.pl) / (G.W - G.pl - G.pr) * (G.n - 1))));
  const p = curPts[i], cx = G.X(i), cy = G.Y(p.v), a = byId(S.sel);
  svg.querySelector('.hv').innerHTML = `<line x1="${cx}" x2="${cx}" y1="${G.pt}" y2="${G.H - G.pb}" stroke-dasharray="3 4" style="stroke:#6f7a8c"/><circle cx="${cx}" cy="${cy}" r="9" style="fill:rgba(91,124,255,.25)"/><circle cx="${cx}" cy="${cy}" r="4.5" style="fill:#fff;stroke:#315CFF" stroke-width="2.5"/>`;
  const tip = $('#tip');
  tip.innerHTML = `<b class="num">${money(p.v, a.cur)}</b>${esc(new Date(p.t).toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric' }))}`;
  tip.hidden = false;
  tip.style.left = Math.max(80, Math.min(G.W - 80, cx)) + 'px';
  tip.style.top = (cy - 64 < 0 ? cy + 16 : cy - 64) + 'px';
}
function unhover() { const h = $('#mainSvg .hv'); if (h) h.innerHTML = ''; $('#tip').hidden = true; }

/* ---------- Tabellone ---------- */
function renderRows() {
  const q = S.q.trim().toLowerCase();
  const list = A.filter(a => a.k === S.tab && (!q || a.name.toLowerCase().includes(q) || a.sym.toLowerCase().includes(q)));
  $('#rows').innerHTML = list.length ? list.map(a => {
    const [tl, tc] = trend(a), sp = a.spark || [];
    return `<tr data-id="${a.id}" tabindex="0">
      <td><div class="an"><span class="av">${esc(a.sym.slice(0, 4))}</span><div><b>${esc(a.name)}</b><small>${esc(a.sub || a.sym)}</small></div></div></td>
      <td class="r num">${money(a.price, a.cur)}</td>
      <td class="r num ${cls(a.ch24)}">${pct(a.ch24)}</td><td class="r num ${cls(a.ch7)}">${pct(a.ch7)}</td>
      <td class="r num ${cls(a.ch30)}">${pct(a.ch30)}</td><td class="r num ${cls(a.ch365)}">${pct(a.ch365)}</td>
      <td><span class="sp">${spark(sp, 120, 32, sp[sp.length - 1] >= sp[0])}</span></td>
      <td><span class="tr ${tc}">${tl}</span></td></tr>`;
  }).join('') : `<tr><td colspan="8" class="empty">Nessun risultato per “${esc(S.q)}”.</td></tr>`;
}

/* ---------- Consulente ---------- */
const CL = {
  eq: { n: 'Azioni globali', c: '#315CFF', r: 7, s: 15, tax: .26, d: 'ETF azionario globale ad accumulazione (MSCI World, MSCI ACWI o FTSE All-World), UCITS, costo annuo sotto lo 0,25%.' },
  bo: { n: 'Obbligazioni', c: '#8fa8ff', r: 3, s: 5, tax: .125, d: 'BTP e titoli di Stato UE, oppure ETF obbligazionario governativo in euro.' },
  ca: { n: 'Liquidità', c: '#566072', r: 2, s: .5, tax: .26, d: 'Conto deposito svincolabile o ETF monetario in euro.' },
  go: { n: 'Oro', c: '#c9cfd9', r: 4, s: 14, tax: .26, d: 'ETC su oro fisico: protegge nelle crisi, non paga cedole.' },
  cr: { n: 'Cripto', c: '#1d3fd1', r: 8, s: 60, tax: .33, d: 'Bitcoin (ed eventualmente Ethereum), solo con acquisti periodici.' }
};
const PROF = {
  Prudente: { w: { eq: 25, bo: 50, ca: 20, go: 5, cr: 0 }, d: 'Priorità alla stabilità: oscillazioni contenute, crescita moderata. Adatto a orizzonti brevi o a chi dorme male con i ribassi.' },
  Equilibrato: { w: { eq: 50, bo: 35, ca: 8, go: 5, cr: 2 }, d: 'Metà crescita e metà stabilità. Nei ribassi forti puoi perdere il 15–20%, ma recuperi in tempi ragionevoli.' },
  Dinamico: { w: { eq: 70, bo: 18, ca: 5, go: 4, cr: 3 }, d: "Puntato sulla crescita di lungo periodo. Metti in conto cali del 25–30% lungo la strada: il tempo è il tuo vantaggio." },
  Aggressivo: { w: { eq: 85, bo: 5, ca: 2, go: 3, cr: 5 }, d: 'Massima esposizione azionaria e una piccola quota cripto. Rendimenti attesi più alti, ma anni in negativo saranno normali.' }
};
const radio = n => +(document.querySelector(`input[name="${n}"]:checked`) || { value: 0 }).value;
const numIn = (id, d) => { const v = parseFloat($(id).value); return isFinite(v) && v >= 0 ? v : d; };

function advise() {
  const age = numIn('#eta', 30), cap = numIn('#cap', 0), m = numIn('#mens', 0), h = Math.max(1, Math.min(40, numIn('#oriz', 10)));
  const emerg = radio('emerg') === 1, react = radio('react'), exp = radio('exp'), goal = radio('goal');
  $('#orizOut').textContent = h + (h === 1 ? ' anno' : ' anni');
  let score = (h < 3 ? 0 : h < 5 ? 10 : h < 10 ? 20 : h < 20 ? 30 : 35) + react + exp + goal + (age < 30 ? 10 : age < 50 ? 5 : 0);
  let name = score < 30 ? 'Prudente' : score < 55 ? 'Equilibrato' : score < 80 ? 'Dinamico' : 'Aggressivo';
  if (h < 3 || react === 0 && name !== 'Prudente') name = h < 3 ? 'Prudente' : 'Equilibrato';
  const P = PROF[name], w = P.w;
  store.set('rm-form', { age, cap, m, h, emerg, react, exp, goal });

  $('#pName').textContent = name;
  $('#pDesc').textContent = P.d;
  const warn = $('#warn');
  const ws = [];
  if (!emerg) ws.push("Prima di investire costruisci il fondo d'emergenza: finché non c'è, il versamento mensile va sul conto deposito.");
  if (h < 3) ws.push('Con meno di 3 anni le azioni sono troppo rischiose: il piano resta prudente qualunque altra risposta.');
  if (react === 0 && h >= 3) ws.push('Hai detto che venderesti dopo un forte calo: il profilo è limitato a Equilibrato per evitare di vendere nel momento peggiore.');
  warn.hidden = !ws.length; warn.textContent = ws.join(' ');

  // Allocazione + ciambella
  const keys = Object.keys(CL).filter(k => w[k] > 0);
  $('#alloc').innerHTML = keys.map(k => `<div class="ar"><span class="nm"><i class="sw" style="background:${CL[k].c}"></i>${CL[k].n}</span>
    <span class="vv num">${w[k]}%<small>${eur(m * w[k] / 100)}/mese</small></span>
    <div class="bar"><i style="width:${w[k]}%;background:${CL[k].c}"></i></div><p>${CL[k].d}</p></div>`).join('');
  let acc = 0; const R = 80, C = 2 * Math.PI * R;
  $('#donut').innerHTML = `<circle cx="100" cy="100" r="${R}" fill="none" stroke="rgba(255,255,255,.05)" stroke-width="22"/>` + keys.map(k => {
    const len = C * w[k] / 100, seg = `<circle cx="100" cy="100" r="${R}" fill="none" stroke="${CL[k].c}" stroke-width="22" stroke-dasharray="${Math.max(0, len - 2.5)} ${C}" stroke-dashoffset="${-acc}" transform="rotate(-90 100 100)"/>`;
    acc += len; return seg;
  }).join('');
  $('#dcVal').textContent = eur(m);

  // Proiezione (mensile), rendimenti al netto di costi stimati (TER + bollo ≈ 0,4%)
  const r = keys.reduce((s, k) => s + w[k] / 100 * CL[k].r, 0) - .4;
  const sd = keys.reduce((s, k) => s + w[k] / 100 * CL[k].s, 0);
  const tax = keys.reduce((s, k) => s + w[k] / 100 * CL[k].tax, 0);
  const z = 1.28 * sd / Math.sqrt(h), rates = [r - z, r, r + z];
  const paths = rates.map(rt => { const g = (1 + rt / 100) ** (1 / 12) - 1; let v = cap; const out = [v]; for (let i = 1; i <= h * 12; i++) { v = v * (1 + g) + m; if (i % 12 === 0) out.push(v); } return out; });
  const inv = Array.from({ length: h + 1 }, (_, y) => cap + m * 12 * y);
  const net = v => { const tot = inv[h], gain = v - tot; return gain > 0 ? tot + gain * (1 - tax) : v; };
  $('#pRet').textContent = pct(r).replace('+', '') + ' annuo';
  $('#kpis').innerHTML = `<div class="kpi"><span>Versato in ${h} ${h === 1 ? 'anno' : 'anni'}</span><b class="num">${eur(inv[h])}</b></div>
    <div class="kpi main"><span>Scenario centrale, netto</span><b class="num">${eur(net(paths[1][h]))}</b></div>
    <div class="kpi"><span>Sfavorevole – favorevole</span><b class="num" style="font-size:clamp(16px,1.7vw,20px)">${eur(net(paths[0][h]))} – ${eur(net(paths[2][h]))}</b></div>`;
  $('#assume').textContent = `Ipotesi di rendimento annuo lordo: azioni 7%, obbligazioni 3%, liquidità 2%, oro 4%, cripto 8% con volatilità molto alta; meno 0,4% di costi e bollo. Valori nominali: l'inflazione ne riduce il potere d'acquisto. Il grafico è lordo, i riquadri sono al netto delle tasse sulle plusvalenze (${(tax * 100).toLocaleString('it-IT', { maximumFractionDigits: 1 })}% medio). La fascia copre l'80% degli scenari.`;
  projData = { h, paths, inv };
  drawProj();

  // Passi
  const st = [];
  if (!emerg) st.push(["Costruisci il fondo d'emergenza", `<p>3–6 mesi di spese su un conto deposito svincolabile. Fino ad allora i ${eur(m)} mensili vanno lì.</p>`]);
  st.push(['Apri un conto titoli in regime amministrato', '<p>Il broker calcola e versa le tasse per te e compensa le minusvalenze. Confronta commissioni per ordine, costi del PAC e protezione degli investitori.</p>']);
  st.push([`Imposta un PAC automatico da ${eur(m)} al mese`, `<ul>${keys.filter(k => k !== 'cr').map(k => `<li>${CL[k].n}: ${eur(m * w[k] / 100)}</li>`).join('')}</ul>` + (cap > 0 ? `<p style="margin-top:6px">Il capitale iniziale di ${eur(cap)}: se è alto rispetto al mensile, entra in 6–12 rate invece che tutto subito.</p>` : '')]);
  if (w.cr) st.push(['Cripto: piccola quota, acquisti periodici', `<p>${w.cr}% (${eur(m * w.cr / 100)}/mese) in Bitcoin, eventualmente Ethereum, su un exchange autorizzato MiCA o tramite ETP fisico in conto titoli. Plusvalenze tassate al 33%. Niente leva.</p>`]);
  st.push(["Ribilancia una volta l'anno", '<p>Se una classe si allontana di oltre 5 punti dal suo peso, riportala al target usando prima i nuovi versamenti, poi vendendo il necessario.</p>']);
  st.push(['Lascia lavorare il tempo', `<p>Controlla il portafoglio una volta al trimestre, non ogni giorno. Il risultato dipende dal restare investito per ${h} ${h === 1 ? 'anno' : 'anni'}, non dal momento in cui entri.</p>`]);
  $('#steps').innerHTML = st.map(([t, d]) => `<li><div><b>${t}</b>${d}</div></li>`).join('');

  renderMoment();
}
function renderMoment() {
  const ms = [['VT', 'Azioni globali'], ['GLD', 'Oro'], ['bitcoin', 'Cripto']].map(([id, lab]) => {
    const a = byId(id), [tl, tc] = trend(a), dd = a.dd;
    let txt;
    if (dd != null && dd < -20) txt = `A ${pct(dd)} dal massimo annuo: il PAC accumula a prezzi più bassi, ma non aumentare la quota oltre il tuo limite.`;
    else if (tc === 'u' && (dd == null || dd > -5)) txt = 'Vicino ai massimi: entra in modo graduale con il PAC invece che con una sola somma.';
    else if (tc === 'd') txt = 'In calo nell\'ultimo mese: normale volatilità, segui il piano senza inseguire il rimbalzo.';
    else txt = 'Fase senza direzione netta: segui il piano.';
    return `<li><span><b>${lab}</b> <span class="mute">· ${esc(a.name)}</span></span><span><span class="num ${cls(a.ch365)}">${pct(a.ch365)} in un anno</span> <span class="tr ${tc}">${tl}</span></span><p>${txt}</p></li>`;
  });
  $('#moment').innerHTML = ms.join('');
}
let projData = null;
function drawProj() {
  if (!projData) return;
  const { h, paths, inv } = projData, xs = Array.from({ length: h + 1 }, (_, i) => i);
  chart($('#projSvg'), {
    xs, band: [paths[0], paths[2]], gid: 'pg',
    series: [{ v: inv, c: '#6f7a8c', w: 1.6, dash: true }, { v: paths[1], c: '#5b7cff', w: 2.6, glow: true, area: true }],
    fmtY: v => axisNum(v) + ' €', fmtX: y => y === 0 ? 'oggi' : 'anno ' + y
  });
}

/* ---------- Avvio e aggiornamenti ---------- */
function renderAll() { renderTiles(); renderTicker(); renderHeadline(); renderStatus(); renderRows(); drawMain(); renderMoment(); }

async function refreshCrypto() {
  try { await loadCrypto(); S.updated = new Date(); } catch (e) { /* resta il dato attuale */ }
  renderAll();
}
async function refreshStocks(showMsg) {
  const key = store.get('rm-td', '');
  if (!key) return;
  const msg = $('#keyMsg');
  try { await loadStocks(key); S.updated = new Date(); if (showMsg) msg.textContent = 'Borsa collegata: dati aggiornati.'; }
  catch (e) { if (showMsg) msg.textContent = 'Impossibile caricare la borsa: ' + (e.message || 'errore di rete') + '. Controlla la chiave o riprova tra un minuto (il piano gratuito ha 8 richieste al minuto).'; }
  renderAll();
}

function init() {
  A.forEach(demo);

  // ripristino form
  const f = store.get('rm-form', null);
  if (f) {
    $('#eta').value = f.age; $('#cap').value = f.cap; $('#mens').value = f.m; $('#oriz').value = f.h;
    const set = (n, v) => { const el = document.querySelector(`input[name="${n}"][value="${v}"]`); if (el) el.checked = true; };
    set('emerg', f.emerg ? 1 : 0); set('react', f.react); set('exp', f.exp); set('goal', f.goal);
  }
  document.querySelectorAll('#ranges button').forEach(b => b.classList.toggle('on', +b.dataset.r === S.range));
  const key = store.get('rm-td', ''); if (key) $('#tdKey').value = key;

  // etichette per tabelle impilate su mobile
  document.querySelectorAll('table.stack').forEach(t => {
    const hs = [...t.querySelectorAll('thead th')].map(th => th.textContent);
    t.querySelectorAll('tbody tr').forEach(tr => [...tr.cells].forEach((td, i) => td.dataset.l = hs[i] || ''));
  });

  // eventi
  $('#tiles').addEventListener('click', e => { const b = e.target.closest('.tile'); if (b) select(b.dataset.id, false); });
  $('#ranges').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    S.range = +b.dataset.r; store.set('rm-range', S.range);
    document.querySelectorAll('#ranges button').forEach(x => x.classList.toggle('on', x === b));
    drawMain();
  });
  $('#tabs').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    S.tab = b.dataset.t;
    document.querySelectorAll('#tabs button').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-selected', x === b); });
    renderRows();
  });
  $('#q').addEventListener('input', e => { S.q = e.target.value; renderRows(); });
  const rowPick = e => { const tr = e.target.closest('tr[data-id]'); if (tr) select(tr.dataset.id, true); };
  $('#rows').addEventListener('click', rowPick);
  $('#rows').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); rowPick(e); } });
  const svg = $('#mainSvg');
  svg.addEventListener('pointermove', hover); svg.addEventListener('pointerdown', hover); svg.addEventListener('pointerleave', unhover);
  $('#advForm').addEventListener('input', advise);
  $('#advForm').addEventListener('submit', e => e.preventDefault());
  $('#keyForm').addEventListener('submit', e => {
    e.preventDefault();
    const k = $('#tdKey').value.trim();
    if (!k) { $('#keyMsg').textContent = 'Incolla prima una chiave.'; return; }
    store.set('rm-td', k); $('#keyMsg').textContent = 'Caricamento…'; refreshStocks(true);
  });
  $('#keyClear').addEventListener('click', () => {
    store.del('rm-td'); $('#tdKey').value = ''; S.sLive = false;
    A.filter(a => a.k === 's').forEach(demo); $('#keyMsg').textContent = 'Chiave rimossa: la borsa torna ai dati dimostrativi.'; renderAll();
  });
  $('#refresh').addEventListener('click', () => { refreshCrypto(); refreshStocks(false); });

  const roMain = new ResizeObserver(() => drawMain()); roMain.observe(svg);
  const roProj = new ResizeObserver(() => drawProj()); roProj.observe($('#projSvg'));

  renderAll(); advise();
  refreshCrypto(); refreshStocks(false);
  setInterval(refreshCrypto, 60000);
  setInterval(() => refreshStocks(false), 300000);
}
function select(id, scroll) {
  if (!byId(id)) return;
  S.sel = id; store.set('rm-sel', id);
  renderTiles(); unhover(); drawMain();
  if (scroll) document.getElementById('mercati-oggi').scrollIntoView({ block: 'start' });
}

init();
})();
