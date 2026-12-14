// PROSmile Marketing: Prestasi — pilih bulan, kemudian sub-pill Live / Review / Followers / Leads / Top content / KPI.
const PLAT = ['Instagram', 'Facebook', 'TikTok', 'YouTube'];
const DOT = {ig: ['#E1306C', 'IG'], fb: ['#1877F2', 'FB'], tt: ['#111', 'TikTok'], yt: ['#FF0000', 'YouTube']};
const LCOL = ['#d4af37', '#1877F2', '#111', '#FF0000'];
const PS2 = {top: 'Top', plat: [], det: ''};
const BS = ['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun', 'Jul', 'Ogo', 'Sep', 'Okt', 'Nov', 'Dis'];
const pendek = m => BS[Number(m.slice(5)) - 1];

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
const lb3 = () => PT.bulan3.map(pendek);
const owner = () => B.me.role === 'Owner';

/** Owner: kad "Perlu semak" di atas Prestasi (sementara window Owner belum ada To-do). */
function semakCard() {
  const n = B.semak ? B.semak.live.length + B.semak.review.length : 0;
  return owner() && n ? '<div class="card" style="background:#fdecea;cursor:pointer" onclick="tab(\'semak\')"><div class="kv"><b>Perlu semak</b><span class="st no">' + n + ' ›</span></div>' +
    '<div class="small">' + B.semak.live.length + ' live · ' + B.semak.review.length + ' review</div></div>' : '';
}
function hariBulan() {
  const y = Number(PT.bulan.slice(0, 4)), m = Number(PT.bulan.slice(5)), n = new Date(y, m, 0).getDate();
  return PT.bulan === B.today.slice(0, 7) ? Number(B.today.slice(8)) : n;
}
const head = () => bulanBar() + semakCard();

V['prestasi.live'] = function () {
  const L = PT.lives, hari = [...new Set(L.map(r => String(r.Tarikh).slice(0, 10)))].length, det = PS2.det === 'live';
  const host = {};
  L.forEach(r => { const h = host[r.Host] = host[r.Host] || {n: 0, v: 0, m: 0, f: 0}; h.n++; h.v += Number(r.Viewers) || 0; h.m += Number(r.Mata) || 0; h.f += Number(r.Follow) || 0; });
  return liveForm() + head() + '<div class="card" style="cursor:pointer" onclick="PS2.det=PS2.det===\'live\'?\'\':\'live\';draw()"><h3>Hari ada live<span class="chip">' + (det ? 'Tutup' : 'Butiran ›') + '</span></h3>' +
    '<div class="big">' + hari + ' <small>/ ' + hariBulan() + ' hari · ' + L.length + ' sesi</small></div></div>' +
    (det ? '<div class="card">' + (L.length ? L.slice().reverse().map(r => '<div class="kv" style="border-bottom:1px solid #f0f0f0;padding:6px 0"><span>' + bila(r.Mula) + ' · <b>' + esc(r.Host) + '</b>' + (r.DrJoin !== 'Tiada' ? ' + ' + esc(r.DrJoin) : '') +
      '<br><span class="small">' + r.Viewers + ' viewers · ' + r.Komen + ' komen · ' + r.Follow + ' follow</span></span><b>' + r.Mata + '</b></div>').join('') : '<div class="small">Tiada live disahkan.</div>') + '</div>' : '') +
    '<div class="card"><h3>Ikut host</h3><table class="t"><tr><th>Host</th><th>Live</th><th>Purata viewers</th><th>Follow</th><th>Mata</th></tr>' +
    (Object.keys(host).sort((a, b) => host[b].m - host[a].m).map(k => '<tr><td>' + esc(k) + '</td><td>' + host[k].n + '</td><td>' + Math.round(host[k].v / host[k].n) + '</td><td>' + host[k].f + '</td><td><b>' + host[k].m + '</b></td></tr>').join('') || '<tr><td colspan="5" class="small">Tiada.</td></tr>') + '</table></div>' +
    '<div class="card"><h3>Live · 3 bulan</h3>' + line([{n: 'Purata viewers', v: PT.per.map(x => x.viewers)}, {n: 'Sesi live', v: PT.per.map(x => x.live)}, {n: 'Follow dari live', v: PT.per.map(x => x.liveFollow)}], lb3()) + '</div>' +
    '<div class="small">Hanya live yang disahkan Manager dikira.</div>';
};

