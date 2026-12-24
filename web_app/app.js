/* ============================================================================
 * Zambia ERB Petroleum Price Analytics & 2027 Forecast Studio
 * Zero-dependency interactive SVG charting + real-time policy/forecast engine
 * ============================================================================ */
(function () {
  const D = window.ERB_DATA;
  const COLORS = {
    Petrol: '#0e7490', Diesel: '#d97706', Kerosene: '#7c3aed',
    JetA1: '#dc2626', LSG: '#059669', HFO: '#64748b', LPG: '#0891b2', Bitumen: '#475569'
  };
  const NAMES = {
    Petrol: 'Petrol', Diesel: 'Diesel', Kerosene: 'Kerosene',
    JetA1: 'Jet A-1', LSG: 'LSG', HFO: 'HFO', LPG: 'LPG', Bitumen: 'Bitumen'
  };
  const state = {
    ovProducts: { Petrol: true, Diesel: true, Kerosene: true, JetA1: true, LSG: false },
    polProduct: 'Diesel',
    dtView: 'retail'
  };

  const tt = document.getElementById('tooltip');
  function showTT(e, title, rows) {
    let html = `<div class="tt-title">${title}</div>`;
    rows.forEach(r => {
      html += `<div class="tt-row"><span>${r.dot ? `<span class="dot" style="background:${r.dot};margin-right:6px;"></span>` : ''}${r.label}</span><strong>${r.value}</strong></div>`;
    });
    tt.innerHTML = html;
    tt.style.display = 'block';
    const x = Math.min(window.innerWidth - 220, e.clientX + 14);
    const y = Math.min(window.innerHeight - 160, e.clientY + 14);
    tt.style.left = x + 'px';
    tt.style.top = y + 'px';
  }
  function hideTT() { tt.style.display = 'none'; }

  function fmt(v, d = 2) { return (v === null || v === undefined || isNaN(v)) ? '—' : Number(v).toFixed(d); }
  function cssVar(name) { return getComputedStyle(document.documentElement).getPropertyValue(name).trim(); }
  function downloadCSV(filename, headers, rows) {
    const esc = s => `"${String(s ?? '').replace(/"/g, '""')}"`;
    const csv = [headers.map(esc).join(','), ...rows.map(r => r.map(esc).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = filename; a.click();
  }

  // ---- Navigation & Theme ----
  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById('tab-' + btn.dataset.tab).classList.add('active');
      renderActive(btn.dataset.tab);
    });
  });
  document.getElementById('themeToggle').addEventListener('click', () => {
    const cur = document.documentElement.getAttribute('data-theme');
    document.documentElement.setAttribute('data-theme', cur === 'dark' ? 'light' : 'dark');
    const active = document.querySelector('.nav-btn.active').dataset.tab;
    renderActive(active);
  });

  function renderActive(tab) {
    if (tab === 'overview') renderOverview();
    if (tab === 'stats') renderStats();
    if (tab === 'buildup') renderBuildUp();
    if (tab === 'policy') renderPolicy();
    if (tab === 'forecast') renderForecast();
    if (tab === 'regional') renderRegional();
    if (tab === 'data') renderDataTab();
  }

  // ---- Generic Interactive SVG Line Chart ----
  function drawLineChart(container, labels, series, opts = {}) {
    const W = 960, H = opts.height || 340;
    const pad = { l: 58, r: 22, t: 22, b: 48 };
    const pw = W - pad.l - pad.r, ph = H - pad.t - pad.b;

    let vals = [];
    series.forEach(s => s.data.forEach(v => { if (v !== null && v !== undefined) vals.push(v); }));
    if (opts.bands) opts.bands.forEach(b => { vals.push(...b.lo, ...b.hi); });
    vals = vals.filter(v => v !== null && !isNaN(v));
    if (!vals.length) { container.innerHTML = '<div style="padding:30px;text-align:center;color:var(--text-muted);">No data for selection.</div>'; return; }

    let yMin = opts.yMin !== undefined ? opts.yMin : Math.floor(Math.min(...vals) * 0.92);
    let yMax = opts.yMax !== undefined ? opts.yMax : Math.ceil(Math.max(...vals) * 1.06);
    if (yMax <= yMin) yMax = yMin + 1;

    const xPos = i => pad.l + (labels.length <= 1 ? pw / 2 : (i / (labels.length - 1)) * pw);
    const yPos = v => pad.t + ph - ((v - yMin) / (yMax - yMin)) * ph;

    const gridCol = cssVar('--border') || '#e2e8f0';
    const txtCol  = cssVar('--text-muted') || '#64748b';

    let svg = `<svg viewBox="0 0 ${W} ${H}" class="chart-svg">`;
    // Shaded zones
    if (opts.zones) {
      opts.zones.forEach(z => {
        const x1 = xPos(Math.max(0, z.start)), x2 = xPos(Math.min(labels.length - 1, z.end));
        svg += `<rect x="${x1}" y="${pad.t}" width="${Math.max(0, x2 - x1)}" height="${ph}" fill="${z.fill}" />`;
        if (z.label) svg += `<text x="${x1 + 8}" y="${pad.t + 16}" font-size="11" font-weight="700" fill="${z.color || txtCol}">${z.label}</text>`;
      });
    }
    // Horizontal gridlines
    const ticks = 5;
    for (let t = 0; t <= ticks; t++) {
      const v = yMin + (t / ticks) * (yMax - yMin);
      const y = yPos(v);
      svg += `<line x1="${pad.l}" y1="${y}" x2="${W - pad.r}" y2="${y}" stroke="${gridCol}" stroke-dasharray="${t === 0 ? '' : '3,3'}" />`;
      svg += `<text x="${pad.l - 8}" y="${y + 4}" text-anchor="end" font-size="11" fill="${txtCol}">${fmt(v, opts.yDec ?? 1)}</text>`;
    }
    // Reference line
    if (opts.refLine !== undefined) {
      const ry = yPos(opts.refLine);
      svg += `<line x1="${pad.l}" y1="${ry}" x2="${W - pad.r}" y2="${ry}" stroke="${txtCol}" stroke-width="1.5" stroke-dasharray="5,4" />`;
    }
    // X-axis labels
    const step = Math.max(1, Math.ceil(labels.length / 12));
    for (let i = 0; i < labels.length; i += step) {
      svg += `<text x="${xPos(i)}" y="${H - 18}" text-anchor="middle" font-size="10.5" fill="${txtCol}">${labels[i]}</text>`;
    }
    // Bands (PI fans)
    if (opts.bands) {
      opts.bands.forEach(b => {
        let top = [], bot = [];
        for (let i = 0; i < labels.length; i++) {
          if (b.hi[i] !== null && b.lo[i] !== null && b.hi[i] !== undefined) {
            top.push(`${xPos(i)},${yPos(b.hi[i])}`);
            bot.unshift(`${xPos(i)},${yPos(b.lo[i])}`);
          }
        }
        if (top.length > 1) svg += `<polygon points="${top.concat(bot).join(' ')}" fill="${b.fill}" />`;
      });
    }
    // Lines
    series.forEach(s => {
      let d = '', started = false;
      s.data.forEach((v, i) => {
        if (v === null || v === undefined) { started = false; return; }
        d += (started ? 'L' : 'M') + xPos(i).toFixed(1) + ',' + yPos(v).toFixed(1) + ' ';
        started = true;
      });
      svg += `<path d="${d}" fill="none" stroke="${s.color}" stroke-width="${s.width || 2.5}" ${s.dash ? `stroke-dasharray="${s.dash}"` : ''} stroke-linejoin="round" stroke-linecap="round" />`;
      if (opts.markers) {
        s.data.forEach((v, i) => {
          if (v !== null && v !== undefined) svg += `<circle cx="${xPos(i)}" cy="${yPos(v)}" r="3.5" fill="${s.color}" />`;
        });
      }
    });
    // Legend at bottom
    const legHtml = series.map(s => `<span style="display:inline-flex;align-items:center;gap:6px;margin-right:16px;font-size:12px;color:var(--text-muted);"><span style="width:16px;height:3px;background:${s.color};display:inline-block;${s.dash ? 'border-top:2px dashed ' + s.color + ';background:none;' : ''}"></span>${s.name}</span>`).join('');
    // Hover overlay
    svg += `<line id="hvLine" x1="0" y1="${pad.t}" x2="0" y2="${H - pad.b}" stroke="${txtCol}" stroke-width="1" stroke-dasharray="3,3" opacity="0" />`;
    svg += `<rect x="${pad.l}" y="${pad.t}" width="${pw}" height="${ph}" fill="transparent" class="hv-zone" style="cursor:crosshair;" />`;
    svg += `</svg><div style="margin-top:6px;display:flex;flex-wrap:wrap;">${legHtml}</div>`;
    container.innerHTML = svg;

    const svgEl = container.querySelector('svg');
    const hvLine = svgEl.querySelector('#hvLine');
    svgEl.querySelector('.hv-zone').addEventListener('mousemove', e => {
      const rect = svgEl.getBoundingClientRect();
      const mx = ((e.clientX - rect.left) / rect.width) * W;
      const idx = Math.max(0, Math.min(labels.length - 1, Math.round(((mx - pad.l) / pw) * (labels.length - 1))));
      hvLine.setAttribute('x1', xPos(idx)); hvLine.setAttribute('x2', xPos(idx)); hvLine.setAttribute('opacity', '0.7');
      const rows = series.filter(s => s.data[idx] !== null && s.data[idx] !== undefined).map(s => ({
        label: s.name, value: (opts.unitPrefix || 'K') + fmt(s.data[idx], opts.yDec ?? 2), dot: s.color
      }));
      if (opts.extraRows) rows.push(...opts.extraRows(idx));
      showTT(e, labels[idx], rows);
    });
    svgEl.querySelector('.hv-zone').addEventListener('mouseleave', () => { hvLine.setAttribute('opacity', '0'); hideTT(); });
  }

  // ---- TAB 1: OVERVIEW ----
  function renderOverview() {
    const latest = D.retailSeries[D.retailSeries.length - 1];
    const sP = D.stats22_26.Petrol, sD = D.stats22_26.Diesel, sK = D.stats22_26.Kerosene, sJ = D.stats22_26.JetA1;
    document.getElementById('overviewKpis').innerHTML = [
      { lbl: 'Petrol (Dec 2026)', val: 'K' + fmt(latest.Petrol), sub: `5-yr Avg K${fmt(sP.mean)} • ${sP.revisionsCount} revs`, col: COLORS.Petrol },
      { lbl: 'Diesel (Dec 2026)', val: 'K' + fmt(latest.Diesel), sub: `5-yr Avg K${fmt(sD.mean)} • ${sD.revisionsCount} revs`, col: COLORS.Diesel },
      { lbl: 'Kerosene (Dec 2026)', val: 'K' + fmt(latest.Kerosene), sub: `5-yr Avg K${fmt(sK.mean)} • CV ${sK.cvPct}%`, col: COLORS.Kerosene },
      { lbl: 'Jet A-1 (Dec 2026)', val: 'K' + fmt(latest.JetA1), sub: `Avg K${fmt(sJ.mean)} • Peak K${fmt(sJ.max)}`, col: COLORS.JetA1 },
      { lbl: 'Diesel 15-Yr CAGR', val: fmt(D.statsFull.Diesel.cagrPct, 1) + '%', sub: `Total +${fmt(D.statsFull.Diesel.totalChangePct, 0)}% since 2012`, col: COLORS.LSG }
    ].map(k => `<div class="kpi"><div class="kpi-accent" style="background:${k.col};"></div><div class="kpi-label">${k.lbl}</div><div class="kpi-val">${k.val}</div><div class="kpi-sub">${k.sub}</div></div>`).join('');

    const market = document.getElementById('ovMarket').value;
    const win = document.getElementById('ovWindow').value;
    const [y1, y2] = win.split('-').map(Number);
    const prods = market === 'retail' ? ['Petrol', 'Diesel', 'Kerosene', 'JetA1', 'LSG'] : ['Petrol', 'Diesel', 'Kerosene', 'JetA1', 'HFO', 'LPG'];

    const tWrap = document.getElementById('ovProductToggles');
    tWrap.innerHTML = prods.map(p => {
      const on = state.ovProducts[p] ?? (p !== 'LSG' && p !== 'HFO' && p !== 'LPG');
      state.ovProducts[p] = on;
      return `<button class="toggle-chip ${on ? 'on' : ''}" data-p="${p}"><span class="dot" style="background:${COLORS[p]}"></span>${NAMES[p]}</button>`;
    }).join('');
    tWrap.querySelectorAll('.toggle-chip').forEach(c => c.addEventListener('click', () => {
      state.ovProducts[c.dataset.p] = !state.ovProducts[c.dataset.p];
      renderOverview();
    }));

    const rows = (market === 'retail' ? D.retailSeries : D.wholesaleSeries).filter(r => r.Year >= y1 && r.Year <= y2);
    const labels = rows.map(r => r.Period);
    const series = prods.filter(p => state.ovProducts[p]).map(p => ({
      name: NAMES[p], color: COLORS[p], data: rows.map(r => r[p] ?? null), width: p === 'JetA1' ? 2 : 2.5, dash: p === 'JetA1' ? '5,4' : ''
    }));
    const zones = [];
    const idx22 = labels.indexOf('2022-01');
    if (idx22 > 0) zones.push({ start: idx22, end: labels.length - 1, fill: 'rgba(14,116,144,0.08)', label: 'Monthly Review Era (2022–2026)', color: COLORS.Petrol });
    const idxVat = labels.indexOf('2026-04');
    if (idxVat >= 0 && market === 'retail') zones.push({ start: idxVat, end: Math.min(labels.length - 1, idxVat + 7), fill: 'rgba(217,119,6,0.12)', label: '0% VAT', color: COLORS.Diesel });

    drawLineChart(document.getElementById('ovChart'), labels, series, { zones, height: 360 });
  }
  document.getElementById('ovMarket').addEventListener('change', renderOverview);
  document.getElementById('ovWindow').addEventListener('change', renderOverview);

  // ---- TAB 2: STATS ----
  function renderStats() {
    const regKey = document.getElementById('stRegime').value;
    const obj = D[regKey];
    const keys = Object.keys(obj).filter(k => obj[k]);
    const head = ['Product','n','Mean','Median','SD','CV %','Min','Max','IQR','Skew','CAGR %','Revs','Up/Dn/Fl','Avg |MoM%|','Ann Vol %','OLS Slope/yr','R²','MK p-val','ACF(1)'];
    let html = `<thead><tr>${head.map((h, i) => `<th class="${i >= 1 ? 'num' : ''}">${h}</th>`).join('')}</tr></thead><tbody>`;
    keys.forEach(k => {
      const s = obj[k];
      html += `<tr>
        <td><span class="dot" style="background:${COLORS[k] || '#64748b'};margin-right:6px;"></span><strong>${NAMES[k] || k}</strong></td>
        <td class="num">${s.n}</td><td class="num">${fmt(s.mean)}</td><td class="num">${fmt(s.median)}</td>
        <td class="num">${fmt(s.stdDev)}</td><td class="num">${fmt(s.cvPct,1)}%</td><td class="num">${fmt(s.min)}</td><td class="num">${fmt(s.max)}</td>
        <td class="num">${fmt(s.iqr)}</td><td class="num">${fmt(s.skewness,2)}</td><td class="num">${fmt(s.cagrPct,1)}%</td>
        <td class="num">${s.revisionsCount}</td><td class="num">${s.upMonths}/${s.downMonths}/${s.unchangedMonths}</td>
        <td class="num">${fmt(s.avgAbsMoMPct,2)}%</td><td class="num">${fmt(s.annVolPct,1)}%</td>
        <td class="num">${fmt(s.olsSlopePerYear,2)}</td><td class="num">${fmt(s.olsR2,3)}</td>
        <td class="num">${s.mannKendallP < 0.001 ? '<0.001' : fmt(s.mannKendallP,4)}</td><td class="num">${fmt(s.acf1,3)}</td>
      </tr>`;
    });
    document.getElementById('statsTable').innerHTML = html + '</tbody>';

    // Correlation Heatmap
    const cSet = document.getElementById('corrDataset').value;
    const cMeth = document.getElementById('corrMethod').value;
    const mat = D.correlations[cSet][cMeth];
    const cp = Object.keys(mat);
    let hm = `<table class="heatmap"><thead><tr><th></th>${cp.map(p => `<th>${NAMES[p]}</th>`).join('')}</tr></thead><tbody>`;
    cp.forEach(p1 => {
      hm += `<tr><th style="text-align:right;padding-right:8px;">${NAMES[p1]}</th>`;
      cp.forEach(p2 => {
        const v = Number(mat[p1][p2]);
        const t = Math.max(0, Math.min(1, (v - 0.45) / 0.55));
        const r = Math.round(230 - t * 212), g = Math.round(244 - t * 130), b = Math.round(250 - t * 106);
        const fg = t > 0.52 ? '#fff' : '#0f172a';
        hm += `<td class="hm-cell" style="background:rgb(${r},${g},${b});color:${fg};" title="${NAMES[p1]} vs ${NAMES[p2]}: ${fmt(v,4)}">${fmt(v,3)}</td>`;
      });
      hm += '</tr>';
    });
    document.getElementById('corrHeatmap').innerHTML = hm + '</tbody></table>';

    // Seasonal Index Chart
    const mLabels = D.monthlyPattern.map(m => m.monthName);
    const mSeries = ['Petrol','Diesel','Kerosene','JetA1'].map(p => ({
      name: NAMES[p] + ' SI', color: COLORS[p], data: D.monthlyPattern.map(m => m[p + '_si']), width: 2.5, dash: p === 'JetA1' ? '4,3' : ''
    }));
    drawLineChart(document.getElementById('seasonalChart'), mLabels, mSeries, { yMin: 0.86, yMax: 1.14, yDec: 2, refLine: 1.0, unitPrefix: '', markers: true, height: 290 });

    // Annual Table
    let ah = `<thead><tr><th>Year</th><th class="num">Mos</th><th class="num">Petrol Avg</th><th class="num">Range</th><th class="num">Revs</th><th class="num">Diesel Avg</th><th class="num">Range</th><th class="num">Revs</th><th class="num">Kero Avg</th><th class="num">Jet A-1 Avg</th></tr></thead><tbody>`;
    D.annualTable.slice().reverse().forEach(y => {
      ah += `<tr><td><strong>${y.year}</strong></td><td class="num">${y.months}</td>
        <td class="num">K${fmt(y.Petrol_mean)}</td><td class="num">${fmt(y.Petrol_min)}–${fmt(y.Petrol_max)}</td><td class="num">${y.Petrol_revs ?? '—'}</td>
        <td class="num">K${fmt(y.Diesel_mean)}</td><td class="num">${fmt(y.Diesel_min)}–${fmt(y.Diesel_max)}</td><td class="num">${y.Diesel_revs ?? '—'}</td>
        <td class="num">K${fmt(y.Kerosene_mean)}</td><td class="num">${y.JetA1_mean ? 'K' + fmt(y.JetA1_mean) : '—'}</td></tr>`;
    });
    document.getElementById('annualTable').innerHTML = ah + '</tbody>';
  }
  ['stRegime','corrDataset','corrMethod'].forEach(id => document.getElementById(id).addEventListener('change', renderStats));
  document.getElementById('exportStatsCsv').addEventListener('click', () => {
    const obj = D[document.getElementById('stRegime').value];
    const keys = Object.keys(obj).filter(k => obj[k]);
    const cols = ['product','n','mean','median','stdDev','cvPct','min','max','iqr','skewness','cagrPct','revisionsCount','avgAbsMoMPct','annVolPct','olsSlopePerYear','olsR2','mannKendallP','acf1'];
    downloadCSV('erb_stats_summary.csv', cols, keys.map(k => cols.map(c => obj[k][c])));
  });

  // ---- TAB 3: BUILD-UP & DRIVERS ----
  function renderBuildUp() {
    const prod = document.getElementById('buProduct').value;
    const W = 520, H = 310, pad = { l: 48, r: 16, t: 20, b: 44 }, pw = W - pad.l - pad.r, ph = H - pad.t - pad.b;
    const data = D.priceBuildUps;
    const maxY = Math.max(...data.map(d => d[prod].pump)) * 1.15;
    const comps = [
      { key: 'wholesale', label: 'Wholesale Cost', color: '#0f172a' },
      { key: 'margins', label: 'OMC + Dealer Margins', color: '#0e7490' },
      { key: 'fees', label: 'Logistics & Reg. Fees', color: '#059669' },
      { key: 'excise', label: 'Excise Duty', color: '#d97706' },
      { key: 'vat', label: 'VAT (16%)', color: '#dc2626' }
    ];
    let svg = `<svg viewBox="0 0 ${W} ${H}" class="chart-svg">`;
    for (let t = 0; t <= 4; t++) {
      const v = (t / 4) * maxY, y = pad.t + ph - (t / 4) * ph;
      svg += `<line x1="${pad.l}" y1="${y}" x2="${W - pad.r}" y2="${y}" stroke="${cssVar('--border')}" stroke-dasharray="3,3" />`;
      svg += `<text x="${pad.l - 6}" y="${y + 4}" text-anchor="end" font-size="11" fill="${cssVar('--text-muted')}">K${fmt(v,0)}</text>`;
    }
    const bw = pw / data.length * 0.56;
    data.forEach((d, i) => {
      const b = d[prod];
      const vals = {
        wholesale: b.wholesale, margins: b.omcMargin + b.dealerMargin,
        fees: b.terminal + b.marking + b.transport + b.erbFee + b.srf,
        excise: b.excise, vat: b.vat
      };
      const x = pad.l + (i + 0.5) * (pw / data.length) - bw / 2;
      let acc = 0;
      comps.forEach(c => {
        const h = (vals[c.key] / maxY) * ph;
        const y = pad.t + ph - ((acc + vals[c.key]) / maxY) * ph;
        if (vals[c.key] > 0.01) svg += `<rect x="${x}" y="${y}" width="${bw}" height="${h}" fill="${c.color}" rx="1"><title>${d.period} ${c.label}: K${fmt(vals[c.key])}</title></rect>`;
        acc += vals[c.key];
      });
      svg += `<text x="${x + bw / 2}" y="${pad.t + ph - (acc / maxY) * ph - 5}" text-anchor="middle" font-size="11" font-weight="700" fill="${cssVar('--text')}">K${fmt(b.pump)}</text>`;
      svg += `<text x="${x + bw / 2}" y="${H - 22}" text-anchor="middle" font-size="11" fill="${cssVar('--text-muted')}">${d.period}</text>`;
      svg += `<text x="${x + bw / 2}" y="${H - 8}" text-anchor="middle" font-size="9.5" fill="${cssVar('--text-muted')}">${d.vatPct}% VAT</text>`;
    });
    svg += '</svg><div style="margin-top:8px;display:flex;flex-wrap:wrap;gap:12px;font-size:11.5px;color:var(--text-muted);">' +
      comps.map(c => `<span><span class="dot" style="background:${c.color};margin-right:5px;"></span>${c.label}</span>`).join('') + '</div>';
    document.getElementById('buChart').innerHTML = svg;

    // Retail - Wholesale Spread Chart
    const sp = D.spreadSeries;
    drawLineChart(document.getElementById('spreadChart'), sp.map(x => x.period), [
      { name: 'Petrol Spread', color: COLORS.Petrol, data: sp.map(x => x.petrol_spread) },
      { name: 'Diesel Spread', color: COLORS.Diesel, data: sp.map(x => x.diesel_spread) },
      { name: 'Kerosene Spread', color: COLORS.Kerosene, data: sp.map(x => x.kerosene_spread) }
    ], { height: 290, yMin: 0 });

    // Macro Table
    let mh = `<thead><tr><th>Year</th><th class="num">Real GDP Growth</th><th class="num">Avg Inflation</th><th class="num">BoZ Policy Rate</th><th>Key Economic &amp; Fuel Context</th></tr></thead><tbody>`;
    D.macroSeries.forEach(m => {
      mh += `<tr><td><strong>${m.year}</strong></td><td class="num">${fmt(m.gdpGrowth,1)}%</td><td class="num">${fmt(m.inflation,1)}%</td><td class="num">${fmt(m.bozPolicyRate,2)}%</td><td style="white-space:normal;">${m.context}</td></tr>`;
    });
    document.getElementById('macroTable').innerHTML = mh + '</tbody>';
  }
  document.getElementById('buProduct').addEventListener('change', renderBuildUp);

  // ---- TAB 4: POLICY SIMULATOR ----
  function simDeadbandJS(actuals, thresholdPct, lpm) {
    const n = actuals.length, sim = [actuals[0]];
    let revs = 0, cum = 0, minD = 0, ae = 0;
    for (let i = 0; i < n; i++) {
      if (i > 0) {
        const pct = Math.abs((actuals[i] - sim[i - 1]) / sim[i - 1]) * 100;
        if (pct >= thresholdPct) { sim[i] = actuals[i]; revs++; } else sim[i] = sim[i - 1];
      }
      const diff = sim[i] - actuals[i];
      ae += Math.abs(diff);
      cum += (diff * lpm) / 1e6;
      if (cum < minD) minD = cum;
    }
    const mom = []; let maxJ = 0;
    for (let i = 1; i < n; i++) { const c = (sim[i] - sim[i-1]) / sim[i-1] * 100; mom.push(c); if (Math.abs(c) > maxJ) maxJ = Math.abs(c); }
    const m = mom.reduce((a,b) => a+b, 0) / mom.length;
    const sd = Math.sqrt(mom.reduce((a,b) => a + (b-m)*(b-m), 0) / (mom.length - 1));
    return { sim, revsPerYr: revs / 5, momVol: sd, maxJump: maxJ, trackErr: ae / n, peakDef: minD };
  }

  function renderPolicy() {
    const prod = state.polProduct;
    const rows22 = D.retailSeries.filter(r => r.Year >= 2022);
    const actuals = rows22.map(r => r[prod]);
    const labels = rows22.map(r => r.Period);
    const baseLpm = prod === 'Diesel' ? 3610786.76 * 30.4375 : 1625733.62 * 30.4375;
    const thr = parseFloat(document.getElementById('dbSlider').value);
    const volMul = parseFloat(document.getElementById('volSlider').value);
    document.getElementById('dbVal').textContent = `±${thr.toFixed(1)}%`;
    document.getElementById('volVal').textContent = `${volMul.toFixed(2)}× (2023 base)`;

    const cust = simDeadbandJS(actuals, thr, baseLpm * volMul);
    const sims = D.policySims[prod];
    const p3 = sims.find(s => s.policy === 'fixed_window_3');
    const p6 = sims.find(s => s.policy === 'fixed_window_6');

    document.getElementById('polKpis').innerHTML = [
      { lbl: 'Custom Deadband Revs/Yr', val: fmt(cust.revsPerYr, 1), sub: `vs ${prod === 'Diesel' ? '9.2' : '8.8'} actual monthly`, col: COLORS.LSG },
      { lbl: 'Peak Buffer Needed', val: `K${fmt(cust.peakDef, 0)}M`, sub: `vs K${fmt(p3.peakDeficitM_ZMW * volMul, 0)}M (3-mo)`, col: COLORS.JetA1 },
      { lbl: 'MoM Volatility', val: fmt(cust.momVol, 2) + '%', sub: `Max jump ${fmt(cust.maxJump, 1)}%`, col: COLORS.Petrol },
      { lbl: 'Avg Tracking Error', val: `K${fmt(cust.trackErr, 2)}/L`, sub: 'vs actual cost-recovery', col: COLORS.Diesel }
    ].map(k => `<div class="kpi"><div class="kpi-accent" style="background:${k.col};"></div><div class="kpi-label">${k.lbl}</div><div class="kpi-val">${k.val}</div><div class="kpi-sub">${k.sub}</div></div>`).join('');

    drawLineChart(document.getElementById('polChart'), labels, [
      { name: 'Actual Monthly', color: cssVar('--navy'), data: actuals, width: 2.2 },
      { name: `Custom ±${thr}% Deadband`, color: COLORS.LSG, data: cust.sim, width: 2.6, dash: '6,3' },
      { name: '3-Mo Rolling', color: COLORS.Petrol, data: p3.series, width: 2.2 },
      { name: '6-Mo Rolling', color: COLORS.Diesel, data: p6.series, width: 2.2 }
    ], { height: 320 });

    let th = `<thead><tr><th>Policy Regime (${prod})</th><th class="num">Revs/Yr</th><th class="num">MoM Vol %</th><th class="num">Max Jump %</th><th class="num">Avg Err (K/L)</th><th class="num">Peak Deficit (K M)</th><th class="num">End Balance (K M)</th></tr></thead><tbody>`;
    sims.forEach(s => {
      th += `<tr><td><strong>${s.label}</strong></td><td class="num">${s.revisionsPerYr}</td><td class="num">${fmt(s.momVolPct,2)}%</td>
        <td class="num">${fmt(s.maxJumpPct,1)}%</td><td class="num">${fmt(s.avgTrackErrKL,2)}</td>
        <td class="num" style="color:${s.peakDeficitM_ZMW < -2000 ? 'var(--jet)' : 'inherit'};font-weight:700;">K${fmt(s.peakDeficitM_ZMW * volMul, 1)}M</td>
        <td class="num">K${fmt(s.endFundM_ZMW * volMul, 1)}M</td></tr>`;
    });
    document.getElementById('polTable').innerHTML = th + '</tbody>';
  }
  document.getElementById('polDieselBtn').addEventListener('click', () => {
    state.polProduct = 'Diesel';
    document.getElementById('polDieselBtn').classList.add('active');
    document.getElementById('polPetrolBtn').classList.remove('active');
    renderPolicy();
  });
  document.getElementById('polPetrolBtn').addEventListener('click', () => {
    state.polProduct = 'Petrol';
    document.getElementById('polPetrolBtn').classList.add('active');
    document.getElementById('polDieselBtn').classList.remove('active');
    renderPolicy();
  });
  document.getElementById('dbSlider').addEventListener('input', renderPolicy);
  document.getElementById('volSlider').addEventListener('input', renderPolicy);

  // ---- TAB 5: FORECAST STUDIO ----
  function renderForecast() {
    const prod = document.getElementById('fcProduct').value;
    const shockPct = parseInt(document.getElementById('shockSlider').value, 10);
    document.getElementById('shockVal').textContent = shockPct === 0 ? '0% (Baseline)' : `${shockPct > 0 ? '+' : ''}${shockPct}% Shock`;
    const showBands = document.getElementById('fcShowBands').checked;
    const showModels = document.getElementById('fcShowModels').checked;
    const factor = 1 + shockPct / 100;

    const fObj = D.forecasts[prod];
    const fd = fObj.forecast_2027;
    const hist = D.retailSeries.filter(r => r.Year >= 2024);
    const labels = [...hist.map(r => r.Period), ...fd.periods];
    const padNull = new Array(hist.length - 1).fill(null);
    const lastV = hist[hist.length - 1][prod];

    const adjEns = fd.Ensemble.map(v => +(v * factor).toFixed(2));
    const adjAvg = adjEns.reduce((a,b) => a+b, 0) / adjEns.length;
    const dec26 = lastV;

    document.getElementById('fcKpis').innerHTML = [
      { lbl: `${NAMES[prod]} Dec 2026 Actual`, val: 'K' + fmt(dec26), sub: 'Starting baseline', col: COLORS[prod] },
      { lbl: '2027 Forecast Average', val: 'K' + fmt(adjAvg), sub: `Baseline K${fmt(fd.avg2027)}`, col: COLORS.LSG },
      { lbl: 'Dec 2027 Projected', val: 'K' + fmt(adjEns[11]), sub: `${adjEns[11] >= dec26 ? '+' : ''}${fmt(((adjEns[11]-dec26)/dec26)*100,1)}% vs Dec 2026`, col: COLORS.Diesel },
      { lbl: 'Adverse / Favorable Avg', val: `K${fmt(fd.avgAdverse)} / K${fmt(fd.avgFavorable)}`, sub: '±Oil & FX stress band', col: COLORS.JetA1 }
    ].map(k => `<div class="kpi"><div class="kpi-accent" style="background:${k.col};"></div><div class="kpi-label">${k.lbl}</div><div class="kpi-val">${k.val}</div><div class="kpi-sub">${k.sub}</div></div>`).join('');

    const series = [
      { name: 'Historical Actual', color: COLORS[prod], data: [...hist.map(r => r[prod]), ...new Array(12).fill(null)], width: 2.8 },
      { name: shockPct === 0 ? 'Ensemble Forecast (2027)' : `Stressed Ensemble (${shockPct > 0 ? '+' : ''}${shockPct}%)`, color: COLORS.LSG, data: [...padNull, lastV, ...adjEns], width: 3, dash: '6,3' }
    ];
    if (showModels) {
      series.push(
        { name: 'Damped Holt', color: '#0ea5e9', data: [...padNull, lastV, ...fd.DampedHolt], width: 1.5 },
        { name: 'Holt-Winters', color: '#7c3aed', data: [...padNull, lastV, ...fd.HoltWintersAdd], width: 1.5 },
        { name: 'Seasonal OLS', color: '#f59e0b', data: [...padNull, lastV, ...fd.SeasonalOLS], width: 1.5 },
        { name: 'Log-Linear AR(1)', color: '#dc2626', data: [...padNull, lastV, ...fd.LogLinearAR1], width: 1.5 }
      );
    }
    const bands = showBands ? [
      { hi: [...padNull, lastV, ...fd.upper95.map(v => v * factor)], lo: [...padNull, lastV, ...fd.lower95.map(v => v * factor)], fill: 'rgba(5,150,105,0.11)' },
      { hi: [...padNull, lastV, ...fd.upper80.map(v => v * factor)], lo: [...padNull, lastV, ...fd.lower80.map(v => v * factor)], fill: 'rgba(5,150,105,0.20)' }
    ] : [];

    drawLineChart(document.getElementById('fcChart'), labels, series, {
      bands, height: 340,
      zones: [{ start: hist.length - 1, end: labels.length - 1, fill: 'rgba(5,150,105,0.06)', label: '2027 Forecast Horizon', color: COLORS.LSG }]
    });

    // Backtest table
    const bm = fObj.backtest_2026.metrics;
    const w = fObj.ensembleWeights;
    let bh = `<thead><tr><th>Model</th><th class="num">MAE (K/L)</th><th class="num">RMSE (K/L)</th><th class="num">MAPE %</th><th class="num">sMAPE %</th><th class="num">Ensemble Wt</th></tr></thead><tbody>`;
    ['Naive','DampedHolt','HoltWintersAdd','SeasonalOLS','LogLinearAR1'].forEach(m => {
      const e = bm[m];
      bh += `<tr><td><strong>${m}</strong></td><td class="num">${fmt(e.MAE)}</td><td class="num"><strong>${fmt(e.RMSE)}</strong></td><td class="num">${fmt(e.MAPE,1)}%</td><td class="num">${fmt(e.sMAPE,1)}%</td><td class="num">${w[m] ? fmt(w[m]*100,1)+'%' : '—'}</td></tr>`;
    });
    document.getElementById('btTable').innerHTML = bh + '</tbody>';

    // 2027 Forecast schedule table
    let fh = `<thead><tr><th>Month</th><th class="num">Ensemble</th><th class="num">80% Low</th><th class="num">80% High</th><th class="num">Adverse</th><th class="num">Favorable</th></tr></thead><tbody>`;
    for (let k = 0; k < 12; k++) {
      fh += `<tr><td><strong>${fd.periods[k]}</strong></td><td class="num"><strong>K${fmt(adjEns[k])}</strong></td><td class="num">K${fmt(fd.lower80[k]*factor)}</td><td class="num">K${fmt(fd.upper80[k]*factor)}</td><td class="num">K${fmt(fd.adverse[k])}</td><td class="num">K${fmt(fd.favorable[k])}</td></tr>`;
    }
    document.getElementById('fcTable').innerHTML = fh + '</tbody>';
  }
  document.getElementById('fcProduct').addEventListener('change', renderForecast);
  document.getElementById('shockSlider').addEventListener('input', renderForecast);
  document.querySelectorAll('#tab-forecast .toggle-chip').forEach(lbl => lbl.addEventListener('click', () => {
    const cb = lbl.querySelector('input'); cb.checked = !cb.checked; lbl.classList.toggle('on', cb.checked); renderForecast();
  }));
  document.getElementById('exportFcCsv').addEventListener('click', () => {
    const prod = document.getElementById('fcProduct').value, fd = D.forecasts[prod].forecast_2027;
    downloadCSV(`erb_2027_forecast_${prod}.csv`,
      ['Period','Ensemble','Lower80','Upper80','Lower95','Upper95','Adverse','Favorable'],
      fd.periods.map((p,i) => [p, fd.Ensemble[i], fd.lower80[i], fd.upper80[i], fd.lower95[i], fd.upper95[i], fd.adverse[i], fd.favorable[i]]));
  });

  // ---- TAB 6: REGIONAL & SECTORS ----
  function renderRegional() {
    const cur = document.getElementById('regCurrency').value;
    const fx = parseFloat(document.getElementById('regFx').value) || 21.22;
    const sortBy = document.getElementById('regSort').value;
    const arr = D.sadcComparison.slice().sort((a,b) => sortBy === 'country' ? a.country.localeCompare(b.country) : (sortBy === 'petrol' ? a.petrolUSD - b.petrolUSD : a.dieselUSD - b.dieselUSD));
    const mult = cur === 'USD' ? 1 : fx;
    const unit = cur === 'USD' ? '$' : 'K';

    const W = 560, H = 320, pad = { l: 48, r: 16, t: 22, b: 62 }, pw = W - pad.l - pad.r, ph = H - pad.t - pad.b;
    const maxV = Math.max(...arr.map(c => Math.max(c.petrolUSD, c.dieselUSD))) * mult * 1.15;
    let svg = `<svg viewBox="0 0 ${W} ${H}" class="chart-svg">`;
    for (let t = 0; t <= 4; t++) {
      const v = (t / 4) * maxV, y = pad.t + ph - (t / 4) * ph;
      svg += `<line x1="${pad.l}" y1="${y}" x2="${W - pad.r}" y2="${y}" stroke="${cssVar('--border')}" stroke-dasharray="3,3" />`;
      svg += `<text x="${pad.l - 6}" y="${y + 4}" text-anchor="end" font-size="10.5" fill="${cssVar('--text-muted')}">${unit}${fmt(v, cur === 'USD' ? 2 : 0)}</text>`;
    }
    const gw = pw / arr.length, bw = gw * 0.34;
    arr.forEach((c, i) => {
      const x0 = pad.l + i * gw + gw * 0.14;
      const pv = c.petrolUSD * mult, dv = c.dieselUSD * mult;
      const hp = (pv / maxV) * ph, hd = (dv / maxV) * ph;
      const colP = c.country === 'Zambia' ? '#dc2626' : COLORS.Petrol;
      const colD = c.country === 'Zambia' ? '#991b1b' : COLORS.Diesel;
      svg += `<rect x="${x0}" y="${pad.t + ph - hp}" width="${bw}" height="${hp}" fill="${colP}" rx="2"><title>${c.country} Petrol: ${unit}${fmt(pv)} (${c.status})</title></rect>`;
      svg += `<rect x="${x0 + bw + 3}" y="${pad.t + ph - hd}" width="${bw}" height="${hd}" fill="${colD}" rx="2"><title>${c.country} Diesel: ${unit}${fmt(dv)} (${c.status})</title></rect>`;
      svg += `<text x="${x0 + bw}" y="${H - 34}" text-anchor="end" transform="rotate(-32 ${x0 + bw} ${H - 34})" font-size="10.5" font-weight="${c.country==='Zambia'?'700':'400'}" fill="${cssVar('--text')}">${c.country}</text>`;
    });
    svg += '</svg><div style="font-size:11.5px;color:var(--text-muted);margin-top:4px;"><span class="dot" style="background:#0e7490;margin-right:4px;"></span>Petrol &nbsp;&nbsp;<span class="dot" style="background:#d97706;margin-right:4px;"></span>Diesel &nbsp;&nbsp;<span class="dot" style="background:#dc2626;margin-right:4px;"></span>Zambia</div>';
    document.getElementById('sadcChart').innerHTML = svg;

    // Sectoral consumption 100% stacked bar
    const secs = D.consumption2023;
    const W2 = 540, H2 = 320, pad2 = { l: 112, r: 20, t: 18, b: 36 }, pw2 = W2 - pad2.l - pad2.r, ph2 = H2 - pad2.t - pad2.b;
    let s2 = `<svg viewBox="0 0 ${W2} ${H2}" class="chart-svg">`;
    const bh = ph2 / secs.length * 0.62;
    secs.forEach((sc, i) => {
      const y = pad2.t + i * (ph2 / secs.length) + 6;
      const wM = (sc.miningPct / 100) * pw2, wN = (sc.nonMiningPct / 100) * pw2, wR = (sc.retailPct / 100) * pw2;
      s2 += `<text x="${pad2.l - 8}" y="${y + bh / 2 + 4}" text-anchor="end" font-size="11" font-weight="600" fill="${cssVar('--text')}">${sc.product}</text>`;
      s2 += `<rect x="${pad2.l}" y="${y}" width="${wM}" height="${bh}" fill="#0f172a"><title>Mining: ${sc.miningPct}%</title></rect>`;
      s2 += `<rect x="${pad2.l + wM}" y="${y}" width="${wN}" height="${bh}" fill="#0e7490"><title>Non-Mining: ${sc.nonMiningPct}%</title></rect>`;
      s2 += `<rect x="${pad2.l + wM + wN}" y="${y}" width="${wR}" height="${bh}" fill="#d97706"><title>Retail: ${sc.retailPct}%</title></rect>`;
      s2 += `<text x="${pad2.l + pw2 - 4}" y="${y + bh / 2 + 3.5}" text-anchor="end" font-size="9.5" fill="#fff" font-weight="700">${sc.sharePct}% vol</text>`;
    });
    s2 += `</svg><div style="font-size:11.5px;color:var(--text-muted);margin-top:4px;"><span class="dot" style="background:#0f172a;margin-right:4px;"></span>Mining &nbsp;&nbsp;<span class="dot" style="background:#0e7490;margin-right:4px;"></span>Non-Mining Commercial/Aviation &nbsp;&nbsp;<span class="dot" style="background:#d97706;margin-right:4px;"></span>Retail Pump</div>`;
    document.getElementById('sectorChart').innerHTML = s2;
  }
  ['regCurrency','regFx','regSort'].forEach(id => document.getElementById(id).addEventListener('change', renderRegional));
  document.getElementById('regFx').addEventListener('input', renderRegional);

  // ---- TAB 7: DATA & AUDIT ----
  function renderDataTab() {
    const q = (document.getElementById('dtSearch').value || '').toLowerCase();
    let cols, rows, title;
    if (state.dtView === 'retail') {
      title = 'Cleaned Retail Pump Prices (Jan 2012 – Dec 2026)';
      cols = ['Period','Petrol','Diesel','Kerosene','JetA1','LSG','Source'];
      rows = D.retailSeries.slice().reverse();
    } else if (state.dtView === 'wholesale') {
      title = 'Cleaned Wholesale Prices (Jan 2012 – Oct 2026)';
      cols = ['Period','Petrol','Diesel','Kerosene','JetA1','HFO','LPG','Bitumen','LSG'];
      rows = D.wholesaleSeries.slice().reverse();
    } else {
      title = 'Data Quality & Cleaning Audit Log (22 Documented Actions)';
      cols = ['Sheet','Row','Period','Product','Issue','OriginalValue','CleanedValue','Action'];
      rows = D.auditLog;
    }
    if (q) rows = rows.filter(r => JSON.stringify(r).toLowerCase().includes(q));
    document.getElementById('dtTitle').textContent = `${title} (${rows.length} rows)`;
    let html = `<thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>`;
    rows.forEach(r => {
      html += `<tr>${cols.map(c => `<td class="${typeof r[c] === 'number' ? 'num' : ''}" style="${c==='Action'?'white-space:normal;min-width:260px;':''}">${r[c] === null || r[c] === undefined ? '—' : r[c]}</td>`).join('')}</tr>`;
    });
    document.getElementById('dtTable').innerHTML = html + '</tbody>';
  }
  [['dtRetailBtn','retail'],['dtWsBtn','wholesale'],['dtAuditBtn','audit']].forEach(([id, v]) => {
    document.getElementById(id).addEventListener('click', () => {
      state.dtView = v;
      ['dtRetailBtn','dtWsBtn','dtAuditBtn'].forEach(b => document.getElementById(b).classList.remove('active'));
      document.getElementById(id).classList.add('active');
      renderDataTab();
    });
  });
  document.getElementById('dtSearch').addEventListener('input', renderDataTab);
  document.getElementById('dtExportBtn').addEventListener('click', () => {
    const map = {
      retail: ['erb_retail_2012_2026.csv', ['Period','Petrol','Diesel','Kerosene','JetA1','LSG','Source'], D.retailSeries],
      wholesale: ['erb_wholesale_2012_2026.csv', ['Period','Petrol','Diesel','Kerosene','JetA1','HFO','LPG','Bitumen','LSG'], D.wholesaleSeries],
      audit: ['erb_data_audit_log.csv', ['Sheet','Row','Period','Product','Issue','OriginalValue','CleanedValue','Action'], D.auditLog]
    };
    const [fn, cols, rows] = map[state.dtView];
    downloadCSV(fn, cols, rows.map(r => cols.map(c => r[c] ?? '')));
  });

  // Boot initial tab
  renderOverview();
})();
