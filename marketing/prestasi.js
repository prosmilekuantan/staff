// PROSmile Marketing: Prestasi — banding 3 bulan (line chart), per platform, top content, bank soalan.
const PLAT = ['Instagram', 'Facebook', 'TikTok', 'YouTube'];
const DOT = {ig: ['#E1306C', 'IG'], fb: ['#1877F2', 'FB'], tt: ['#111', 'TikTok'], yt: ['#FF0000', 'YouTube']};
const LCOL = ['#d4af37', '#1877F2', '#111', '#FF0000'];
const PS2 = {top: 'Top', plat: []};

function dots(list, leg) {
  return '<span style="display:inline-flex;gap:5px;align-items:center">' + list.filter(k => DOT[k]).map(k => '<i style="width:10px;height:10px;border-radius:99px;display:inline-block;background:' + DOT[k][0] + '"></i>' +
    (leg ? '<span class="small" style="margin-right:6px">' + DOT[k][1] + '</span>' : '')).join('') + '</span>';
}

/** Line chart 3 titik. series = [{n, v:[a,b,c]}] (null = tiada data). */
function line(series, labels) {
  const W = 330, H = 150, pl = 34, pr = 14, pt = 14, pb = 24;
  const all = series.flatMap(s => s.v).filter(v => v !== null);
  if (!all.length) return '<div class="empty">Belum ada data untuk 3 bulan ni.</div>';
  let mn = Math.min(0, ...all), mx = Math.max(...all); if (mx === mn) mx = mn + 1;
  const x = i => pl + i * (W - pl - pr) / 2, y = v => pt + (H - pt - pb) * (1 - (v - mn) / (mx - mn));
  let g = '';
  [mn, (mn + mx) / 2, mx].forEach(v => { g += '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + y(v) + '" y2="' + y(v) + '" stroke="#eee"/><text x="' + (pl - 5) + '" y="' + (y(v) + 4) + '" font-size="10" text-anchor="end" fill="#888">' + Math.round(v) + '</text>'; });
  labels.forEach((m, i) => { g += '<text x="' + x(i) + '" y="' + (H - 6) + '" font-size="11" text-anchor="middle" fill="#555">' + m + '</text>'; });
  series.forEach((s, k) => {
    const pts = s.v.map((v, i) => v === null ? null : [x(i), y(v)]);
    for (let i = 1; i < pts.length; i++) if (pts[i] && pts[i - 1]) g += '<line x1="' + pts[i - 1][0] + '" y1="' + pts[i - 1][1] + '" x2="' + pts[i][0] + '" y2="' + pts[i][1] + '" stroke="' + LCOL[k] + '" stroke-width="2.5"/>';
    pts.forEach((p, i) => { if (p) g += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="3.5" fill="' + LCOL[k] + '"/>' + (i === pts.length - 1 ? '<text x="' + (p[0] + 2) + '" y="' + (p[1] - 7) + '" font-size="10" text-anchor="end" font-weight="700" fill="' + LCOL[k] + '">' + s.v[i] + '</text>' : ''); });
  });
  return '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%">' + g + '</svg><div class="row" style="flex-wrap:wrap;gap:10px">' +
    series.map((s, k) => '<span class="small"><b style="color:' + LCOL[k] + '">●</b> ' + esc(s.n) + '</span>').join('') + '</div>';
}
const BS = ['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun', 'Jul', 'Ogo', 'Sep', 'Okt', 'Nov', 'Dis'];
const pendek = m => BS[Number(m.slice(5)) - 1];

V.prestasi = function () {
  const P = PT, owner = B.me.role === 'Owner', lb = P.bulan3.map(pendek);
  const net = PLAT.map(pl => ({n: pl, v: P.series[pl]}));
  const tt = P.series.TikTok.filter(v => v !== null);
  const warn = tt.length >= 2 && tt[tt.length - 1] < tt[tt.length - 2] ? '<div class="q">⚠️ TikTok menurun berbanding bulan lepas. Bawa masuk meeting.</div>' : '';
  const pf = r => P.platform.find(x => x.Platform === r) || {};
  const tbl = '<table class="t"><tr><th>Platform</th><th>Follower</th><th>+Follow</th><th>−Unfollow</th><th>Bersih</th></tr>' +
    PLAT.map(pl => { const r = pf(pl); return r.Platform ? '<tr><td>' + pl + '</td><td>' + Number(r.Follower).toLocaleString() + '</td><td style="color:#18794e">+' + r.Follow + '</td><td style="color:#b42318">' + (r.Unfollow ? '−' + r.Unfollow : '0') + '</td><td><b>' + (r.Follow - r.Unfollow >= 0 ? '+' : '') + (r.Follow - r.Unfollow) + '</b></td></tr>' : ''; }).join('') + '</table>';
  const top = P.top.filter(t => t.Jenis === 'Top'), lemah = P.top.filter(t => t.Jenis === 'Lemah');
  const trow = t => '<div style="padding:6px 0;border-bottom:1px solid #f0f0f0"><div class="kv" style="padding:0"><span>' + esc(t.Tajuk) + '</span><span class="small">' + esc(t.Nilai) +
    (owner ? ' <button class="lnk" onclick="pact(\'delTop\',\'' + t.ID + '\',\'' + P.bulan + '\')">✕</button>' : '') + '</span></div>' + dots(String(t.Platform).split(',')) + '</div>';
  let h = bulanBar() +
    '<div class="card"><h3>Follower bersih · 3 bulan</h3>' + line(net, lb) + warn + '</div>' +
    '<div class="card"><h3>' + bulanNama(P.bulan) + ' · per platform</h3>' + (P.platform.length ? tbl : '<div class="small">Belum diisi.</div>') + '</div>' +
    '<div class="card"><h3>Leads & organik · 3 bulan</h3>' + line([{n: 'Leads ads', v: P.per.map(x => x.leads)}, {n: 'Google review', v: P.per.map(x => x.review)}, {n: 'Sesi live', v: P.per.map(x => x.live)}], lb) + '</div>' +
    '<div class="card"><h3>Live TikTok · 3 bulan</h3>' + line([{n: 'Purata viewers', v: P.per.map(x => x.viewers)}, {n: 'Follow dari live', v: P.per.map(x => x.liveFollow)}], lb) + '</div>' +
    '<div class="card"><h3>Top content</h3>' + (top.length ? top.map(trow).join('') : '<div class="small">Belum diisi.</div>') +
    (lemah.length ? '<div class="lb">Paling lemah</div>' + lemah.map(trow).join('') : '') + '<div style="margin-top:6px">' + dots(['ig', 'fb', 'tt', 'yt'], 1) + '</div></div>';
  if (owner) h += isiForm(P);
  h += soalanCard(P);
  return h;
};

function isiForm(P) {
  const pf = r => P.platform.find(x => x.Platform === r) || {};
  const leads = (P.per[2] || {}).leads;
  return '<details class="card"><summary style="font-weight:800;cursor:pointer">✎ Isi data ' + bulanNama(P.bulan) + ' (dari Metricool)</summary>' +
    '<table class="t"><tr><th>Platform</th><th>Follower</th><th>+Follow</th><th>−Unfollow</th></tr>' +
    PLAT.map((pl, i) => { const r = pf(pl); return '<tr><td>' + pl + '</td>' + ['Follower', 'Follow', 'Unfollow'].map(k => '<td><input class="in" style="padding:8px;text-align:right" inputmode="numeric" id="pv_' + i + '_' + k + '" value="' + (r[k] !== undefined ? r[k] : '') + '"></td>').join('') + '</tr>'; }).join('') + '</table>' +
    '<label class="lb">Leads ads bulan ni (dari CS)</label><input class="in" id="pvLeads" inputmode="numeric" value="' + (leads === null || leads === undefined ? '' : leads) + '">' +
    '<button class="btn gold" onclick="savePres()">Simpan data bulan</button></details>' +
    '<details class="card"><summary style="font-weight:800;cursor:pointer">+ Tambah top content</summary>' +
    '<div class="pills">' + ['Top', 'Lemah'].map(j => '<button class="pill dk' + (PS2.top === j ? ' on' : '') + '" onclick="PS2.top=\'' + j + '\';draw();document.querySelectorAll(\'details\')[1].open=true">' + (j === 'Top' ? 'Top' : 'Paling lemah') + '</button>').join('') + '</div>' +
    '<input class="in" id="tpT" placeholder="Tajuk content"><input class="in" id="tpN" placeholder="Nilai, cth 12.4k views">' +
    '<div class="pills">' + Object.keys(DOT).map(k => '<button class="pill' + (PS2.plat.indexOf(k) >= 0 ? ' dk on' : '') + '" onclick="togPlat(\'' + k + '\')">' + DOT[k][1] + '</button>').join('') + '</div>' +
    '<button class="btn ghost" onclick="saveTopC()">Simpan</button></details>';
}
function togPlat(k) {
  const i = PS2.plat.indexOf(k); i >= 0 ? PS2.plat.splice(i, 1) : PS2.plat.push(k);
  const t = $('tpT').value, n = $('tpN').value; draw();
  document.querySelectorAll('details')[1].open = true; $('tpT').value = t; $('tpN').value = n;
}
async function savePres() {
  const rows = PLAT.map((pl, i) => ({platform: pl, follower: $('pv_' + i + '_Follower').value, follow: $('pv_' + i + '_Follow').value, unfollow: $('pv_' + i + '_Unfollow').value}))
    .filter(r => r.follower !== '' || r.follow !== '' || r.unfollow !== '');
  await pact('savePrestasi', {bulan: PT.bulan, rows: rows, leads: $('pvLeads').value}); toast('Data bulan disimpan');
}
async function saveTopC() {
  await pact('saveTop', {bulan: PT.bulan, jenis: PS2.top, tajuk: $('tpT').value, nilai: $('tpN').value, platform: PS2.plat});
  PS2.plat = []; toast('Disimpan');
}

function soalanCard(P) {
  const Q = P.soalan.filter(q => String(q.Tarikh).slice(0, 7) <= P.bulan).slice(0, 30);
  return '<div class="card"><h3>Bank soalan<span class="chip">' + P.soalan.length + '</span></h3>' +
    (Q.length ? Q.map(q => '<div class="kv"><span class="ocr" style="flex:1">' + esc(q.Teks || '(teks tak dapat dibaca)') + '</span><a class="lnk2" target="_blank" href="' + esc(q.Gambar) + '">🖼</a></div>').join('') : '<div class="small">Belum ada.</div>') +
    (B.me.role === 'Owner' && Q.length ? '<button class="btn ghost" onclick="copySoalan()">📋 Salin untuk Claude susun</button><div class="small">Tampal dalam chat Claude: buang yang sama & susun jadi senarai "Dr jawab".</div>' : '') + '</div>';
}
function copySoalan() {
  const t = 'Ni bank soalan pesakit dari komen (teks OCR, mungkin bersepah). Buang yang sama/tak berkaitan, betulkan ejaan, dan susun jadi senarai soalan "Dr jawab" ikut tema:\n\n' +
    PT.soalan.map((q, i) => (i + 1) + '. ' + String(q.Teks || '').replace(/\s+/g, ' ').trim()).join('\n');
  navigator.clipboard.writeText(t).then(() => toast('Disalin. Tampal dalam Claude.'), () => toast('Tak dapat salin', true));
}