V['prestasi.review'] = function () {
  const R = PT.reviews, det = PS2.det === 'review', by = {};
  R.forEach(r => { by[r.Staf] = (by[r.Staf] || 0) + 1; });
  return reviewForm() + head() + '<div class="card" style="cursor:pointer" onclick="PS2.det=PS2.det===\'review\'?\'\':\'review\';draw()"><h3>Google review dicapai<span class="chip">' + (det ? 'Tutup' : 'Butiran ›') + '</span></h3>' +
    '<div class="big">' + R.length + ' <small>review disahkan</small></div></div>' +
    (det ? '<div class="card">' + (R.length ? R.slice().reverse().map(r => '<div class="kv"><span>' + esc(r.NamaReview) + ' <span class="small">· ' + esc(r.Staf) + '</span></span><span class="small">' + bila(r.Tarikh) + '</span></div>').join('') : '<div class="small">Tiada.</div>') + '</div>' : '') +
    '<div class="card"><h3>Ikut staf</h3>' + (Object.keys(by).sort((a, b) => by[b] - by[a]).map(k => '<div class="kv"><span>' + esc(k) + '</span><b>' + by[k] + '</b></div>').join('') || '<div class="small">Tiada.</div>') + '</div>' +
    '<div class="card"><h3>Review · 3 bulan</h3>' + line([{n: 'Review disahkan', v: PT.per.map(x => x.review)}], lb3()) + '</div>';
};

V['prestasi.followers'] = function () {
  const pf = r => PT.platform.find(x => x.Platform === r) || {};
  const tt = PT.series.TikTok.filter(v => v !== null);
  const warn = tt.length >= 2 && tt[tt.length - 1] < tt[tt.length - 2] ? '<div class="q">⚠️ TikTok menurun berbanding bulan lepas.</div>' : '';
  const tbl = '<table class="t"><tr><th>Platform</th><th>Follower</th><th>+Follow</th><th>−Unfollow</th><th>Bersih</th></tr>' +
    PLAT.map(pl => { const r = pf(pl); if (!r.Platform) return ''; const net = r.Follow - r.Unfollow; return '<tr><td>' + pl + '</td><td>' + Number(r.Follower).toLocaleString() + '</td><td style="color:#18794e">+' + r.Follow + '</td><td style="color:#b42318">' + (r.Unfollow ? '−' + r.Unfollow : '0') + '</td><td><b>' + (net >= 0 ? '+' : '') + net + '</b></td></tr>'; }).join('') + '</table>';
  let h = head() + '<div class="card"><h3>Follower bersih · 3 bulan</h3>' + line(PLAT.map(pl => ({n: pl, v: PT.series[pl]})), lb3()) + warn + '</div>' +
    '<div class="card"><h3>' + bulanNama(PT.bulan) + '</h3>' + (PT.platform.length ? tbl : '<div class="small">Belum diisi.</div>') + '</div>';
  if (owner()) h += '<details class="card"><summary style="font-weight:800;cursor:pointer">✎ Isi data bulan ni (Metricool)</summary><table class="t"><tr><th>Platform</th><th>Follower</th><th>+Follow</th><th>−Unfollow</th></tr>' +
    PLAT.map((pl, i) => { const r = pf(pl); return '<tr><td>' + pl + '</td>' + ['Follower', 'Follow', 'Unfollow'].map(k => '<td><input class="in" style="padding:8px;text-align:right" inputmode="numeric" id="pv_' + i + '_' + k + '" value="' + (r[k] !== undefined ? r[k] : '') + '"></td>').join('') + '</tr>'; }).join('') +
    '</table><button class="btn gold" onclick="savePres()">Simpan</button></details>';
  return h;
};
async function savePres() {
  const rows = PLAT.map((pl, i) => ({platform: pl, follower: $('pv_' + i + '_Follower').value, follow: $('pv_' + i + '_Follow').value, unfollow: $('pv_' + i + '_Unfollow').value}))
    .filter(r => r.follower !== '' || r.follow !== '' || r.unfollow !== '');
  await pact('savePrestasi', {bulan: PT.bulan, rows: rows}); toast('Disimpan');
}

V['prestasi.leads'] = function () {
  const ld = (PT.per[2] || {}).leads;
  return head() + '<div class="card"><h3>Leads ads ' + bulanNama(PT.bulan) + '</h3><div class="big">' + (ld === null || ld === undefined ? '—' : ld) + ' <small>leads</small></div>' +
    (owner() ? '<div class="row" style="gap:8px"><input class="in" id="pvLeads" inputmode="numeric" placeholder="Leads dari CS" value="' + (ld === null || ld === undefined ? '' : ld) + '"><button class="btn ghost" style="width:auto" onclick="saveLeads()">Simpan</button></div>' : '') + '</div>' +
    '<div class="card"><h3>Ads vs organik · 3 bulan</h3>' + line([{n: 'Leads ads', v: PT.per.map(x => x.leads)}, {n: 'Google review', v: PT.per.map(x => x.review)}, {n: 'Sesi live', v: PT.per.map(x => x.live)}], lb3()) + '</div>';
};
async function saveLeads() { await pact('savePrestasi', {bulan: PT.bulan, rows: [], leads: $('pvLeads').value}); toast('Disimpan'); }

V['prestasi.top'] = function () {
  const top = PT.top.filter(t => t.Jenis === 'Top'), lemah = PT.top.filter(t => t.Jenis === 'Lemah');
  const trow = t => '<div style="padding:6px 0;border-bottom:1px solid #f0f0f0"><div class="kv" style="padding:0"><span>' + esc(t.Tajuk) + '</span><span class="small">' + esc(t.Nilai) +
    (owner() ? ' <button class="lnk" onclick="pact(\'delTop\',\'' + t.ID + '\',\'' + PT.bulan + '\')">✕</button>' : '') + '</span></div>' + dots(String(t.Platform).split(',')) + '</div>';
  let h = head() + '<div class="card"><h3>Top content</h3>' + (top.length ? top.map(trow).join('') : '<div class="small">Belum diisi.</div>') +
    (lemah.length ? '<div class="lb">Paling lemah</div>' + lemah.map(trow).join('') : '') + '<div style="margin-top:6px">' + dots(['ig', 'fb', 'tt', 'yt'], 1) + '</div></div>';
  if (owner()) h += '<div class="card"><h3>+ Tambah</h3><div class="pills">' + ['Top', 'Lemah'].map(j => '<button class="pill dk' + (PS2.top === j ? ' on' : '') + '" onclick="topKeep(()=>PS2.top=\'' + j + '\')">' + (j === 'Top' ? 'Top' : 'Paling lemah') + '</button>').join('') + '</div>' +
    '<input class="in" id="tpT" placeholder="Tajuk content"><input class="in" id="tpN" placeholder="Nilai, cth 12.4k views">' +
    '<div class="pills">' + Object.keys(DOT).map(k => '<button class="pill' + (PS2.plat.indexOf(k) >= 0 ? ' dk on' : '') + '" onclick="topKeep(()=>togPlat(\'' + k + '\'))">' + DOT[k][1] + '</button>').join('') + '</div>' +
    '<button class="btn ghost" onclick="saveTopC()">Simpan</button></div>';
  return h;
};
function togPlat(k) { const i = PS2.plat.indexOf(k); i >= 0 ? PS2.plat.splice(i, 1) : PS2.plat.push(k); }
function topKeep(fn) { const t = $('tpT').value, n = $('tpN').value; fn(); draw(); $('tpT').value = t; $('tpN').value = n; }
async function saveTopC() {
  await pact('saveTop', {bulan: PT.bulan, jenis: PS2.top, tajuk: $('tpT').value, nilai: $('tpN').value, platform: PS2.plat});
  PS2.plat = []; toast('Disimpan');
}

V['prestasi.kpi'] = function () {
  const D = PT.video, cur = PT.bulan === B.bulan, all = owner() || B.me.role === 'Manager';
  const kpi = (D.kpi || []).map(k => '<div class="card"><h3>KPI ' + esc(k.nama) + '</h3>' + meter('Footage dihantar', k.footage, D.target.footage) + meter('Video dipost', k.post, D.target.post) +
    (owner() ? '<div class="small">Ubah sasaran: <button class="lnk" onclick="kpiSet(\'KPIFootage\')">footage</button> · <button class="lnk" onclick="kpiSet(\'KPIPost\')">post</button></div>' : '') + '</div>').join('');
  const kom = cur ? '<div class="card"><h3>Komisen live & review · bulan ni</h3><table class="t"><tr><th>Staf</th><th>Mata live</th><th>Review</th>' + (all ? '<th>Komisen</th>' : '') + '</tr>' +
    B.sum.slice().sort((a, b) => b.rm - a.rm || b.mata - a.mata).map(s => '<tr><td>' + esc(s.nama) + '</td><td>' + s.mata + '</td><td>' + s.review + '</td>' + (all ? '<td><b>' + rm(s.rm) + '</b></td>' : '') + '</tr>').join('') + '</table></div>'
    : '<div class="small">Komisen dipaparkan untuk bulan semasa sahaja.</div>';
  return head() + kpi + kom;
};
function meter(t, n, max) {
  const k = Math.min(10, Math.round(n / Math.max(1, max) * 10));
  return '<div class="kv"><span>' + t + '</span><b>' + n + ' / ' + max + '</b></div><div class="meter">' + Array.from({length: 10}, (_, i) => '<i class="' + (i < k ? 'on' : '') + '"></i>').join('') + '</div>';
}
async function kpiSet(k) {
  const v = prompt(k === 'KPIFootage' ? 'Sasaran footage sebulan?' : 'Sasaran video dipost sebulan?'); if (!v) return;
  await pact('saveTetapan', k, v, PT.bulan);
}
